import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bot,
  Clock,
  Flame,
  MessageSquarePlus,
  Mic,
  MicOff,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
} from "lucide-react";
import { CartPanel } from "../components/CartPanel";
import { DietBadge } from "../components/DietBadge";
import { ToolTraceCard } from "../components/ToolTraceCard";
import { useAuth } from "../context/AuthContext";
import { api, streamGenieChat } from "../lib/api";
import { getCuisineVisual, getDishEmoji } from "../lib/cuisineVisuals";
import type { ChatMessage, ConversationSummary, ToolTrace } from "../types";

const QUICK_CARDS = [
  { emoji: "🌶️", title: "Spicy veg under ₹300", prompt: "Find spicy vegetarian food under ₹300" },
  { emoji: "🌿", title: "Light Jain lunch", prompt: "Kuch light jain lunch dikhao" },
  { emoji: "🍛", title: "Best Biryani nearby", prompt: "Show top rated biryani options near me" },
  { emoji: "🛵", title: "Track my order", prompt: "Track my order" },
];

interface InlineDishRec {
  id: string;
  name: string;
  price: number;
  spice_level: number;
  veg_type: string;
  jain_friendly: boolean;
  restaurantId: string;
  restaurantName: string;
  cuisine: string;
  rating: number;
  eta?: number;
}

function extractRecommendations(toolCalls?: ToolTrace[]): InlineDishRec[] {
  if (!toolCalls) return [];
  const seen = new Set<string>();
  const out: InlineDishRec[] = [];

  for (const t of toolCalls) {
    if (t.tool !== "search_restaurants" || t.isError || !t.result || typeof t.result !== "object") {
      continue;
    }
    const data = t.result as {
      restaurants?: Array<{
        id: string;
        name: string;
        cuisine: string;
        rating: number;
        estimated_eta_minutes?: number;
        sample_dishes?: Array<{
          id: string;
          name: string;
          price: number;
          spice_level: number;
          veg_type: string;
          jain_friendly: boolean;
        }>;
      }>;
    };
    for (const r of data.restaurants ?? []) {
      const top = r.sample_dishes?.[0];
      if (!top || seen.has(top.id)) continue;
      seen.add(top.id);
      out.push({
        id: top.id,
        name: top.name,
        price: top.price,
        spice_level: top.spice_level,
        veg_type: top.veg_type,
        jain_friendly: top.jain_friendly,
        restaurantId: r.id,
        restaurantName: r.name,
        cuisine: r.cuisine,
        rating: r.rating,
        eta: r.estimated_eta_minutes,
      });
      if (out.length >= 4) return out;
    }
  }
  return out;
}

function renderFormattedText(text: string): React.ReactNode {
  const lines = text.split("\n");
  return lines.map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
    return (
      <p key={i} className={i > 0 ? "mt-1.5" : ""}>
        {parts.map((part, j) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return (
              <strong key={j} className="font-bold text-charcoal-900">
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith("`") && part.endsWith("`")) {
            return (
              <code
                key={j}
                className="rounded-md bg-twiggy-50 border border-twiggy-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-twiggy-700"
              >
                {part.slice(1, -1)}
              </code>
            );
          }
          if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
            return (
              <em key={j} className="italic text-zinc-700">
                {part.slice(1, -1)}
              </em>
            );
          }
          return <React.Fragment key={j}>{part}</React.Fragment>;
        })}
      </p>
    );
  });
}

