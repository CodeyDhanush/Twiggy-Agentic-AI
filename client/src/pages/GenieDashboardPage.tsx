import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUp,
  Clock,
  Flame,
  Leaf,
  MessageSquarePlus,
  Mic,
  MicOff,
  Plus,
  Salad,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import { CartPanel } from "../components/CartPanel";
import { DietBadge } from "../components/DietBadge";
import { ToolTraceCard } from "../components/ToolTraceCard";
import { FoodImage, ToastNotification } from "../components/ui/Primitives";
import { useAuth } from "../context/AuthContext";
import { api, streamGenieChat } from "../lib/api";
import { getDishPhoto } from "../lib/foodMedia";
import type { ChatMessage, ConversationSummary, ToolTrace } from "../types";

const PROMPT_CARDS = [
  {
    icon: Flame,
    title: "Spicy food under ₹300",
    subtitle: "Bold flavours within your budget",
    prompt: "Find spicy vegetarian food under ₹300",
    cardCls: "bg-terracotta text-cream border-terracotta-700/40",
    iconCls: "bg-cream/20 text-gold",
    subCls: "text-cream/85",
  },
  {
    icon: Leaf,
    title: "Light Jain lunch",
    subtitle: "Strictly Jain-friendly options nearby",
    prompt: "Find a light Jain lunch near me",
    cardCls: "bg-olive text-cream border-olive-800/40",
    iconCls: "bg-cream/20 text-sand",
    subCls: "text-cream/90",
  },
  {
    icon: UtensilsCrossed,
    title: "Best biryani nearby",
    subtitle: "Top-rated kitchens delivering now",
    prompt: "Show top rated biryani options near me",
    cardCls: "bg-caramel text-cream border-caramel-800/40",
    iconCls: "bg-cream/20 text-gold",
    subCls: "text-cream/85",
  },
  {
    icon: Salad,
    title: "Healthy dinner options",
    subtitle: "Fresh, lighter bowls & meals",
    prompt: "Suggest something healthy for dinner",
    cardCls: "bg-sand border border-caramel/40 text-espresso",
    iconCls: "bg-cocoa text-gold",
    subCls: "text-espresso-600",
  },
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
              <strong key={j} className="font-bold text-cocoa">
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith("`") && part.endsWith("`")) {
            return (
              <code
                key={j}
                className="rounded-md bg-sand px-1.5 py-0.5 font-mono text-[11px] font-semibold text-cocoa"
              >
                {part.slice(1, -1)}
              </code>
            );
          }
          if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
            return (
              <em key={j} className="italic text-espresso-700">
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
  const [historyQuery, setHistoryQuery] = useState("");
  const [activeConvId, setActiveConvId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [addingDishId, setAddingDishId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; tone: "default" | "success" | "error" } | null>(null);
  const [agentMode, setAgentMode] = useState<string>("gemini");
  const [listening, setListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const showToast = (msg: string, tone: "default" | "success" | "error" = "default") => {
    setToast({ msg, tone });
    setTimeout(() => setToast(null), 2600);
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
      showToast("Could not load conversation.", "error");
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
      showToast("Conversation deleted", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not delete chat.", "error");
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
      showToast(`Added ${dish.name} to cart`, "success");
    } catch (err) {
      const e = err as Error & { code?: string };
      if (e.code === "RESTAURANT_MISMATCH") {
        const ok = window.confirm(`${e.message}\n\nReplace your cart with ${dish.restaurantName}?`);
        if (ok) {
          const updated = await api.updateCartItem({
            dish_id: dish.id,
            quantity: 1,
            action: "add",
            replace_cart: true,
          });
          setCart(updated);
          showToast(`Switched cart & added ${dish.name}`, "success");
        }
      } else {
        showToast(e.message, "error");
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
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId
                  ? { ...m, toolCalls: [...(m.toolCalls ?? []), { tool, args, pending: true }] }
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
          onCartUpdate: (updatedCart) => setCart(updatedCart),
          onDone: (done) => {
            setCart(done.cart);
            setActiveConvId(done.conversationId);
            setAgentMode(done.agentMode);
            void loadConversations();
          },
          onError: (msg) => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId ? { ...m, content: m.content || `Error: ${msg}` } : m
              )
            );
          },
        }
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not reach Genie.";
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantMsgId ? { ...m, content: msg } : m))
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

  const filteredConversations = conversations.filter((c) =>
    !historyQuery.trim() ? true : c.title.toLowerCase().includes(historyQuery.trim().toLowerCase())
  );

  return (
    <div className="mx-auto max-w-[1600px] h-[calc(100dvh-4rem-3.75rem)] md:h-[calc(100dvh-4rem)] grid grid-cols-1 lg:grid-cols-[276px_1fr_344px]">
      <ToastNotification message={toast?.msg ?? null} tone={toast?.tone} />

      {/* Left Sidebar: Deep Cocoa / Espresso */}
      <aside className="hidden lg:flex flex-col border-r border-caramel/40 texture-espresso text-cream min-h-0">
        <div className="p-4 space-y-2.5 border-b border-caramel/30">
          <button
            type="button"
            onClick={startNewChat}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-terracotta py-2.5 text-xs font-bold text-cream hover:bg-terracotta-600 shadow-surface transition"
          >
            <MessageSquarePlus className="h-4 w-4 text-gold" />
            New conversation
          </button>

          <div className="relative">
            <Search className="h-3.5 w-3.5 text-sand/65 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={historyQuery}
              onChange={(e) => setHistoryQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full h-9 rounded-lg border border-caramel/35 bg-cocoa-950/60 pl-8 pr-3 text-xs text-cream placeholder:text-sand/55 focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-dark p-2.5 space-y-1">
          <p className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gold/85">
            Recent conversations
          </p>
          {filteredConversations.length === 0 ? (
            <p className="px-2.5 py-3 text-xs text-sand/65">
              {historyQuery ? "No matching chats." : "Your conversations will appear here."}
            </p>
          ) : (
            filteredConversations.map((c) => {
              const active = activeConvId === c.id;
              return (
                <div
                  key={c.id}
                  className={`group flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs transition ${
                    active
                      ? "bg-caramel font-semibold text-cream shadow-sm"
                      : "text-sand/85 hover:bg-cocoa"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => void openConversation(c.id)}
                    className="flex-1 text-left truncate px-1 py-0.5"
                  >
                    {c.title}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => void handleDeleteConversation(e, c.id)}
                    className="opacity-65 group-hover:opacity-100 rounded-md p-1 text-sand/80 hover:bg-[#7D241C] hover:text-cream transition shrink-0"
                    title="Delete conversation"
                    aria-label={`Delete ${c.title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {user && (
          <Link
            to="/profile"
            className="border-t border-caramel/40 bg-cocoa p-4 space-y-2 hover:bg-cocoa-700 transition block"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-cream truncate">{user.name}</span>
              <DietBadge diet={user.diet} tone="dark" />
            </div>
            <p className="text-[11px] text-sand/85 truncate">
              {user.city} · Budget ₹{user.defaultBudget}
            </p>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-gold">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                {user.allergens.length > 0
                  ? `Blocking: ${user.allergens.join(", ")}`
                  : "No allergens declared"}
              </span>
            </p>
          </Link>
        )}
      </aside>

      {/* Center: Warm Cream Concierge Canvas */}
      <section className="flex flex-col min-h-0 bg-cream">
        <div className="flex items-center justify-between border-b border-border bg-sand-light px-5 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cocoa text-gold shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h1 className="font-display text-base font-bold text-cocoa leading-none">
                Twiggy Genie
              </h1>
              <p className="text-[11px] font-medium text-caramel mt-0.5">
                {agentMode === "gemini" ? "Gemini AI · Connected to MCP" : "MCP Planner"}
              </p>
            </div>
          </div>

          <Link
            to="/discover"
            className="rounded-lg bg-olive px-3 py-1.5 text-xs font-semibold text-cream hover:bg-olive-700 transition shadow-sm"
          >
            Explore kitchens
          </Link>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin px-4 sm:px-6 py-6">
          <div className="mx-auto max-w-2xl space-y-6">
            {messages.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="pt-8 pb-6"
              >
                <div className="rounded-3xl texture-cocoa p-7 sm:p-9 text-center text-cream shadow-elevated border border-gold/35">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-terracotta text-gold shadow-surface border border-gold/35">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
                    Your cravings. Your choices.{" "}
                    <span className="italic text-gold">Your Genie.</span>
                  </h2>
                  <p className="mt-2.5 text-sm text-sand/90 leading-relaxed max-w-md mx-auto">
                    Tell us what you&apos;re hungry for. Let Genie find the perfect meal.
                  </p>
                </div>

                <div className="mt-5 grid sm:grid-cols-2 gap-3.5">
                  {PROMPT_CARDS.map((card) => {
                    const Icon = card.icon;
                    return (
                      <motion.button
                        key={card.title}
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.99 }}
                        type="button"
                        onClick={() => void sendMessage(card.prompt)}
                        className={`group flex items-start gap-3.5 rounded-2xl border p-4 text-left shadow-surface hover:shadow-elevated transition ${card.cardCls}`}
                      >
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.iconCls}`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-heading text-sm font-bold">{card.title}</p>
                          <p className={`text-xs mt-0.5 ${card.subCls}`}>{card.subtitle}</p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            <AnimatePresence initial={false}>
              {messages.map((m) => {
                const recs = m.role === "ASSISTANT" ? extractRecommendations(m.toolCalls) : [];
                return (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22 }}
                    className={`flex gap-3 ${m.role === "USER" ? "justify-end" : "justify-start"}`}
                  >
                    {m.role === "ASSISTANT" && (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-cocoa text-gold mt-0.5 shadow-sm">
                        <Sparkles className="h-3.5 w-3.5" />
                      </div>
                    )}

                    <div
                      className={`space-y-2.5 min-w-0 ${
                        m.role === "USER" ? "max-w-md flex flex-col items-end" : "flex-1 max-w-2xl"
                      }`}
                    >
                      {m.toolCalls && m.toolCalls.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {m.toolCalls.map((t, idx) => (
                            <ToolTraceCard key={`${m.id}-t-${idx}`} trace={t} />
                          ))}
                        </div>
                      )}

                      <div
                        className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-surface ${
                          m.role === "USER"
                            ? "bg-cocoa text-cream rounded-tr-sm border border-gold/25"
                            : "bg-sand-light border border-caramel/30 text-espresso rounded-tl-sm"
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
                            <span className="h-1.5 w-1.5 rounded-full bg-terracotta animate-bounce" />
                            <span className="h-1.5 w-1.5 rounded-full bg-caramel animate-bounce [animation-delay:0.12s]" />
                            <span className="h-1.5 w-1.5 rounded-full bg-cocoa animate-bounce [animation-delay:0.24s]" />
                          </div>
                        )}
                      </div>

                      {recs.length > 0 && (
                        <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
                          {recs.map((dish) => {
                            const media = getDishPhoto(dish.name, dish.cuisine, dish.id);
                            return (
                              <div
                                key={dish.id}
                                className="group overflow-hidden rounded-xl border border-caramel/35 bg-sand-light shadow-surface hover:border-cocoa hover:shadow-elevated transition flex"
                              >
                                <FoodImage
                                  src={media.url}
                                  alt={dish.name}
                                  fallbackColor={media.fallbackColor}
                                  className="h-24 w-24 shrink-0"
                                />
                                <div className="p-2.5 flex-1 min-w-0 flex flex-col justify-between">
                                  <div>
                                    <div className="flex items-center gap-1.5">
                                      <DietBadge diet={dish.veg_type} jain={dish.jain_friendly} compact />
                                      <p className="font-heading text-xs font-bold text-cocoa truncate">
                                        {dish.name}
                                      </p>
                                    </div>
                                    <Link
                                      to={`/restaurants/${dish.restaurantId}`}
                                      className="text-[11px] font-medium text-caramel hover:text-terracotta truncate block mt-0.5"
                                    >
                                      {dish.restaurantName}
                                    </Link>
                                    <div className="mt-0.5 flex items-center gap-2 text-[10px] text-espresso-600 tabular-nums">
                                      <span className="inline-flex items-center gap-0.5 font-semibold">
                                        <Star className="h-2.5 w-2.5 fill-gold text-gold" />
                                        {dish.rating}
                                      </span>
                                      {dish.eta && (
                                        <span className="inline-flex items-center gap-0.5">
                                          <Clock className="h-2.5 w-2.5 text-olive-800" /> {dish.eta}m
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  <div className="flex items-center justify-between pt-1">
                                    <span className="text-xs font-bold text-cocoa tabular-nums">
                                      ₹{dish.price}
                                    </span>
                                    <button
                                      type="button"
                                      disabled={addingDishId === dish.id}
                                      onClick={() => void quickAddDish(dish)}
                                      className="inline-flex items-center gap-1 rounded-lg bg-terracotta px-2.5 py-1 text-[11px] font-bold text-cream hover:bg-terracotta-600 disabled:opacity-50 transition"
                                    >
                                      <Plus className="h-3 w-3" />
                                      {addingDishId === dish.id ? "..." : "Add"}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        {/* Message Composer */}
        <div className="border-t border-border bg-sand-light px-4 sm:px-6 py-3.5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="mx-auto flex max-w-2xl items-center gap-2 rounded-xl border border-caramel/40 bg-cream px-2 py-1.5 shadow-surface focus-within:border-cocoa focus-within:ring-2 focus-within:ring-gold/40 transition"
          >
            <button
              type="button"
              onClick={toggleVoice}
              aria-label={listening ? "Stop voice input" : "Start voice input"}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition ${
                listening
                  ? "bg-[#8E2A1E] text-cream animate-pulse"
                  : "text-caramel hover:bg-sand hover:text-cocoa"
              }`}
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='Ask Genie: "Spicy veg under ₹300", "make it two", "track my order"...'
              className="flex-1 bg-transparent px-1 text-sm text-espresso placeholder:text-espresso-500/75 focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-terracotta text-cream hover:bg-terracotta-600 disabled:opacity-40 transition shadow-sm"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </form>
        </div>
      </section>

      {/* Right Sidebar: Warm Sand CartPanel */}
      <aside className="hidden lg:flex flex-col border-l border-caramel/35 bg-sand min-h-0">
        <CartPanel />
      </aside>
    </div>
  );
};
