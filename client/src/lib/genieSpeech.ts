import type { IndianLanguageCode } from "../i18n/languages";
import { translate } from "../i18n/translations";
import type { ToolTrace } from "../types";
import { api } from "./api";
import type { InlineDishRec } from "./extractMessageDishes";
import type { VoiceLanguage } from "./voiceSession";

export interface FollowUpAction {
  label: string;
  prompt: string;
}

export interface FollowUpSuggestion {
  displayQuestion: string | null;
  spokenQuestion: string | null;
  actions: FollowUpAction[];
}

/**
 * Cleans markdown and internal IDs so browser TTS reads Genie replies naturally in any Indian language.
 */
export function formatTextForSpeech(raw: string, lang: IndianLanguageCode = "en-IN"): string {
  if (!raw) return "";
  let s = raw;
  const rupeesWord = translate(lang, "trackRupees");

  // Remove confirmation IDs and raw dish/restaurant codes that sound robotic aloud.
  s = s.replace(/\bcfm_[A-Za-z0-9_-]+\b/g, "");
  s = s.replace(/\s*\(\s*(?:D\d{3,5}|R\d{2,4})\s*\)/gi, "");
  s = s.replace(/`(?:D\d{3,5}|R\d{2,4})`/gi, "");
  s = s.replace(/\b(?:D\d{4}|R\d{3})\b/g, "");

  // Convert currency & shorthand into the selected language's spoken form.
  s = s.replace(/₹\s*(\d+(?:,\d{3})*(?:\.\d+)?)/g, `$1 ${rupeesWord}`);
  s = s.replace(/~\s*(\d+)\s*mins?\b/gi, (_, m) => translate(lang, "trackAboutMins", { eta: m }));
  s = s.replace(/\b(\d+)\s*mins?\b/gi, "$1 minutes");
  s = s.replace(/\b(\d+(?:\.\d+)?)\s*km\b/gi, "$1 km");
  s = s.replace(/×/g, " ");
  s = s.replace(/&/g, " ");

  // Strip markdown formatting, code fences, bullet markers, and emojis.
  s = s.replace(/```[\s\S]*?```/g, " ");
  s = s.replace(/`([^`]+)`/g, "$1");
  s = s.replace(/\*\*([^*]+)\*\*/g, "$1");
  s = s.replace(/\*([^*]+)\*/g, "$1");
  s = s.replace(/#{1,6}\s*/g, "");
  s = s.replace(/^\s*[-*•]\s+/gm, ". ");
  s = s.replace(/\n{2,}/g, ". ");
  s = s.replace(/\n/g, ". ");
  s = s.replace(/[→←✓✔⚠️✨🍽️🔥🌿🥗🛒]/g, "");

  // Collapse repeated punctuation/spaces.
  s = s.replace(/\(\s*\)/g, "");
  s = s.replace(/\.{2,}/g, ".");
  s = s.replace(/\s*\.\s*\./g, ".");
  s = s.replace(/\s+,/g, ",");
  s = s.replace(/\s{2,}/g, " ").trim();

  if (s.length > 520) {
    const cut = s.lastIndexOf(".", 520);
    s = (cut > 200 ? s.slice(0, cut + 1) : s.slice(0, 520)).trim();
  }

  return s;
}

interface TrackOrderLike {
  status?: string;
  restaurant?: { name?: string; id?: string } | null;
  items?: Array<{ name?: string; quantity?: number }>;
  total?: number;
  eta_minutes?: number;
  delivery_address?: string;
  refund_amount?: number | null;
  cancellation_fee?: number | null;
  latest_order?: TrackOrderLike;
  orders?: TrackOrderLike[];
}

function localizeStatus(statusRaw: string, lang: IndianLanguageCode): string {
  switch (statusRaw) {
    case "PLACED":
      return translate(lang, "statusPlaced");
    case "ACCEPTED":
      return translate(lang, "statusAccepted");
    case "PREPARING":
      return translate(lang, "statusPreparing");
    case "OUT_FOR_DELIVERY":
      return translate(lang, "statusOutForDelivery");
    case "DELIVERED":
      return translate(lang, "statusDelivered");
    case "CANCELLED":
      return translate(lang, "statusCancelled");
    default:
      return statusRaw.replace(/_/g, " ").toLowerCase();
  }
}

/**
 * Formats a concise, structured spoken script for `track_order` strictly in the user's selected Indian language.
 */
export function formatTrackOrderForSpeech(
  toolCalls?: ToolTrace[],
  lang: IndianLanguageCode = "en-IN"
): string | null {
  if (!toolCalls || toolCalls.length === 0) return null;
  const latestTrack = [...toolCalls].reverse().find((t) => t.tool === "track_order" && !t.isError);
  if (!latestTrack || !latestTrack.result || typeof latestTrack.result !== "object") return null;

  const raw = latestTrack.result as TrackOrderLike;
  const order: TrackOrderLike | null =
    raw.status || raw.items?.length
      ? raw
      : raw.latest_order
        ? raw.latest_order
        : raw.orders?.[0] ?? null;

  if (!order) return null;

  const statusRaw = (order.status ?? "").toUpperCase();
  const statusWords = statusRaw
    ? lang === "en-IN"
      ? statusRaw.replace(/_/g, " ").toLowerCase()
      : localizeStatus(statusRaw, lang)
    : "";
  const parts: string[] = [translate(lang, "trackIntro")];

  if (order.restaurant?.name) {
    parts.push(`${translate(lang, "trackRestaurant")}: ${order.restaurant.name}.`);
  }
  if (statusWords) {
    parts.push(`${translate(lang, "trackStatus")}: ${statusWords}.`);
  }
  if (order.items && order.items.length > 0) {
    const itemList = order.items
      .filter((i) => i.name)
      .map((i) => `${i.quantity ?? 1} ${i.name}`)
      .join(", ");
    if (itemList) {
      parts.push(`${translate(lang, "trackItemOrdered")}: ${itemList}.`);
    }
  }
  if (order.total !== undefined && order.total !== null) {
    parts.push(`${translate(lang, "trackTotalAmount")}: ${order.total} ${translate(lang, "trackRupees")}.`);
  }
  if (
    order.eta_minutes !== undefined &&
    order.eta_minutes !== null &&
    statusRaw !== "DELIVERED" &&
    statusRaw !== "CANCELLED"
  ) {
    parts.push(`${translate(lang, "trackDeliveryTime")}: ${translate(lang, "trackAboutMins", { eta: order.eta_minutes })}.`);
  }
  if (order.delivery_address) {
    const prefix = statusRaw === "DELIVERED" ? translate(lang, "trackDeliveredTo") : translate(lang, "trackDeliveringTo");
    parts.push(`${prefix}: ${order.delivery_address}.`);
  }

  switch (statusRaw) {
    case "PLACED":
      parts.push(translate(lang, "trackClosePlaced"));
      break;
    case "ACCEPTED":
      parts.push(translate(lang, "trackCloseAccepted"));
      break;
    case "PREPARING":
      parts.push(translate(lang, "trackClosePreparing"));
      break;
    case "OUT_FOR_DELIVERY":
      parts.push(translate(lang, "trackCloseOut"));
      break;
    case "DELIVERED":
      parts.push(translate(lang, "trackCloseDelivered"));
      break;
    case "CANCELLED":
      if (order.refund_amount !== undefined && order.refund_amount !== null) {
        parts.push(
          translate(lang, "trackRefundLine", {
            refund: order.refund_amount,
            fee: order.cancellation_fee ?? 0,
          })
        );
      }
      break;
    default:
      break;
  }

  return parts.join(" ");
}

export function buildSpokenReply(
  toolCalls: ToolTrace[] | undefined,
  content: string,
  spokenQuestion?: string | null,
  lang: IndianLanguageCode = "en-IN"
): string {
  const trackScript = formatTrackOrderForSpeech(toolCalls, lang);
  if (trackScript) return trackScript;
  return formatTextForSpeech([content, spokenQuestion].filter(Boolean).join(". "), lang);
}

function alreadyAsksQuestion(content: string): boolean {
  const tail = content.trim().slice(-220);
  if (tail.includes("?")) return true;
  return /\b(would you like|shall i|do you want|want me to|should i|ready to place|confirm)\b/i.test(
    tail
  );
}

/**
 * Generates contextual follow-up questions and quick-reply buttons strictly in the selected Indian language.
 */
export function buildFollowUp(
  toolCalls: ToolTrace[] | undefined,
  content: string,
  dishes: InlineDishRec[],
  lang: IndianLanguageCode = "en-IN"
): FollowUpSuggestion {
  const hasQuestion = alreadyAsksQuestion(content);

  if (!toolCalls || toolCalls.length === 0) {
    return { displayQuestion: null, spokenQuestion: null, actions: [] };
  }

  const latest = [...toolCalls].reverse().find((t) => !t.isError);
  if (!latest) {
    const q = translate(lang, "fuSearchQuestion");
    return {
      displayQuestion: hasQuestion ? null : q,
      spokenQuestion: hasQuestion ? null : q,
      actions: [
        { label: translate(lang, "fuLightVeg"), prompt: "Show safe dishes matching my profile" },
        { label: translate(lang, "fuShowCart"), prompt: "Show my cart" },
      ],
    };
  }

  const chip = (
    key: Parameters<typeof translate>[1],
    enPrompt: string,
    vars?: Record<string, string | number>
  ): FollowUpAction => {
    const label = translate(lang, key, vars);
    return { label, prompt: lang === "en-IN" ? enPrompt : label };
  };

  if (latest.tool === "place_order") {
    const q = translate(lang, "fuPlacedQuestion");
    return {
      displayQuestion: hasQuestion ? null : q,
      spokenQuestion: hasQuestion ? null : q,
      actions: [
        chip("fuTrackOrder", "Track my latest order"),
        chip("fuCancelOrder", "Cancel my latest order"),
        chip("fuOrderElse", "Show popular dishes near me"),
      ],
    };
  }

  if (latest.tool === "preview_order") {
    const q = translate(lang, "fuPreviewQuestion");
    return {
      displayQuestion: hasQuestion ? null : q,
      spokenQuestion: hasQuestion ? null : q,
      actions: [
        chip("fuYesPlace", "Yes, confirm and place my order"),
        chip("fuShowCart", "Show my cart"),
        chip("fuNoCancel", "Do not place the order yet"),
      ],
    };
  }

  if (latest.tool === "track_order") {
    const result = latest.result as {
      status?: string;
      latest_order?: { status?: string };
      orders?: Array<{ status?: string }>;
    } | null;
    const status =
      result?.status ?? result?.latest_order?.status ?? result?.orders?.[0]?.status ?? "";
    const cancellable =
      status === "PLACED" || status === "ACCEPTED" || status === "PREPARING";
    const feePct = status === "PREPARING" ? 40 : status === "ACCEPTED" ? 15 : 5;
    const q = cancellable
      ? translate(lang, "fuTrackCancellable", {
          fee: feePct,
          status: status.toLowerCase(),
        })
      : translate(lang, "fuTrackActive");
    return {
      displayQuestion: hasQuestion ? null : q,
      spokenQuestion: hasQuestion ? null : q,
      actions: cancellable
        ? [
            chip("fuCancelOrder", "Cancel my latest order"),
            chip("fuRefreshStatus", "Track my latest order"),
            chip("fuOrderElse", "Find something tasty to eat"),
          ]
        : [
            chip("fuRefreshStatus", "Track my latest order"),
            chip("fuOrderElse", "Show top rated dishes near me"),
          ],
    };
  }

  if (latest.tool === "cancel_order") {
    const result = latest.result as {
      refund_amount?: number;
      cancellation_fee?: number;
    } | null;
    const refundLine =
      result?.refund_amount !== undefined
        ? ` ${translate(lang, "trackRefundLine", {
            refund: result.refund_amount,
            fee: result.cancellation_fee ?? 0,
          })}`
        : "";
    const q = `${translate(lang, "fuCancelledQuestion")}${refundLine}`;
    return {
      displayQuestion: hasQuestion ? null : q,
      spokenQuestion: hasQuestion ? null : q,
      actions: [
        chip("fuFindBiryani", "Show top rated biryani options near me"),
        chip("fuLightVeg", "Find a light vegetarian meal under ₹300"),
      ],
    };
  }

  if (latest.tool === "add_to_cart" || latest.tool === "view_cart") {
    const result = latest.result as { items?: unknown[] } | null;
    const hasItems = (result?.items?.length ?? 0) > 0;
    if (!hasItems) {
      const q = translate(lang, "cartEmptyTitle");
      return {
        displayQuestion: hasQuestion ? null : q,
        spokenQuestion: hasQuestion ? null : q,
        actions: [
          chip("promptSpicyTitle", "Find spicy vegetarian food under ₹300"),
          chip("fuFindBiryani", "Show top rated biryani options near me"),
        ],
      };
    }
    const q = translate(lang, "fuCartQuestion");
    return {
      displayQuestion: hasQuestion ? null : q,
      spokenQuestion: hasQuestion ? null : q,
      actions: [
        chip("fuPlaceOrder", "Place my order"),
        chip("fuMakeItTwo", "Make it two"),
        chip("fuShowCart", "Show my cart"),
      ],
    };
  }

  if (latest.tool === "search_restaurants" || latest.tool === "get_menu") {
    const first = dishes[0];
    const q = translate(lang, "fuSearchQuestion");
    const actions: FollowUpAction[] = first
      ? [
          {
            label: translate(lang, "fuAddItem", { name: first.name }),
            prompt:
              lang === "en-IN"
                ? `Add ${first.name} from ${first.restaurantName} to my cart`
                : `${translate(lang, "fuAddItem", { name: first.name })} (${first.restaurantName})`,
          },
          chip("fuLessSpicy", "Show something less spicy"),
          chip("fuShowCart", "Show my cart"),
        ]
      : [
          chip("promptSpicyTitle", "Show veg options under ₹300"),
          chip("promptJainTitle", "Find a light Jain lunch near me"),
        ];
    return {
      displayQuestion: hasQuestion ? null : q,
      spokenQuestion: hasQuestion ? null : q,
      actions,
    };
  }

  return { displayQuestion: null, spokenQuestion: null, actions: [] };
}

/**
 * Selects a matching voice STRICTLY for the user's selected Indian language.
 * Returns `null` if no voice for that language is installed on the device so we never
 * silently fall back to reading Tamil/Telugu/Hindi text with an English voice!
 */
export function selectBestVoice(
  voices: SpeechSynthesisVoice[],
  lang: VoiceLanguage
): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;
  const target = lang.toLowerCase();
  const baseLang = target.split("-")[0];

  const matching = voices.filter((v) => {
    const vLang = (v.lang || "").toLowerCase();
    return vLang === target || vLang.startsWith(`${baseLang}-`) || vLang === baseLang;
  });

  if (matching.length === 0) return null;

  const score = (v: SpeechSynthesisVoice): number => {
    const vLang = (v.lang || "").toLowerCase();
    const vName = (v.name || "").toLowerCase();
    let s = 0;
    if (vLang === target) s += 100;
    else s += 60;
    if (/natural|neural|online/.test(vName)) s += 30;
    if (/google|neerja|heera|ravi|pallavi|shruti|mohan|valluvar|kalpana|midhun|sobha|tanishaa|aarohi|dhwani/.test(vName)) {
      s += 20;
    }
    if (v.localService) s += 2;
    return s;
  };

  matching.sort((a, b) => score(b) - score(a));
  return matching[0];
}

export function isSpeechSynthesisSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    (("speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined") ||
      typeof Audio !== "undefined")
  );
}

export interface SpeakerState {
  isSupported: boolean;
  isSpeaking: boolean;
  activeMessageId: string | null;
}

export class GenieSpeaker {
  private activeMessageId: string | null = null;
  private isSpeaking = false;
  private activeAudio: HTMLAudioElement | null = null;
  private activeBlobUrl: string | null = null;
  private abortController: AbortController | null = null;
  private sessionSeq = 0;
  private listeners = new Set<(state: SpeakerState) => void>();

  public getState(): SpeakerState {
    return {
      isSupported: isSpeechSynthesisSupported(),
      isSpeaking: this.isSpeaking,
      activeMessageId: this.activeMessageId,
    };
  }

  public subscribe(fn: (state: SpeakerState) => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  public speak(
    text: string,
    options: {
      messageId?: string;
      lang?: VoiceLanguage;
      rate?: number;
      onMissingVoice?: (lang: VoiceLanguage) => void;
    } = {}
  ): void {
    if (typeof window === "undefined") return;
    const lang = options.lang ?? "en-IN";
    const clean = formatTextForSpeech(text, lang);
    if (!clean) return;

    this.stop();
    const mySeq = ++this.sessionSeq;
    const msgId = options.messageId ?? null;

    const hasBrowserSynth =
      "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
    const voices = hasBrowserSynth ? window.speechSynthesis.getVoices() : [];
    const matchedVoice = hasBrowserSynth ? selectBestVoice(voices, lang) : null;

    // 1. If a real installed native voice matches the selected Indian language, use instant local TTS.
    if (hasBrowserSynth && matchedVoice) {
      try {
        const utterance = new SpeechSynthesisUtterance(clean);
        utterance.lang = lang;
        utterance.rate = options.rate ?? 1.45;
        utterance.pitch = 1.0;
        utterance.voice = matchedVoice;

        this.activeMessageId = msgId;
        this.isSpeaking = true;
        this.emit();

        utterance.onend = () => {
          if (this.sessionSeq === mySeq) {
            this.activeMessageId = null;
            this.isSpeaking = false;
            this.emit();
          }
        };

        utterance.onerror = () => {
          if (this.sessionSeq === mySeq) {
            this.activeMessageId = null;
            this.isSpeaking = false;
            this.emit();
          }
        };

        window.speechSynthesis.speak(utterance);
        return;
      } catch {
        // Fall through to server-side MP3 TTS below.
      }
    }

    // 2. Otherwise (e.g. Windows/Chrome/Android without Tamil/Telugu/Malayalam voice pack downloaded),
    // automatically stream REAL native MP3 audio from our backend /api/tts endpoint!
    void this.speakViaServerTts(clean, lang, msgId, mySeq, options.rate, options.onMissingVoice);
  }

  private async speakViaServerTts(
    cleanText: string,
    lang: VoiceLanguage,
    msgId: string | null,
    mySeq: number,
    rate?: number,
    onMissingVoice?: (lang: VoiceLanguage) => void
  ): Promise<void> {
    if (typeof Audio === "undefined") {
      onMissingVoice?.(lang);
      return;
    }

    const controller = new AbortController();
    this.abortController = controller;
    this.activeMessageId = msgId;
    this.isSpeaking = true;
    this.emit();

    try {
      const blob = await api.ttsBlob(cleanText, lang, controller.signal);
      if (this.sessionSeq !== mySeq) return;

      const blobUrl = URL.createObjectURL(blob);
      const audio = new Audio(blobUrl) as HTMLAudioElement & {
        preservesPitch?: boolean;
        webkitPreservesPitch?: boolean;
        mozPreservesPitch?: boolean;
      };
      const targetRate = Math.min(1.85, Math.max(0.95, rate ?? 1.45));
      const applySpeed = () => {
        audio.preservesPitch = true;
        audio.webkitPreservesPitch = true;
        audio.mozPreservesPitch = true;
        audio.defaultPlaybackRate = targetRate;
        audio.playbackRate = targetRate;
      };
      applySpeed();
      audio.onloadedmetadata = applySpeed;
      this.activeBlobUrl = blobUrl;
      this.activeAudio = audio;

      const finish = () => {
        if (this.sessionSeq === mySeq) {
          this.cleanupAudio();
          this.activeMessageId = null;
          this.isSpeaking = false;
          this.emit();
        }
      };

      audio.onended = finish;
      audio.onerror = () => {
        finish();
        onMissingVoice?.(lang);
      };

      await audio.play();
    } catch {
      if (this.sessionSeq !== mySeq) return;
      this.cleanupAudio();
      this.activeMessageId = null;
      this.isSpeaking = false;
      this.emit();
      if (!controller.signal.aborted) {
        onMissingVoice?.(lang);
      }
    }
  }

  private cleanupAudio(): void {
    if (this.activeAudio) {
      try {
        this.activeAudio.pause();
        this.activeAudio.src = "";
      } catch {
        // ignore
      }
      this.activeAudio = null;
    }
    if (this.activeBlobUrl) {
      try {
        URL.revokeObjectURL(this.activeBlobUrl);
      } catch {
        // ignore
      }
      this.activeBlobUrl = null;
    }
  }

  public stop(): void {
    this.sessionSeq += 1;
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    this.cleanupAudio();
    if (
      typeof window !== "undefined" &&
      "speechSynthesis" in window &&
      typeof SpeechSynthesisUtterance !== "undefined"
    ) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    if (this.isSpeaking || this.activeMessageId !== null) {
      this.isSpeaking = false;
      this.activeMessageId = null;
      this.emit();
    }
  }

  private emit(): void {
    const state = this.getState();
    this.listeners.forEach((fn) => fn(state));
  }
}
