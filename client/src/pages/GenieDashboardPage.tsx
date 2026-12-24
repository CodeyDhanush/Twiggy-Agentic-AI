import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUp, Mic, MicOff, Plus, SquarePen } from "lucide-react";
import { CartPanel } from "../components/CartPanel";
import { DietBadge } from "../components/DietBadge";
import { ToolTraceCard } from "../components/ToolTraceCard";
import { useAuth } from "../context/AuthContext";
import { api, streamGenieChat } from "../lib/api";
import { getDishPhoto } from "../lib/cuisineVisuals";
import type { ChatMessage, ConversationSummary, ToolTrace } from "../types";

const SUGGESTIONS = [
  "Spicy vegetarian dinner under ₹300",
  "Light Jain lunch nearby",
  "Best biryani under ₹350",
  "Where is my last order?",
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
              <strong key={j} className="font-semibold text-ink">
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith("`") && part.endsWith("`")) {
            return (
              <code
                key={j}
                className="rounded bg-paper border border-rule px-1 py-0.5 font-mono text-[11px] text-ink"
              >
                {part.slice(1, -1)}
              </code>
            );
          }
          if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
            return (
              <em key={j} className="italic">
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
  const [listening, setListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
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
      // ignore
    }
  };

  const startNewChat = () => {
    setActiveConvId(undefined);
    setMessages([]);
  };

  const quickAddDish = async (dish: InlineDishRec) => {
    setAddingDishId(dish.id);
    try {
      const updated = await api.updateCartItem({ dish_id: dish.id, quantity: 1, action: "add" });
      setCart(updated);
      showToast(`Added ${dish.name}`);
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
          showToast(`Added ${dish.name}`);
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
          onMeta: (meta) => setActiveConvId(meta.conversationId),
          onDelta: (delta) => {
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantMsgId ? { ...m, content: m.content + delta } : m))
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
      const msg = err instanceof Error ? err.message : "Could not reach Twiggy Genie.";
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
      showToast("Voice input requires Chrome or Edge.");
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
      const t = e.results?.[0]?.[0]?.transcript;
      if (t) setInput((prev) => (prev ? `${prev} ${t}` : t));
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    setListening(true);
    rec.start();
  };

  return (
    <div className="mx-auto max-w-[1440px] h-[calc(100vh-3.5rem)] grid grid-cols-1 lg:grid-cols-[240px_1fr_320px] bg-white">
      {toast && (
        <div className="fixed bottom-16 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-lg bg-ink px-4 py-2 text-xs font-medium text-white">
          {toast}
        </div>
      )}

      {/* Left Column: History */}
      <aside className="hidden lg:flex flex-col border-r border-rule bg-paper">
        <div className="p-3 border-b border-rule">
          <button
            type="button"
            onClick={startNewChat}
            className="flex w-full items-center gap-2 rounded-lg border border-rule bg-white px-3 py-2 text-xs font-medium text-ink hover:border-[#c8c0b4] transition"
          >
            <SquarePen className="h-3.5 w-3.5 text-ink-muted" />
            New order chat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-thin p-2 space-y-0.5">
          {conversations.length === 0 ? (
            <p className="px-3 py-4 text-xs text-ink-soft">No past chats yet.</p>
          ) : (
            conversations.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => openConversation(c.id)}
                className={`w-full rounded-md px-3 py-2 text-left text-xs transition truncate ${
                  activeConvId === c.id
                    ? "bg-white border border-rule font-medium text-ink"
                    : "text-ink-muted hover:bg-white/60 hover:text-ink"
                }`}
              >
                {c.title}
              </button>
            ))
          )}
        </div>

        {user && (
          <Link to="/profile" className="border-t border-rule p-4 hover:bg-white/60 transition block">
            <p className="text-xs font-semibold text-ink truncate">{user.name}</p>
            <p className="text-[11px] text-ink-muted mt-0.5">
              {user.city} · ₹{user.defaultBudget} budget
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <DietBadge diet={user.diet} />
              {user.allergens.length > 0 && (
                <span className="text-[10px] text-ink-muted">
                  No {user.allergens.join(", ")}
                </span>
              )}
            </div>
          </Link>
        )}
      </aside>

      {/* Center Column: Conversation */}
      <section className="flex flex-col min-h-0 bg-white">
        <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin px-5 sm:px-8 py-8">
          <div className="mx-auto max-w-2xl space-y-6">
            {messages.length === 0 && (
              <div className="pt-14 pb-6">
                <h1 className="font-serif text-4xl sm:text-5xl text-ink leading-tight">
                  What are you having today, {user?.name?.split(" ")[0] ?? "friend"}?
                </h1>
                <p className="mt-2.5 text-sm text-ink-muted">
                  Ask in English or Hinglish. Your{" "}
                  <span className="text-ink font-medium">{user?.diet}</span> preference
                  {user?.allergens?.length
                    ? ` and ${user.allergens.join(", ")} allergy`
                    : ""}{" "}
                  are applied automatically.
                </p>

                <div className="mt-8 border-t border-rule divide-y divide-rule">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => sendMessage(s)}
                      className="w-full py-3 flex items-center justify-between text-left text-sm text-ink hover:text-chili-500 transition"
                    >
                      <span>{s}</span>
                      <span className="text-ink-soft">→</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m) => {
              const recs = m.role === "ASSISTANT" ? extractRecommendations(m.toolCalls) : [];
              return (
                <div key={m.id} className={m.role === "USER" ? "flex justify-end" : "space-y-2.5"}>
                  {m.role === "USER" ? (
                    <div className="max-w-md rounded-xl bg-paper border border-rule px-4 py-2.5 text-sm text-ink">
                      {m.content}
                    </div>
                  ) : (
                    <>
                      {m.toolCalls && m.toolCalls.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {m.toolCalls.map((t, idx) => (
                            <ToolTraceCard key={`${m.id}-t-${idx}`} trace={t} />
                          ))}
                        </div>
                      )}

                      <div className="text-sm leading-relaxed text-ink">
                        {m.content ? (
                          renderFormattedText(m.content)
                        ) : (
                          <span className="text-xs text-ink-soft">Checking kitchens...</span>
                        )}
                      </div>

                      {recs.length > 0 && (
                        <div className="grid sm:grid-cols-2 gap-3 pt-2">
                          {recs.map((dish) => (
                            <div
                              key={dish.id}
                              className="overflow-hidden rounded-lg border border-rule bg-white flex"
                            >
                              <img
                                src={getDishPhoto(dish.name, dish.cuisine)}
                                alt={dish.name}
                                className="h-24 w-24 object-cover shrink-0 bg-[#E6E0D6]"
                              />
                              <div className="p-2.5 flex-1 min-w-0 flex flex-col justify-between">
                                <div>
                                  <div className="flex items-center gap-1.5">
                                    <DietBadge diet={dish.veg_type} jain={dish.jain_friendly} compact />
                                    <p className="text-xs font-semibold text-ink truncate">
                                      {dish.name}
                                    </p>
                                  </div>
                                  <Link
                                    to={`/restaurants/${dish.restaurantId}`}
                                    className="text-[11px] text-ink-muted hover:text-chili-500 truncate block mt-0.5"
                                  >
                                    {dish.restaurantName} · {dish.rating} ★
                                  </Link>
                                </div>
                                <div className="flex items-center justify-between pt-1">
                                  <span className="text-xs font-semibold text-ink tabular-nums">
                                    ₹{dish.price}
                                  </span>
                                  <button
                                    type="button"
                                    disabled={addingDishId === dish.id}
                                    onClick={() => void quickAddDish(dish)}
                                    className="inline-flex items-center gap-1 rounded-md border border-chili-500 px-2.5 py-1 text-[11px] font-semibold text-chili-500 hover:bg-chili-500 hover:text-white disabled:opacity-50 transition"
                                  >
                                    <Plus className="h-3 w-3" />
                                    {addingDishId === dish.id ? "Adding" : "Add"}
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Clean Composer */}
        <div className="border-t border-rule bg-white px-4 sm:px-8 py-3.5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="mx-auto flex max-w-2xl items-center gap-2 rounded-lg border border-rule bg-paper px-2 py-1.5 focus-within:border-ink transition"
          >
            <button
              type="button"
              onClick={toggleVoice}
              className={`p-2 rounded-md transition ${
                listening ? "bg-red-600 text-white" : "text-ink-muted hover:text-ink"
              }`}
              title="Voice input"
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask for a dish, cuisine, or say “place my order”"
              className="flex-1 bg-transparent px-1 text-sm text-ink placeholder:text-ink-soft focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="flex h-8 w-8 items-center justify-center rounded-md bg-ink text-white hover:bg-chili-500 disabled:opacity-30 transition"
              aria-label="Send message"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </form>
        </div>
      </section>

      {/* Right Column: Live Bag */}
      <aside className="hidden lg:flex flex-col border-l border-rule bg-white min-h-0">
        <CartPanel />
      </aside>
    </div>
  );
};
