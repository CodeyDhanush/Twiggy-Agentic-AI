/**
 * Framework-agnostic Web Speech API controller for Twiggy Genie voice ordering.
 *
 * Guarantees:
 * - Strict singleton recognition instance per active session (no parallel sessions).
 * - Monotonic sessionId rejects stale events from previous/cancelled sessions.
 * - Proper `event.resultIndex` + `isFinal` handling (interim and final kept separate).
 * - Deduplication of re-emitted final segment indices and exact consecutive repeats.
 * - Single controlled, exactly-once transcript submission triggered only on clean session end.
 * - Explicit microphone permission check with immediate track release (prevents "mic in use").
 * - Graceful error recovery so UI never stays stuck in `listening`.
 */

export type VoiceStatus =
  | "idle"
  | "requesting_permission"
  | "listening"
  | "processing"
  | "error";

export type VoiceLanguage = "en-IN" | "en-US" | "hi-IN";

export const VOICE_LANGUAGES: ReadonlyArray<{ code: VoiceLanguage; label: string; short: string }> = [
  { code: "en-IN", label: "Indian English", short: "EN-IN" },
  { code: "en-US", label: "English (US)", short: "EN-US" },
  { code: "hi-IN", label: "Hindi / Hinglish", short: "HI-IN" },
];

export interface VoiceSnapshot {
  status: VoiceStatus;
  isSupported: boolean;
  finalTranscript: string;
  interimTranscript: string;
  /** Combined display transcript (`finalTranscript` + live `interimTranscript`). */
  transcript: string;
  error: string | null;
  errorCode: string | null;
  language: VoiceLanguage;
  sessionId: number;
}

export interface SpeechAlternativeLike {
  transcript: string;
  confidence?: number;
}

export interface SpeechResultLike {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: SpeechAlternativeLike;
}

export interface SpeechResultEventLike {
  readonly resultIndex: number;
  readonly results: ArrayLike<SpeechResultLike>;
}

export interface SpeechErrorEventLike {
  readonly error: string;
  readonly message?: string;
}

export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechResultEventLike) => void) | null;
  onerror: ((event: SpeechErrorEventLike) => void) | null;
  onend: (() => void) | null;
  onspeechend?: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

export type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

export interface VoiceControllerOptions {
  language?: VoiceLanguage;
  continuous?: boolean;
  /**
   * When true (default), transitions to `processing` after finalizing so caller can auto-submit.
   * When false (dictation mode), returns cleanly to `idle` and hands the complete transcript
   * to `onFinalTranscript` for manual review/editing before pressing Enter/Send.
   */
  autoSubmit?: boolean;
  /** Custom factory for testing or polyfills. */
  createRecognition?: () => SpeechRecognitionLike | null;
  /** Custom permission requester for testing. */
  requestPermission?: () => Promise<void>;
  /** Called on every state change. */
  onStateChange?: (snapshot: VoiceSnapshot) => void;
  /** Called EXACTLY ONCE per voice session when a non-empty finalized transcript is ready. */
  onFinalTranscript?: (transcript: string, sessionId: number) => void;
}

function defaultGetRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

function defaultCreateRecognition(): SpeechRecognitionLike | null {
  const Ctor = defaultGetRecognitionCtor();
  if (!Ctor) return null;
  return new Ctor();
}

async function defaultRequestPermission(): Promise<void> {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
    // Gracefully defer to SpeechRecognition's native permission prompt.
    return;
  }
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  // Release probe tracks immediately so Web Speech API can claim the mic cleanly.
  for (const track of stream.getTracks()) {
    track.stop();
  }
}

export function normalizeTranscriptText(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function mapPermissionError(err: unknown): { code: string; message: string } {
  const name = err && typeof err === "object" && "name" in err ? String((err as { name?: unknown }).name) : "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError" || name === "SecurityError") {
    return {
      code: "not-allowed",
      message: "Microphone permission was denied. Allow microphone access in your browser settings and try again.",
    };
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return {
      code: "audio-capture",
      message: "No microphone was found on this device. Connect a microphone and try again.",
    };
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return {
      code: "mic-in-use",
      message: "Your microphone is already in use by another app or tab. Close it and retry.",
    };
  }
  return {
    code: "permission-error",
    message: "Could not access the microphone. Please check permissions and retry.",
  };
}