export const GenieDashboardPage: React.FC = () => {
  const { user, setCart } = useAuth();
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [addingDishId, setAddingDishId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [agentMode, setAgentMode] = useState<string>("gemini");
  const [listening, setListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const loadConversations = useCallback(async () => {
    try {
      const res = await api.listConversations();
      setConversations(res.conversations);
    } catch {
      // ignore transient error
    }
  }, []);

  useEffect(() => {
    void loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  const openConversation = async (id: string) => {
    setActiveConvId(id);
    try {
      const conv = await api.getConversation(id);
      setMessages(
        conv.messages.map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          toolCalls: Array.isArray(m.toolCalls) ? m.toolCalls : [],
          agentMode: (m.metadata as { agentMode?: string } | undefined)?.agentMode,
          createdAt: m.createdAt,
        }))
      );
    } catch {
      // ignore
    }
  };

  const startNewChat = () => {
    setActiveConvId(undefined);
    setMessages([]);
  };

  const handleDeleteConversation = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      await api.deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeConvId === id) {
        setActiveConvId(undefined);
        setMessages([]);
      }
      showToast("Chat deleted");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not delete chat.");
    }
  };

  const quickAddDish = async (dish: InlineDishRec) => {
    setAddingDishId(dish.id);
    try {
      const updated = await api.updateCartItem({
        dish_id: dish.id,
        quantity: 1,
        action: "add",
      });
      setCart(updated);
      showToast(`Added ${dish.name} to your bag! 🎉`);
    } catch (err) {
      const e = err as Error & { code?: string };
      if (e.code === "RESTAURANT_MISMATCH") {
        const ok = window.confirm(`${e.message}\n\nReplace your bag with ${dish.restaurantName}?`);
        if (ok) {
          const updated = await api.updateCartItem({
            dish_id: dish.id,
            quantity: 1,
            action: "add",
            replace_cart: true,
          });
          setCart(updated);
          showToast(`Switched bag & added ${dish.name}!`);
        }
      } else {
        showToast(e.message);
      }
    } finally {
      setAddingDishId(null);
    }
  };

  const sendMessage = async (textToSend?: string) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || sending) return;
    setInput("");
    setSending(true);

    const userMsgId = `u-${Date.now()}`;
    const assistantMsgId = `a-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      { id: userMsgId, role: "USER", content: trimmed },
      { id: assistantMsgId, role: "ASSISTANT", content: "", toolCalls: [] },
    ]);

    try {
      await streamGenieChat(
        { message: trimmed, conversation_id: activeConvId },
        {
          onMeta: (meta) => {
            setActiveConvId(meta.conversationId);
            setAgentMode(meta.agentMode);
          },
          onDelta: (delta) => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId ? { ...m, content: m.content + delta } : m
              )
            );
          },
          onToolStart: ({ tool, args }) => {
            const pendingTrace: ToolTrace = { tool, args, pending: true };
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId
                  ? { ...m, toolCalls: [...(m.toolCalls ?? []), pendingTrace] }
                  : m
              )
            );
          },
          onToolResult: (trace) => {
            setMessages((prev) =>
              prev.map((m) => {
                if (m.id !== assistantMsgId) return m;
                const list = [...(m.toolCalls ?? [])];
                const idx = list.findIndex((t) => t.pending && t.tool === trace.tool);
                if (idx >= 0) list[idx] = { ...trace, pending: false };
                else list.push({ ...trace, pending: false });
                return { ...m, toolCalls: list };
              })
            );
          },
          onCartUpdate: (updatedCart) => {
            setCart(updatedCart);
          },
          onDone: (done) => {
            setCart(done.cart);
            setActiveConvId(done.conversationId);
            setAgentMode(done.agentMode);
            void loadConversations();
          },
          onError: (msg) => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId
                  ? { ...m, content: m.content || `Error: ${msg}` }
                  : m
              )
            );
          },
        }
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to reach Genie.";
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantMsgId ? { ...m, content: `Error: ${msg}` } : m))
      );
    } finally {
      setSending(false);
    }
  };

  const toggleVoice = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      showToast("Voice input works best in Chrome or Edge.");
      return;
    }
    if (listening) {
      setListening(false);
      return;
    }
    const rec = new (SpeechRec as new () => {
      lang: string;
      interimResults: boolean;
      onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onend: () => void;
      onerror: () => void;
      start: () => void;
    })();
    rec.lang = "en-IN";
    rec.interimResults = false;
    rec.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript;
      if (transcript) setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    setListening(true);
    rec.start();
  };

  return (
    <div className="mx-auto max-w-[1600px] h-[calc(100vh-4rem)] grid grid-cols-1 lg:grid-cols-[260px_1fr_340px] relative">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-full bg-charcoal-900 px-5 py-2.5 text-xs font-bold text-white shadow-soft animate-fade-up">
          {toast}
        </div>
      )}

      {/* Left Sidebar: Conversations */}
      <aside className="hidden lg:flex flex-col border-r border-zinc-200/70 bg-white">
        <div className="p-3.5 border-b border-zinc-100">
          <button
            type="button"
            onClick={startNewChat}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-charcoal-900 py-2.5 text-xs font-bold text-white hover:bg-twiggy-600 transition shadow-sm"
          >
            <MessageSquarePlus className="h-4 w-4" />
            New Chat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-thin p-2.5 space-y-1">
          <p className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            Recent Chats
          </p>
          {conversations.length === 0 && (
            <p className="px-2.5 py-2 text-xs text-zinc-400">
              Your past chats will appear here.
            </p>
          )}
          {conversations.map((c) => (
            <div
              key={c.id}
              className={`group flex items-center gap-1 rounded-xl px-2 py-1.5 text-xs transition ${
                activeConvId === c.id
                  ? "bg-twiggy-50 font-bold text-twiggy-700 border border-twiggy-200"
                  : "text-zinc-600 hover:bg-zinc-100"
              }`}
            >
              <button
                type="button"
                onClick={() => openConversation(c.id)}
                className="flex-1 text-left truncate px-1 py-0.5"
              >
                {c.title}
              </button>
              <button
                type="button"
                onClick={(e) => void handleDeleteConversation(e, c.id)}
                className="opacity-70 group-hover:opacity-100 rounded-lg p-1 text-zinc-400 hover:bg-red-50 hover:text-red-600 transition shrink-0"
                title="Delete chat"
                aria-label={`Delete ${c.title}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        {user && (
          <Link
            to="/profile"
            className="border-t border-zinc-100 bg-cream-50 p-4 space-y-2 hover:bg-cream-100/70 transition block"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-charcoal-900 truncate">
                {user.name}
              </span>
              <DietBadge diet={user.diet} />
            </div>
            <p className="text-[11px] text-zinc-500 truncate">
              {user.city} · Budget ₹{user.defaultBudget}
            </p>
            <p className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              {user.allergens.length > 0
                ? `Blocking ${user.allergens.join(", ")}`
                : "No allergens set"}
            </p>
          </Link>
        )}
      </aside>

      {/* Center: Conversational AI Food Concierge */}
      <section className="flex flex-col min-h-0 bg-cream-50">
        <div className="flex items-center justify-between border-b border-zinc-200/60 bg-white/70 px-5 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-br from-twiggy-400 to-twiggy-600 text-white">
              <Sparkles className="h-3.5 w-3.5" />
            </div>
            <div>
              <h1 className="text-sm font-extrabold text-charcoal-900 leading-none">
                Genie Concierge
              </h1>
              <p className="text-[10px] text-zinc-500 mt-0.5">
                {agentMode === "gemini" ? "Live Gemini AI + MCP" : "MCP Planner"}
              </p>
            </div>
          </div>
          <Link
            to="/discover"
            className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-[11px] font-bold text-charcoal-800 hover:border-twiggy-300 hover:text-twiggy-600 transition"
          >
            Browse all menus →
          </Link>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin px-4 sm:px-6 py-6 space-y-6">
          {messages.length === 0 && (
            <div className="mx-auto max-w-2xl pt-8 pb-6 animate-fade-up">
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-twiggy-400 to-twiggy-600 text-3xl shadow-glow">
                  🍽️
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-charcoal-900">
                  Hi {user?.name?.split(" ")[0] ?? "there"}! What sounds good today?
                </h2>
                <p className="mt-2 text-sm text-zinc-500 max-w-md mx-auto">
                  Ask in English, Hinglish, or tap the mic. Every option is automatically checked
                  for your <strong className="text-charcoal-800">{user?.diet}</strong> diet in{" "}
                  <strong className="text-charcoal-800">{user?.city}</strong>.
                </p>
              </div>

              <div className="mt-8 grid sm:grid-cols-2 gap-3">
                {QUICK_CARDS.map((card) => (
                  <button
                    key={card.title}
                    type="button"
                    onClick={() => sendMessage(card.prompt)}
                    className="group flex items-center gap-3.5 rounded-2xl border border-zinc-200/80 bg-white p-4 text-left shadow-card hover:border-twiggy-300 hover:shadow-soft hover:-translate-y-0.5 transition"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-cream-50 text-2xl group-hover:scale-110 transition">
                      {card.emoji}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-charcoal-900 group-hover:text-twiggy-600">
                        {card.title}
                      </p>
                      <p className="text-[11px] text-zinc-400 line-clamp-1">
                        &ldquo;{card.prompt}&rdquo;
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) => {
            const recs = m.role === "ASSISTANT" ? extractRecommendations(m.toolCalls) : [];
            return (
              <div
                key={m.id}
                className={`flex gap-3 animate-fade-up ${m.role === "USER" ? "justify-end" : "justify-start"}`}
              >
                {m.role === "ASSISTANT" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-twiggy-400 to-twiggy-600 text-white shadow-sm mt-0.5">
                    <Bot className="h-4 w-4" />
                  </div>
                )}

                <div
                  className={`max-w-2xl space-y-2.5 min-w-0 ${
                    m.role === "USER" ? "items-end flex flex-col" : "flex-1"
                  }`}
                >
                  {/* Sleek collapsible tool trace pills */}
                  {m.toolCalls && m.toolCalls.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {m.toolCalls.map((t, idx) => (
                        <ToolTraceCard key={`${m.id}-t-${idx}`} trace={t} />
                      ))}
                    </div>
                  )}

                  {/* Chat bubble */}
                  <div
                    className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-card ${
                      m.role === "USER"
                        ? "bg-charcoal-900 text-white rounded-tr-sm font-medium"
                        : "bg-white border border-zinc-200/80 text-charcoal-800 rounded-tl-sm"
                    }`}
                  >
                    {m.content ? (
                      m.role === "ASSISTANT" ? (
                        renderFormattedText(m.content)
                      ) : (
                        m.content
                      )
                    ) : (
                      <div className="flex items-center gap-1.5 py-1">
                        <span className="h-2 w-2 rounded-full bg-twiggy-400 animate-bounce" />
                        <span className="h-2 w-2 rounded-full bg-twiggy-500 animate-bounce [animation-delay:0.15s]" />
                        <span className="h-2 w-2 rounded-full bg-twiggy-600 animate-bounce [animation-delay:0.3s]" />
                      </div>
                    )}
                  </div>

                  {/* Interactive ONE-CLICK dish recommendation cards inside chat! */}
                  {recs.length > 0 && (
                    <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
                      {recs.map((dish) => {
                        const visual = getCuisineVisual(dish.cuisine);
                        return (
                          <div
                            key={dish.id}
                            className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-card hover:shadow-soft hover:border-twiggy-200 transition flex flex-col"
                          >
                            <div
                              className={`h-16 bg-gradient-to-r ${visual.gradient} px-3 flex items-center justify-between text-white`}
                            >
                              <span className="text-3xl">{getDishEmoji(dish.name, dish.cuisine)}</span>
                              <div className="flex items-center gap-1.5">
                                {dish.eta && (
                                  <span className="rounded-full bg-black/25 backdrop-blur px-2 py-0.5 text-[10px] font-bold flex items-center gap-0.5">
                                    <Clock className="h-2.5 w-2.5" /> {dish.eta}m
                                  </span>
                                )}
                                <span className="rounded-full bg-white text-charcoal-900 px-2 py-0.5 text-[10px] font-bold flex items-center gap-0.5 shadow-sm">
                                  <Star className="h-2.5 w-2.5 fill-amber-500 text-amber-500" />
                                  {dish.rating}
                                </span>
                              </div>
                            </div>
                            <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <DietBadge diet={dish.veg_type} jain={dish.jain_friendly} compact />
                                  <p className="text-xs font-extrabold text-charcoal-900 truncate">
                                    {dish.name}
                                  </p>
                                </div>
                                <Link
                                  to={`/restaurants/${dish.restaurantId}`}
                                  className="text-[11px] text-zinc-500 hover:text-twiggy-600 truncate block mt-0.5"
                                >
                                  {dish.restaurantName} · {dish.cuisine}
                                </Link>
                              </div>
                              <div className="flex items-center justify-between pt-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-extrabold text-charcoal-900">
                                    ₹{dish.price}
                                  </span>
                                  {dish.spice_level >= 3 && (
                                    <span className="inline-flex items-center text-[10px] font-bold text-orange-600">
                                      <Flame className="h-3 w-3" /> Spicy
                                    </span>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  disabled={addingDishId === dish.id}
                                  onClick={() => void quickAddDish(dish)}
                                  className="inline-flex items-center gap-1 rounded-full bg-twiggy-500 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-twiggy-600 disabled:opacity-50 shadow-sm active:scale-95 transition"
                                >
                                  <Plus className="h-3 w-3" />
                                  {addingDishId === dish.id ? "Adding" : "Add"}
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Floating Pill Composer */}
        <div className="p-3 sm:p-4 bg-gradient-to-t from-cream-50 via-cream-50 to-transparent">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="mx-auto flex max-w-3xl items-center gap-2 rounded-full border border-zinc-200 bg-white p-1.5 pl-2 shadow-soft focus-within:border-twiggy-400 focus-within:ring-4 focus-within:ring-twiggy-100 transition"
          >
            <button
              type="button"
              onClick={toggleVoice}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition ${
                listening
                  ? "bg-red-500 text-white animate-pulse"
                  : "bg-cream-50 text-zinc-600 hover:bg-twiggy-50 hover:text-twiggy-600"
              }`}
              title="Voice ordering"
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='Craving something? Try "spicy paneer under ₹300" or "make it two"...'
              className="flex-1 bg-transparent px-2 text-sm text-charcoal-900 placeholder:text-zinc-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="flex h-10 items-center gap-1.5 rounded-full bg-gradient-to-r from-twiggy-500 to-twiggy-600 px-5 text-xs font-bold text-white shadow-sm hover:from-twiggy-600 hover:to-twiggy-700 disabled:opacity-40 transition"
            >
              <Send className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </section>

      {/* Right Sidebar: Live Bag */}
      <aside className="hidden lg:flex flex-col border-l border-zinc-200/70 bg-white min-h-0">
        <CartPanel />
      </aside>
    </div>
  );
};
