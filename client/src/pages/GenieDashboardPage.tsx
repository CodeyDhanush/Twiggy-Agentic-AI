import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowUp,
  Clock,
  Compass,
  Flame,
  History,
  Leaf,
  Loader2,
  MessageSquarePlus,
  Mic,
  Plus,
  RotateCcw,
  Salad,
  Search,
  ShieldCheck,
  Sparkles,
  Square,
  Star,
  Trash2,
  UtensilsCrossed,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { CartPanel } from "../components/CartPanel";
import { DietBadge } from "../components/DietBadge";
import { ToolTraceCard } from "../components/ToolTraceCard";
import { FoodImage, ToastNotification } from "../components/ui/Primitives";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { useVoiceOrdering } from "../hooks/useVoiceOrdering";
import { INDIAN_LANGUAGES } from "../i18n/languages";
import { api, streamGenieChat } from "../lib/api";
import { extractMessageDishes, type InlineDishRec } from "../lib/extractMessageDishes";
import { assignUniqueDishPhotos, getDishPhoto } from "../lib/foodMedia";
import { buildFollowUp, buildSpokenReply, GenieSpeaker, type SpeakerState } from "../lib/genieSpeech";
import type { ChatMessage, ConversationSummary, ToolTrace } from "../types";

const PROMPT_CARDS = [
  {
    icon: Flame,
    titleKey: "promptSpicyTitle" as const,
    subtitleKey: "promptSpicySub" as const,
    prompt: "Find spicy vegetarian food under ₹300",
    cardCls: "bg-terracotta text-cream border-terracotta-700/40",
    iconCls: "bg-cream/20 text-gold",
    subCls: "text-cream/85",
  },
  {
    icon: Leaf,
    titleKey: "promptJainTitle" as const,
    subtitleKey: "promptJainSub" as const,
    prompt: "Find a light Jain lunch near me",
    cardCls: "bg-olive text-cream border-olive-800/40",
    iconCls: "bg-cream/20 text-sand",
    subCls: "text-cream/90",
  },
  {
    icon: UtensilsCrossed,
    titleKey: "promptBiryaniTitle" as const,
    subtitleKey: "promptBiryaniSub" as const,
    prompt: "Show top rated biryani options near me",
    cardCls: "bg-caramel text-cream border-caramel-800/40",
    iconCls: "bg-cream/20 text-gold",
    subCls: "text-cream/85",
  },
  {
    icon: Salad,
    titleKey: "promptHealthyTitle" as const,
    subtitleKey: "promptHealthySub" as const,
    prompt: "Suggest something healthy for dinner",
    cardCls: "bg-sand border border-caramel/40 text-espresso",
    iconCls: "bg-cocoa text-gold",
    subCls: "text-espresso-600",
  },
];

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
  const { language, meta, setLanguage, t } = useLanguage();
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [historyQuery, setHistoryQuery] = useState("");
  const [activeConvId, setActiveConvId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [addingDishId, setAddingDishId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; tone: "default" | "success" | "error" } | null>(null);
  const [agentMode, setAgentMode] = useState<string>("gemini");
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);
  const [voiceReplyEnabled, setVoiceReplyEnabled] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem("twiggy_voice_reply");
      return saved === null ? true : saved === "true";
    } catch {
      return true;
    }
  });
  const speakerRef = useRef<GenieSpeaker | null>(null);
  const [speakerState, setSpeakerState] = useState<SpeakerState>({
    isSupported: false,
    isSpeaking: false,
    activeMessageId: null,
  });
  const voiceReplyRef = useRef(voiceReplyEnabled);
  voiceReplyRef.current = voiceReplyEnabled;
  const languageRef = useRef(language);
  languageRef.current = language;
  const metaRef = useRef(meta);
  metaRef.current = meta;
  const tRef = useRef(t);
  tRef.current = t;
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const sendingRef = useRef(false);
  const lastSubmittedVoiceSessionRef = useRef<number>(-1);
  const voiceBaseInputRef = useRef<string>("");
  const voiceMarkIdleRef = useRef<() => void>(() => {});

  useEffect(() => {
    const speaker = new GenieSpeaker();
    speakerRef.current = speaker;
    setSpeakerState(speaker.getState());
    const unsub = speaker.subscribe(setSpeakerState);
    return () => {
      unsub();
      speaker.stop();
      speakerRef.current = null;
    };
  }, []);

  const toggleVoiceReply = () => {
    setVoiceReplyEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem("twiggy_voice_reply", String(next));
      } catch {
        // ignore storage errors
      }
      if (!next) speakerRef.current?.stop();
      showToast(next ? "Genie voice replies ON" : "Genie voice replies muted");
      return next;
    });
  };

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
    setHistoryDrawerOpen(false);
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
    speakerRef.current?.stop();
    setActiveConvId(undefined);
    setMessages([]);
    setHistoryDrawerOpen(false);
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

  const sendMessage = useCallback(async (textToSend?: string) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || sendingRef.current) return;
    speakerRef.current?.stop();
    sendingRef.current = true;
    setInput("");
    setSending(true);

    const userMsgId = `u-${Date.now()}`;
    const assistantMsgId = `a-${Date.now()}`;
    let streamedText = "";
    const streamedTools: ToolTrace[] = [];
    setMessages((prev) => [
      ...prev,
      { id: userMsgId, role: "USER", content: trimmed },
      { id: assistantMsgId, role: "ASSISTANT", content: "", toolCalls: [] },
    ]);

    try {
      await streamGenieChat(
        { message: trimmed, conversation_id: activeConvId, language },
        {
          onMeta: (meta) => {
            setActiveConvId(meta.conversationId);
            setAgentMode(meta.agentMode);
          },
          onDelta: (delta) => {
            streamedText += delta;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId ? { ...m, content: m.content + delta } : m
              )
            );
          },
          onReplaceReply: (replacedText) => {
            streamedText = replacedText;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId ? { ...m, content: replacedText } : m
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
            streamedTools.push({ ...trace, pending: false });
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
            const finalText = done.reply?.trim() || streamedText;
            if (done.reply && done.reply !== streamedText) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId ? { ...m, content: done.reply } : m
                )
              );
            }
            void loadConversations();

            // Speak concise structured reply strictly in selected Indian language (native voice OR /api/tts MP3).
            if (voiceReplyRef.current && (finalText.trim() || streamedTools.length > 0)) {
              const lang = languageRef.current;
              const dishes = extractMessageDishes(streamedTools, finalText);
              const followUp = buildFollowUp(streamedTools, finalText, dishes, lang);
              const toSpeak = buildSpokenReply(
                streamedTools,
                finalText,
                followUp.spokenQuestion,
                lang
              );
              speakerRef.current?.speak(toSpeak, {
                messageId: assistantMsgId,
                lang,
                onMissingVoice: () => {
                  showToast(
                    tRef.current("genieVoiceMissingHint", { lang: metaRef.current.nativeName }),
                    "error"
                  );
                },
              });
            }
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
      sendingRef.current = false;
      setSending(false);
      voiceMarkIdleRef.current();
    }
  }, [activeConvId, input, language, loadConversations, setCart]);

  const handleVoiceFinalTranscript = useCallback(
    (transcript: string, sessionId: number) => {
      // Session-level guard guarantees each voice session appends its finalized text ONCE.
      if (lastSubmittedVoiceSessionRef.current === sessionId) return;
      lastSubmittedVoiceSessionRef.current = sessionId;

      const base = voiceBaseInputRef.current.trim();
      voiceBaseInputRef.current = "";
      const combined = [base, transcript].filter(Boolean).join(" ").trim();

      // Dictation-first UX: NEVER auto-submit when voice stops!
      // Place the complete transcript into the input box so the user can review/edit and press Enter.
      setInput(combined);
      showToast(tRef.current("genieVoiceCaptured"));
      requestAnimationFrame(() => inputRef.current?.focus());
    },
    []
  );

  const voice = useVoiceOrdering({
    language,
    continuous: true,
    autoSubmit: false,
    onFinalTranscript: handleVoiceFinalTranscript,
  });
  voiceMarkIdleRef.current = voice.markIdle;

  // Keep speech recognition language synchronized with the global Indian language selector.
  useEffect(() => {
    voice.setLanguage(language);
  }, [language, voice.setLanguage]);

  const handleMicClick = () => {
    if (voice.status === "listening" || voice.status === "requesting_permission") {
      voice.stop();
      return;
    }
    if (voice.status === "processing" || sending) return;
    // Stop Genie speaking immediately so the mic never hears Genie's own voice!
    speakerRef.current?.stop();
    // Preserve any text already in the box before starting dictation.
    voiceBaseInputRef.current = input.trim();
    void voice.start();
  };

  const liveComposerValue =
    voice.status === "listening"
      ? [voiceBaseInputRef.current, voice.transcript].filter(Boolean).join(" ")
      : input;

  const micTooltip =
    voice.status === "listening"
      ? "Stop recording"
      : voice.status === "requesting_permission"
        ? "Requesting microphone access..."
        : voice.status === "processing"
          ? "Processing your request..."
          : "Start voice ordering";

  const filteredConversations = conversations.filter((c) =>
    !historyQuery.trim() ? true : c.title.toLowerCase().includes(historyQuery.trim().toLowerCase())
  );

  const renderSidebarBody = () => (
    <>
      <div className="p-3.5 sm:p-4 space-y-2.5 border-b border-caramel/30">
        <button
          type="button"
          onClick={startNewChat}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-terracotta py-2.5 text-xs font-bold text-cream hover:bg-terracotta-600 shadow-surface transition"
        >
          <MessageSquarePlus className="h-4 w-4 text-gold" />
          {t("genieNewChat")}
        </button>

        <div className="relative">
          <Search className="h-3.5 w-3.5 text-sand/65 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={historyQuery}
            onChange={(e) => setHistoryQuery(e.target.value)}
            placeholder={t("genieSearchChats")}
            className="w-full h-9 rounded-lg border border-caramel/35 bg-cocoa-950/60 pl-8 pr-3 text-xs text-cream placeholder:text-sand/55 focus:border-gold focus:outline-none"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-dark p-2.5 space-y-1">
        <p className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gold/85">
          {t("genieRecentChats")}
        </p>
        {filteredConversations.length === 0 ? (
          <p className="px-2.5 py-3 text-xs text-sand/65">
            {historyQuery ? "No matching chats." : t("genieNoChats")}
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
                  className="opacity-75 group-hover:opacity-100 rounded-md p-1 text-sand/80 hover:bg-[#7D241C] hover:text-cream transition shrink-0"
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
          onClick={() => setHistoryDrawerOpen(false)}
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
    </>
  );

  return (
    <div className="mx-auto max-w-[1600px] genie-shell-height grid grid-cols-1 lg:grid-cols-[276px_1fr_344px]">
      <ToastNotification message={toast?.msg ?? null} tone={toast?.tone} />

      {/* Desktop Left Sidebar: Deep Cocoa / Espresso */}
      <aside className="hidden lg:flex flex-col border-r border-caramel/40 texture-espresso text-cream min-h-0">
        {renderSidebarBody()}
      </aside>

      {/* Mobile Slide-Over Conversations Drawer */}
      <AnimatePresence>
        {historyDrawerOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setHistoryDrawerOpen(false)}
              className="absolute inset-0 bg-espresso-950/65 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              role="dialog"
              aria-modal="true"
              aria-label="Conversation history"
              className="relative w-[82%] max-w-[300px] h-full texture-espresso text-cream flex flex-col border-r border-gold/35 shadow-modal"
            >
              <div className="flex items-center justify-between px-4 py-3 bg-cocoa border-b border-caramel/40">
                <span className="text-xs font-bold uppercase tracking-wider text-gold">
                  {t("genieChats")}
                </span>
                <button
                  type="button"
                  onClick={() => setHistoryDrawerOpen(false)}
                  aria-label="Close conversations"
                  className="p-1.5 rounded-lg text-sand hover:bg-caramel hover:text-cream"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {renderSidebarBody()}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Center: Warm Cream Concierge Canvas */}
      <section className="flex flex-col min-h-0 bg-cream">
        <div className="flex items-center justify-between gap-2 border-b border-border bg-sand-light px-3 sm:px-5 py-2 sm:py-3">
          <div className="flex items-center gap-2 min-w-0">
            {/* Mobile Conversations Button */}
            <button
              type="button"
              onClick={() => setHistoryDrawerOpen(true)}
              aria-label="Open conversations history"
              title="Conversations"
              className="lg:hidden inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cocoa text-gold border border-gold/30 hover:bg-caramel transition"
            >
              <History className="h-4 w-4" />
            </button>

            <div className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cocoa text-gold shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-sm sm:text-base font-bold text-cocoa leading-none truncate">
                Twiggy Genie
              </h1>
              <p className="text-[10px] sm:text-[11px] font-medium text-caramel mt-0.5 truncate">
                {agentMode === "gemini" ? "Gemini AI · MCP" : "MCP Planner"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Mobile Quick New Chat Button */}
            <button
              type="button"
              onClick={startNewChat}
              aria-label="New conversation"
              title="New conversation"
              className="lg:hidden inline-flex h-8 w-8 items-center justify-center rounded-lg bg-terracotta text-cream hover:bg-terracotta-600 transition shadow-sm"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" />
            </button>

            {speakerState.isSpeaking && (
              <button
                type="button"
                onClick={() => speakerRef.current?.stop()}
                className="inline-flex h-8 items-center gap-1 rounded-lg bg-terracotta px-2 sm:px-2.5 text-[11px] font-bold text-cream shadow-sm hover:bg-terracotta-600 transition"
                title="Stop Genie speaking"
                aria-label="Stop Genie speaking"
              >
                <span className="flex items-end gap-0.5 h-3" aria-hidden="true">
                  <span className="w-0.5 h-2 bg-gold animate-pulse" />
                  <span className="w-0.5 h-3 bg-cream animate-pulse [animation-delay:0.15s]" />
                  <span className="w-0.5 h-1.5 bg-gold animate-pulse [animation-delay:0.3s]" />
                </span>
                <span className="hidden sm:inline">{t("genieSpeakingStop")}</span>
              </button>
            )}

            {speakerState.isSupported && (
              <button
                type="button"
                onClick={toggleVoiceReply}
                aria-label={voiceReplyEnabled ? t("genieMuted") : t("genieVoiceOn")}
                aria-pressed={voiceReplyEnabled}
                title={voiceReplyEnabled ? t("genieVoiceOn") : t("genieMuted")}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2 sm:px-2.5 text-xs font-semibold transition ${
                  voiceReplyEnabled
                    ? "bg-cocoa border-gold/45 text-cream hover:bg-cocoa-700"
                    : "bg-cream border-caramel/35 text-caramel hover:bg-sand"
                }`}
              >
                {voiceReplyEnabled ? (
                  <Volume2 className="h-3.5 w-3.5 text-gold" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" />
                )}
                <span className="hidden sm:inline">{voiceReplyEnabled ? t("genieVoiceOn") : t("genieMuted")}</span>
              </button>
            )}

            <Link
              to="/discover"
              aria-label={t("genieExploreKitchens")}
              title={t("genieExploreKitchens")}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-olive px-2 sm:px-3 text-xs font-semibold text-cream hover:bg-olive-700 transition shadow-sm"
            >
              <Compass className="h-3.5 w-3.5 sm:hidden" />
              <span className="hidden sm:inline">{t("genieExploreKitchens")}</span>
            </Link>
          </div>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin px-3 sm:px-6 py-3 sm:py-6">
          <div className="mx-auto max-w-2xl space-y-4 sm:space-y-6">
            {messages.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="genie-welcome-wrap pt-2 sm:pt-8 pb-2 sm:pb-6"
              >
                <div className="genie-welcome-card rounded-2xl sm:rounded-3xl texture-cocoa p-5 sm:p-9 text-center text-cream shadow-elevated border border-gold/35">
                  <div className="genie-welcome-icon mx-auto mb-3 sm:mb-4 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl sm:rounded-2xl bg-terracotta text-gold shadow-surface border border-gold/35">
                    <Sparkles className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                  <h2 className="genie-welcome-title font-display text-xl sm:text-3xl font-bold tracking-tight leading-tight">
                    {t("genieWelcome1")}{" "}
                    <span className="italic text-gold">{t("genieWelcomeHighlight")}</span>
                  </h2>
                  <p className="genie-welcome-subtitle mt-1.5 sm:mt-2.5 text-xs sm:text-sm text-sand/90 leading-relaxed max-w-md mx-auto">
                    {t("genieWelcomeSub")}
                  </p>
                </div>

                {/* Compact 2×2 grid on BOTH mobile and desktop so commands never stack vertically too tall */}
                <div className="genie-prompts-grid mt-3 sm:mt-5 grid grid-cols-2 gap-2 sm:gap-3.5">
                  {PROMPT_CARDS.map((card) => {
                    const Icon = card.icon;
                    return (
                      <motion.button
                        key={card.titleKey}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        onClick={() => void sendMessage(t(card.titleKey))}
                        className={`genie-prompt-card group flex flex-col sm:flex-row items-start gap-2 sm:gap-3.5 rounded-xl sm:rounded-2xl border p-3 sm:p-4 text-left shadow-surface hover:shadow-elevated transition ${card.cardCls}`}
                      >
                        <div
                          className={`genie-prompt-icon flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg sm:rounded-xl ${card.iconCls}`}
                        >
                          <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="genie-prompt-title font-heading text-xs sm:text-sm font-bold leading-snug">
                            {t(card.titleKey)}
                          </p>
                          <p className={`hidden sm:block text-xs mt-0.5 ${card.subCls}`}>
                            {t(card.subtitleKey)}
                          </p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            <AnimatePresence initial={false}>
              {messages.map((m, msgIdx) => {
                const isAssistant = m.role === "ASSISTANT";
                const isLatestAssistant = isAssistant && msgIdx === messages.length - 1;
                const recs = isAssistant ? extractMessageDishes(m.toolCalls, m.content) : [];
                const uniquePhotos = recs.length > 0 ? assignUniqueDishPhotos(recs) : null;
                const followUp =
                  isLatestAssistant && m.content && !sending
                    ? buildFollowUp(m.toolCalls, m.content, recs, language)
                    : null;
                const isThisSpeaking = speakerState.isSpeaking && speakerState.activeMessageId === m.id;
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
                            <>
                              {renderFormattedText(m.content)}
                              {speakerState.isSupported && (
                                <div className="mt-2 pt-1.5 border-t border-caramel/20 flex items-center justify-between gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (isThisSpeaking) {
                                        speakerRef.current?.stop();
                                      } else {
                                        const textToRead = buildSpokenReply(
                                          m.toolCalls,
                                          m.content,
                                          followUp?.spokenQuestion ?? null,
                                          language
                                        );
                                        speakerRef.current?.speak(textToRead, {
                                          messageId: m.id,
                                          lang: language,
                                          onMissingVoice: () => {
                                            showToast(
                                              t("genieVoiceMissingHint", { lang: meta.nativeName })
                                            );
                                          },
                                        });
                                      }
                                    }}
                                    className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold transition ${
                                      isThisSpeaking
                                        ? "bg-terracotta text-cream"
                                        : "text-caramel hover:bg-sand hover:text-cocoa"
                                    }`}
                                  >
                                    {isThisSpeaking ? (
                                      <>
                                        <Square className="h-2.5 w-2.5 fill-current" />
                                        {t("genieStopSpeaking")}
                                      </>
                                    ) : (
                                      <>
                                        <Volume2 className="h-3 w-3" />
                                        {t("genieListen")}
                                      </>
                                    )}
                                  </button>
                                </div>
                              )}
                            </>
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
                        <div className={`grid gap-2.5 pt-1 ${recs.length > 1 ? "sm:grid-cols-2" : "max-w-sm"}`}>
                          {recs.map((dish) => {
                            const media =
                              uniquePhotos?.get(dish.id) ??
                              getDishPhoto(dish.name, dish.cuisine, dish.id);
                            return (
                              <div
                                key={dish.id}
                                className="group overflow-hidden rounded-xl border border-caramel/35 bg-sand-light shadow-surface hover:border-cocoa hover:shadow-elevated transition flex"
                              >
                                <FoodImage
                                  src={media.url}
                                  alt={dish.name}
                                  fallbackColor={media.fallbackColor}
                                  className="h-20 w-20 sm:h-24 sm:w-24 shrink-0"
                                />
                                <div className="p-2.5 flex-1 min-w-0 flex flex-col justify-between">
                                  <div>
                                    <div className="flex items-center gap-1.5">
                                      <DietBadge diet={dish.veg_type} jain={dish.jain_friendly} compact />
                                      <p className="font-heading text-xs font-bold text-cocoa truncate">
                                        {dish.name}
                                      </p>
                                    </div>
                                    {dish.restaurantId ? (
                                      <Link
                                        to={`/restaurants/${dish.restaurantId}`}
                                        className="text-[11px] font-medium text-caramel hover:text-terracotta truncate block mt-0.5"
                                      >
                                        {dish.restaurantName}
                                      </Link>
                                    ) : (
                                      <p className="text-[11px] font-medium text-caramel truncate mt-0.5">
                                        {dish.restaurantName}
                                      </p>
                                    )}
                                    <div className="mt-0.5 flex items-center gap-2 text-[10px] text-espresso-600 tabular-nums">
                                      {dish.rating !== undefined && (
                                        <span className="inline-flex items-center gap-0.5 font-semibold">
                                          <Star className="h-2.5 w-2.5 fill-gold text-gold" />
                                          {dish.rating}
                                        </span>
                                      )}
                                      {dish.eta !== undefined && (
                                        <span className="inline-flex items-center gap-0.5">
                                          <Clock className="h-2.5 w-2.5 text-olive-800" /> {dish.eta}m
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  <div className="flex items-center justify-between pt-1">
                                    <span className="text-xs font-bold text-cocoa tabular-nums">
                                      ₹{dish.price}
                                      {dish.fromAction && dish.quantity && dish.quantity > 1 && (
                                        <span className="ml-1 text-[10px] font-medium text-espresso-600">
                                          (₹{dish.unitPrice} × {dish.quantity})
                                        </span>
                                      )}
                                    </span>
                                    {dish.showAddButton ? (
                                      <button
                                        type="button"
                                        disabled={addingDishId === dish.id}
                                        onClick={() => void quickAddDish(dish)}
                                        className="inline-flex items-center gap-1 rounded-lg bg-terracotta px-2.5 py-1 text-[11px] font-bold text-cream hover:bg-terracotta-600 disabled:opacity-50 transition"
                                      >
                                        <Plus className="h-3 w-3" />
                                        {addingDishId === dish.id ? "..." : t("menuAdd")}
                                      </button>
                                    ) : (
                                      <span className="rounded-md bg-cocoa px-2 py-0.5 text-[10px] font-bold text-gold tabular-nums">
                                        {dish.quantity ?? 1}×
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {followUp && (followUp.displayQuestion || followUp.actions.length > 0) && (
                        <div className="rounded-xl border border-olive/45 bg-olive/18 px-3.5 py-2.5 space-y-2">
                          {followUp.displayQuestion && (
                            <p className="text-xs font-semibold text-cocoa leading-snug">
                              {followUp.displayQuestion}
                            </p>
                          )}
                          {followUp.actions.length > 0 && (
                            <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pb-0.5">
                              {followUp.actions.map((action) => (
                                <button
                                  key={action.label}
                                  type="button"
                                  disabled={sending}
                                  onClick={() => void sendMessage(action.prompt)}
                                  className="shrink-0 rounded-lg border border-caramel/40 bg-cream px-2.5 py-1 text-[11px] font-bold text-cocoa hover:bg-cocoa hover:text-cream hover:border-gold/50 disabled:opacity-50 transition shadow-sm"
                                >
                                  {action.label}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        {/* Message Composer + Voice Ordering Status Bar */}
        <div className="border-t border-border bg-sand-light px-4 sm:px-6 py-3 space-y-2.5">
          <AnimatePresence>
            {voice.status !== "idle" && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.16 }}
                role="status"
                aria-live="polite"
                className={`mx-auto max-w-2xl rounded-xl border px-3.5 py-2.5 text-xs shadow-surface flex flex-wrap items-center justify-between gap-2.5 ${
                  voice.status === "error"
                    ? "border-[#8E2A1E]/40 bg-[#F4DFD8] text-[#7D241C]"
                    : voice.status === "listening"
                      ? "border-terracotta/50 bg-cocoa text-cream"
                      : "border-caramel/40 bg-cream text-espresso"
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  {voice.status === "requesting_permission" && (
                    <Loader2 className="h-4 w-4 animate-spin text-caramel shrink-0 mt-0.5" />
                  )}
                  {voice.status === "listening" && (
                    <span className="relative flex h-3 w-3 shrink-0 mt-1">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gold opacity-80" />
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-terracotta border border-gold" />
                    </span>
                  )}
                  {voice.status === "processing" && (
                    <Loader2 className="h-4 w-4 animate-spin text-terracotta shrink-0 mt-0.5" />
                  )}
                  {voice.status === "error" && (
                    <AlertCircle className="h-4 w-4 text-[#8E2A1E] shrink-0 mt-0.5" />
                  )}

                  <div className="min-w-0 flex-1">
                    {voice.status === "requesting_permission" && (
                      <p className="font-semibold text-cocoa">{t("genieRequestingMic")}</p>
                    )}
                    {voice.status === "listening" && (
                      <>
                        <p className="font-bold text-gold leading-tight">
                          {t("genieListening")} <span className="font-normal text-sand/85">({meta.nativeName})</span>
                        </p>
                        <p className="mt-0.5 text-[11px] text-sand/85 leading-snug">
                          {t("genieListeningHint")}
                        </p>
                      </>
                    )}
                    {voice.status === "processing" && (
                      <p className="font-semibold text-cocoa">
                        Processing your request...
                        {voice.finalTranscript && (
                          <span className="ml-1.5 font-normal text-espresso-600">
                            &ldquo;{voice.finalTranscript}&rdquo;
                          </span>
                        )}
                      </p>
                    )}
                    {voice.status === "error" && (
                      <p className="font-semibold">{voice.error}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {voice.status === "listening" && (
                    <>
                      <button
                        type="button"
                        onClick={voice.stop}
                        className="inline-flex items-center gap-1 rounded-lg bg-terracotta px-2.5 py-1.5 text-[11px] font-bold text-cream hover:bg-terracotta-600 transition"
                      >
                        <Square className="h-3 w-3 fill-current" />
                        {t("genieStop")}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          voiceBaseInputRef.current = "";
                          voice.cancel();
                        }}
                        aria-label={t("genieCancel")}
                        className="inline-flex items-center justify-center rounded-lg bg-espresso/60 p-1.5 text-sand hover:bg-espresso hover:text-cream transition"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                  {voice.status === "requesting_permission" && (
                    <button
                      type="button"
                      onClick={voice.cancel}
                      className="rounded-lg border border-caramel/35 bg-sand-light px-2.5 py-1 text-[11px] font-semibold text-cocoa hover:bg-sand transition"
                    >
                      {t("genieCancel")}
                    </button>
                  )}
                  {voice.status === "error" && (
                    <>
                      {voice.errorCode !== "unsupported" && (
                        <button
                          type="button"
                          onClick={() => {
                            voice.clearError();
                            void voice.start();
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#8E2A1E] px-2.5 py-1 text-[11px] font-bold text-cream hover:bg-[#7D241C] transition"
                        >
                          <RotateCcw className="h-3 w-3" />
                          {t("genieRetry")}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={voice.clearError}
                        aria-label="Dismiss voice error"
                        className="rounded-lg p-1 text-[#7D241C] hover:bg-[#8E2A1E]/15 transition"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className={`mx-auto flex max-w-2xl items-center gap-2 rounded-xl border px-2 py-1.5 shadow-surface transition ${
              voice.status === "listening"
                ? "border-terracotta bg-cream ring-2 ring-terracotta/30"
                : "border-caramel/40 bg-cream focus-within:border-cocoa focus-within:ring-2 focus-within:ring-gold/40"
            }`}
          >
            <button
              type="button"
              onClick={handleMicClick}
              disabled={voice.status === "processing" || sending}
              title={micTooltip}
              aria-label={micTooltip}
              aria-pressed={voice.status === "listening"}
              data-voice-status={voice.status}
              className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition disabled:opacity-50 ${
                voice.status === "listening"
                  ? "bg-terracotta text-cream shadow-sm ring-2 ring-gold/60"
                  : voice.status === "requesting_permission"
                    ? "bg-caramel text-cream"
                    : voice.status === "error"
                      ? "bg-[#8E2A1E]/15 text-[#7D241C] hover:bg-[#8E2A1E]/25"
                      : "text-caramel hover:bg-sand hover:text-cocoa"
              }`}
            >
              {voice.status === "listening" && (
                <span className="animate-ping absolute inset-0 rounded-lg bg-terracotta opacity-40 pointer-events-none" />
              )}
              {voice.status === "requesting_permission" || voice.status === "processing" ? (
                <Loader2 className="h-4 w-4 animate-spin relative z-10" />
              ) : voice.status === "listening" ? (
                <Square className="h-3.5 w-3.5 fill-current relative z-10" />
              ) : (
                <Mic className="h-4 w-4 relative z-10" />
              )}
            </button>

            <input
              ref={inputRef}
              type="text"
              value={liveComposerValue}
              readOnly={voice.status === "listening"}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                voice.status === "listening"
                  ? t("genieListening")
                  : t("genieComposerPlaceholder")
              }
              className="flex-1 min-w-0 bg-transparent px-1 text-sm text-espresso placeholder:text-espresso-500/75 focus:outline-none"
            />

            <button
              type="button"
              onClick={() => {
                const idx = INDIAN_LANGUAGES.findIndex((l) => l.code === language);
                const next = INDIAN_LANGUAGES[(idx + 1) % INDIAN_LANGUAGES.length];
                setLanguage(next.code);
                voice.setLanguage(next.code);
                showToast(`${next.nativeName} (${next.englishName})`);
              }}
              disabled={voice.status === "listening" || voice.status === "requesting_permission"}
              title={`${meta.nativeName} (${meta.englishName})`}
              aria-label="Switch Indian language"
              className="inline-flex h-8 shrink-0 items-center rounded-lg border border-caramel/30 bg-sand-light px-1.5 sm:px-2 text-[10px] font-bold text-cocoa hover:bg-sand disabled:opacity-50 transition"
            >
              {meta.short}
            </button>

            <button
              type="submit"
              disabled={sending || voice.status === "listening" || !input.trim()}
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