export function mapRecognitionError(code: string): string {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "Microphone permission was denied. Allow microphone access in your browser settings and try again.";
    case "audio-capture":
      return "No microphone was detected or it is already in use. Please check your mic and retry.";
    case "no-speech":
      return "Didn't hear anything. Tap the microphone and speak your order.";
    case "network":
      return "Speech recognition needs a network connection. Check your connection and retry.";
    case "language-not-supported":
      return "The selected voice language is not supported by this browser. Try Indian English (en-IN).";
    default:
      return "Voice recognition stopped unexpectedly. Please try again.";
  }
}

function detachHandlers(rec: SpeechRecognitionLike): void {
  rec.onstart = null;
  rec.onresult = null;
  rec.onerror = null;
  rec.onend = null;
  if ("onspeechend" in rec) rec.onspeechend = null;
}

/**
 * Checks whether the current browser exposes the Web Speech Recognition API.
 */
export function isSpeechRecognitionSupported(): boolean {
  return defaultGetRecognitionCtor() !== null;
}

export class VoiceSessionController {
  private readonly createRecognitionFn: () => SpeechRecognitionLike | null;
  private readonly requestPermissionFn: () => Promise<void>;
  private onStateChange?: (snapshot: VoiceSnapshot) => void;
  private onFinalTranscript?: (transcript: string, sessionId: number) => void;

  private language: VoiceLanguage;
  private readonly continuous: boolean;
  private readonly autoSubmit: boolean;
  private readonly supported: boolean;

  private status: VoiceStatus = "idle";
  private error: string | null = null;
  private errorCode: string | null = null;

  private recognition: SpeechRecognitionLike | null = null;
  private activeSessionId = 0;
  private destroyed = false;

  // Per-session mutable buffers (cleared cleanly at the start of every new session)
  private finalSegments = new Map<number, string>();
  private processedFinalIndices = new Set<number>();
  private finalTranscript = "";
  private interimTranscript = "";
  private submitted = false;
  private cancelled = false;
  private fatalError = false;
  private stopRequested = false;

  constructor(options: VoiceControllerOptions = {}) {
    this.language = options.language ?? "en-IN";
    this.continuous = options.continuous ?? true;
    this.autoSubmit = options.autoSubmit ?? true;
    this.createRecognitionFn = options.createRecognition ?? defaultCreateRecognition;
    this.requestPermissionFn = options.requestPermission ?? defaultRequestPermission;
    this.onStateChange = options.onStateChange;
    this.onFinalTranscript = options.onFinalTranscript;
    this.supported = options.createRecognition ? true : isSpeechRecognitionSupported();
  }

  public setCallbacks(callbacks: {
    onStateChange?: (snapshot: VoiceSnapshot) => void;
    onFinalTranscript?: (transcript: string, sessionId: number) => void;
  }): void {
    this.onStateChange = callbacks.onStateChange;
    this.onFinalTranscript = callbacks.onFinalTranscript;
  }

  public setLanguage(language: VoiceLanguage): void {
    this.language = language;
    this.emit();
  }

  public getSnapshot(): VoiceSnapshot {
    const combined = normalizeTranscriptText(
      [this.finalTranscript, this.interimTranscript].filter(Boolean).join(" ")
    );
    return {
      status: this.status,
      isSupported: this.supported,
      finalTranscript: this.finalTranscript,
      interimTranscript: this.interimTranscript,
      transcript: combined,
      error: this.error,
      errorCode: this.errorCode,
      language: this.language,
      sessionId: this.activeSessionId,
    };
  }

