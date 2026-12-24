import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Bot,
  MessageSquarePlus,
  Mic,
  MicOff,
  Send,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
} from "lucide-react";
import { CartPanel } from "../components/CartPanel";
import { DietBadge } from "../components/DietBadge";
import { ToolTraceCard } from "../components/ToolTraceCard";
import { useAuth } from "../context/AuthContext";
import { api, streamGenieChat } from "../lib/api";
import type { ChatMessage, ConversationSummary, ToolTrace } from "../types";

const QUICK_PROMPTS = [
  "Find spicy vegetarian food under ₹300",
  "Kuch light jain lunch dikhao",
  "Show my cart",
  "Place my order",
  "Track my order",
];

function renderFormattedText(text: string): React.ReactNode {
  // Minimal safe inline markdown (**bold** and `code`) without raw HTML injection
  const lines = text.split("\n");
  return lines.map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return (
      <p key={i} className={i > 0 ? "mt-1.5" : ""}>
        {parts.map((part, j) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return (
              <strong key={j} className="font-semibold text-charcoal-900">
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith("`") && part.endsWith("`")) {
            return (
              <code
                key={j}
                className="rounded bg-stone-200/80 px-1 py-0.5 font-mono text-[11px] text-charcoal-900"
              >
                {part.slice(1, -1)}
              </code>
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
  const [agentMode, setAgentMode] = useState<string>("gemini");
  const [listening, setListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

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

  // Bonus Priority 3: Voice ordering via Web Speech API
  const toggleVoice = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      alert("Voice recognition is not supported in this browser. Try Chrome or Edge.");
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
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    setListening(true);
    rec.start();
  };

  return (
    <div className="mx-auto max-w-[1600px] h-[calc(100vh-3.5rem)] grid grid-cols-1 lg:grid-cols-[260px_1fr_320px]">
      {/* Left Sidebar: Conversations & Profile */}
      <aside className="hidden lg:flex flex-col border-r border-stone-200 bg-white">
        <div className="p-3 border-b border-stone-200">
          <button
            type="button"
            onClick={startNewChat}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-charcoal-900 py-2.5 text-xs font-bold text-white hover:bg-charcoal-800 transition"
          >
            <MessageSquarePlus className="h-4 w-4" />
            New Genie Chat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-thin p-2 space-y-1">
          <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-stone-400">
            History
          </p>
          {conversations.length === 0 && (
            <p className="px-2 text-xs text-stone-400">No conversations yet.</p>
          )}
          {conversations.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => openConversation(c.id)}
              className={`w-full rounded-xl px-3 py-2 text-left text-xs transition truncate ${
                activeConvId === c.id
                  ? "bg-twiggy-50 font-semibold text-twiggy-700 border border-twiggy-200"
                  : "text-stone-600 hover:bg-stone-100"
              }`}
            >
              {c.title}
            </button>
          ))}
        </div>

        {user && (
          <div className="border-t border-stone-200 bg-cream-50 p-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-charcoal-900 truncate">{user.name}</span>
              <DietBadge diet={user.diet} />
            </div>
            <p className="text-[11px] text-stone-500 truncate">
              {user.city} · Budget ₹{user.defaultBudget}
            </p>
            <p className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
              <ShieldCheck className="h-3 w-3" />
              {user.allergens.length > 0
                ? `Blocking: ${user.allergens.join(", ")}`
                : "No allergens declared"}
            </p>
          </div>
        )}
      </aside>

      {/* Center: Streaming AI Chat + Visible MCP Tool Traces */}
      <section className="flex flex-col min-h-0 bg-cream-50">
        <div className="flex items-center justify-between border-b border-stone-200/80 bg-white/70 px-5 py-2.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-twiggy-600" />
            <h1 className="text-sm font-bold text-charcoal-900">Genie AI Assistant</h1>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
              agentMode === "gemini"
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-amber-50 text-amber-800 border border-amber-200"
            }`}
          >
            {agentMode === "gemini"
              ? "Gemini + MCP Tools"
              : "MCP Deterministic Planner (set GEMINI_API_KEY)"}
          </span>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin px-5 py-6 space-y-5">
          {messages.length === 0 && (
            <div className="mx-auto max-w-xl text-center pt-10">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-twiggy-500 to-twiggy-700 text-white shadow-lg">
                <Bot className="h-7 w-7" />
              </div>
              <h2 className="text-xl font-extrabold text-charcoal-900">
                What are you craving in {user?.city ?? "your city"}?
              </h2>
              <p className="mt-2 text-sm text-stone-500">
                Ask in English or Hinglish. Every search, cart edit, preview, and order runs through
                real Bearer-authenticated MCP tools with strict diet &amp; allergen checks.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="rounded-full border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-charcoal-800 shadow-sm hover:border-twiggy-300 hover:bg-twiggy-50 transition"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-3 ${m.role === "USER" ? "justify-end" : "justify-start"}`}
            >
              {m.role === "ASSISTANT" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-twiggy-600 text-white shadow-sm">
                  <Bot className="h-4 w-4" />
                </div>
              )}

              <div
                className={`max-w-2xl space-y-2 ${m.role === "USER" ? "items-end flex flex-col" : ""}`}
              >
                {m.toolCalls && m.toolCalls.length > 0 && (
                  <div className="w-full space-y-1.5">
                    {m.toolCalls.map((t, idx) => (
                      <ToolTraceCard key={`${m.id}-t-${idx}`} trace={t} />
                    ))}
                  </div>
                )}

                <div
                  className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                    m.role === "USER"
                      ? "bg-charcoal-900 text-white rounded-tr-sm"
                      : "bg-white border border-stone-200 text-charcoal-800 rounded-tl-sm"
                  }`}
                >
                  {m.content ? (
                    m.role === "ASSISTANT" ? (
                      renderFormattedText(m.content)
                    ) : (
                      m.content
                    )
                  ) : (
                    <span className="inline-flex gap-1 text-stone-400 text-xs">
                      Thinking via MCP tools...
                    </span>
                  )}
                </div>
              </div>

              {m.role === "USER" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-stone-200 text-charcoal-800">
                  <UserIcon className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="border-t border-stone-200 bg-white p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="mx-auto flex max-w-3xl items-center gap-2"
          >
            <button
              type="button"
              onClick={toggleVoice}
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition ${
                listening
                  ? "border-red-300 bg-red-50 text-red-600 animate-pulse"
                  : "border-stone-200 bg-cream-50 text-stone-600 hover:bg-stone-100"
              }`}
              title="Voice ordering (Web Speech API)"
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='Ask Genie: "Spicy veg under ₹300", "make it two", "kuch jain dikhao"...'
              className="flex-1 h-11 rounded-xl border border-stone-300 bg-cream-50 px-4 text-sm focus:border-twiggy-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-twiggy-100"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="flex h-11 items-center gap-1.5 rounded-xl bg-twiggy-600 px-5 text-sm font-bold text-white shadow-sm hover:bg-twiggy-700 disabled:opacity-50 transition"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </section>

      {/* Right Sidebar: Authoritative Live Cart */}
      <aside className="hidden lg:flex flex-col border-l border-stone-200 bg-white min-h-0">
        <CartPanel />
      </aside>
    </div>
  );
};