  /**
   * Starts a brand-new voice recognition session.
   * Guarded against overlapping sessions and rapid double-clicks.
   */
  public async start(): Promise<void> {
    if (this.destroyed) return;

    // Prevent opening multiple simultaneous sessions on rapid clicks.
    if (
      this.status === "requesting_permission" ||
      this.status === "listening" ||
      this.status === "processing"
    ) {
      return;
    }

    if (!this.supported) {
      this.status = "error";
      this.errorCode = "unsupported";
      this.error = "Voice ordering is not supported in this browser. Please use Chrome, Edge, or Safari.";
      this.emit();
      return;
    }

    // Reserve a unique session ID before any async work.
    const sessionId = ++this.activeSessionId;
    this.resetBuffers();
    this.error = null;
    this.errorCode = null;
    this.status = "requesting_permission";
    this.emit();

    // Step 1: Request microphone permission explicitly.
    try {
      await this.requestPermissionFn();
    } catch (err) {
      if (this.destroyed || this.activeSessionId !== sessionId || this.cancelled) return;
      const mapped = mapPermissionError(err);
      this.status = "error";
      this.errorCode = mapped.code;
      this.error = mapped.message;
      this.emit();
      return;
    }

    // User cancelled or another session started while waiting for permission.
    if (this.destroyed || this.activeSessionId !== sessionId || this.cancelled) return;

    // Step 2: Construct exactly one SpeechRecognition instance for this session.
    const rec = this.createRecognitionFn();
    if (!rec) {
      this.status = "error";
      this.errorCode = "unsupported";
      this.error = "Voice ordering is not supported in this browser. Please use Chrome, Edge, or Safari.";
      this.emit();
      return;
    }

    this.teardownRecognition();
    this.recognition = rec;

    rec.lang = this.language;
    rec.continuous = this.continuous;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onstart = () => {
      if (this.destroyed || this.activeSessionId !== sessionId || this.cancelled) return;
      this.status = "listening";
      this.emit();
    };

    rec.onresult = (event: SpeechResultEventLike) => {
      if (this.destroyed || this.activeSessionId !== sessionId || this.cancelled || this.submitted) {
        return;
      }

      const startIdx = Number.isInteger(event.resultIndex) && event.resultIndex >= 0 ? event.resultIndex : 0;
      const nextInterimParts: string[] = [];

      // First process only newly updated entries from `resultIndex` onwards.
      for (let i = startIdx; i < event.results.length; i++) {
        const result = event.results[i];
        const raw = result?.[0]?.transcript ?? "";
        const text = normalizeTranscriptText(raw);
        if (!text) continue;

        if (result.isFinal) {
          // Strict per-index deduplication prevents buggy browsers from re-emitting the same final segment.
          if (!this.processedFinalIndices.has(i)) {
            this.processedFinalIndices.add(i);
            this.finalSegments.set(i, text);
          }
        } else {
          nextInterimParts.push(text);
        }
      }

      // Rebuild finalized transcript deterministically in index order,
      // guarding against exact consecutive duplicate clauses emitted by some mobile Web Speech engines.
      const orderedKeys = Array.from(this.finalSegments.keys()).sort((a, b) => a - b);
      const mergedFinals: string[] = [];
      for (const k of orderedKeys) {
        const seg = this.finalSegments.get(k);
        if (!seg) continue;
        const prev = mergedFinals[mergedFinals.length - 1];
        if (prev && prev.toLowerCase() === seg.toLowerCase()) {
          // Skip exact repeated clause within the same single utterance.
          continue;
        }
        mergedFinals.push(seg);
      }

      this.finalTranscript = normalizeTranscriptText(mergedFinals.join(" "));
      this.interimTranscript = normalizeTranscriptText(nextInterimParts.join(" "));
      this.emit();
    };

    rec.onerror = (event: SpeechErrorEventLike) => {
      if (this.destroyed || this.activeSessionId !== sessionId) return;
      const code = event?.error || "unknown";

      // User-triggered abort is not an error state.
      if (code === "aborted" && this.cancelled) {
        this.teardownRecognition();
        this.resetBuffers();
        this.status = "idle";
        this.emit();
        return;
      }

      this.fatalError = true;
      this.errorCode = code;
      this.error = mapRecognitionError(code);
      this.status = "error";
      this.interimTranscript = "";
      this.teardownRecognition();
      this.emit();
    };

    rec.onend = () => {
      if (this.destroyed || this.activeSessionId !== sessionId) return;
      this.teardownRecognition();

      if (this.cancelled || this.fatalError) {
        // Never submit on cancel or fatal error.
        if (this.cancelled && !this.fatalError) {
          this.resetBuffers();
          this.status = "idle";
          this.emit();
        }
        return;
      }

      // Single controlled submission point for this entire session.
      this.finalizeSessionOnce(sessionId);
    };

    // Step 3: Start recognition. Stay in `requesting_permission` until `onstart` fires.
    try {
      rec.start();
    } catch (err) {
      if (this.destroyed || this.activeSessionId !== sessionId) return;
      this.fatalError = true;
      this.teardownRecognition();
      const message = err instanceof Error ? err.message : "";
      if (/already started/i.test(message)) {
        // Defensive recovery — should never happen due to singleton guard.
        this.status = "listening";
      } else {
        this.status = "error";
        this.errorCode = "start-failed";
        this.error = "Could not start speech recognition. Please try again.";
      }
      this.emit();
    }
  }

  /**
   * Stops listening gracefully and lets `onend` finalize/submit the captured transcript ONCE.
   * If the recognition instance is somehow already missing, finalizes immediately once.
   */
  public stop(): void {
    if (this.destroyed || this.stopRequested || this.cancelled || this.submitted) return;

    if (this.status === "requesting_permission") {
      // Permission prompt hasn't finished yet — cancel cleanly.
      this.cancel();
      return;
    }

    if (this.status !== "listening") return;

    this.stopRequested = true;
    const rec = this.recognition;
    if (rec) {
      try {
        rec.stop();
      } catch {
        // If browser throws on stop(), detach and finalize once safely.
        this.teardownRecognition();
        this.finalizeSessionOnce(this.activeSessionId);
      }
    } else {
      this.finalizeSessionOnce(this.activeSessionId);
    }
  }

  /**
   * Immediately aborts listening and discards the transcript without submitting.
   */
  public cancel(): void {
    if (this.destroyed) return;
    this.cancelled = true;
    const rec = this.recognition;
    this.teardownRecognition();
    if (rec) {
      try {
        rec.abort();
      } catch {
        // ignore abort errors
      }
    }
    this.resetBuffers();
    this.error = null;
    this.errorCode = null;
    this.status = "idle";
    this.emit();
  }

  /**
   * Called by the host UI once async AI processing of the finalized transcript finishes.
   */
  public markIdle(): void {
    if (this.destroyed) return;
    if (this.status === "processing") {
      this.resetBuffers();
      this.status = "idle";
      this.emit();
    }
  }

  public clearError(): void {
    if (this.destroyed) return;
    if (this.status === "error") {
      this.resetBuffers();
      this.error = null;
      this.errorCode = null;
      this.status = "idle";
      this.emit();
    }
  }

  public destroy(): void {
    this.destroyed = true;
    this.cancelled = true;
    const rec = this.recognition;
    this.teardownRecognition();
    if (rec) {
      try {
        rec.abort();
      } catch {
        // ignore
      }
    }
    this.onStateChange = undefined;
    this.onFinalTranscript = undefined;
  }

  private finalizeSessionOnce(sessionId: number): void {
    if (this.submitted || this.cancelled || this.fatalError || this.activeSessionId !== sessionId) {
      return;
    }

    // Build final text. If recognition ended while the user's last phrase was still interim,
    // promote that interim text ONLY if it is not already present at the end of finalTranscript.
    let finalText = this.finalTranscript;
    const trailingInterim = this.interimTranscript;

    if (trailingInterim) {
      if (!finalText) {
        finalText = trailingInterim;
      } else if (!finalText.toLowerCase().endsWith(trailingInterim.toLowerCase())) {
        finalText = normalizeTranscriptText(`${finalText} ${trailingInterim}`);
      }
    }

    finalText = normalizeTranscriptText(finalText);
    this.interimTranscript = "";

    if (!finalText) {
      // Recognition ended cleanly with no words spoken.
      this.resetBuffers();
      this.status = "idle";
      this.emit();
      return;
    }

    // Lock submission for this session before invoking callback to prevent re-entrancy duplicates.
    this.submitted = true;
    if (this.autoSubmit) {
      this.finalTranscript = finalText;
      this.status = "processing";
      this.emit();
      this.onFinalTranscript?.(finalText, sessionId);
    } else {
      // Manual-send dictation mode: hand finalized text once and return cleanly to idle
      // so the user can review/edit inside the input box and press Enter/Send explicitly.
      this.resetBuffers();
      this.submitted = true;
      this.status = "idle";
      this.emit();
      this.onFinalTranscript?.(finalText, sessionId);
    }
  }

  private resetBuffers(): void {
    this.finalSegments.clear();
    this.processedFinalIndices.clear();
    this.finalTranscript = "";
    this.interimTranscript = "";
    this.submitted = false;
    this.cancelled = false;
    this.fatalError = false;
    this.stopRequested = false;
  }

  private teardownRecognition(): void {
    if (this.recognition) {
      detachHandlers(this.recognition);
      this.recognition = null;
    }
  }

  private emit(): void {
    this.onStateChange?.(this.getSnapshot());
  }
}
