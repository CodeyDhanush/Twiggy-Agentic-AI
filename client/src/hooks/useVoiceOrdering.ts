import { useCallback, useEffect, useRef, useState } from "react";
import {
  VoiceSessionController,
  isSpeechRecognitionSupported,
  type VoiceLanguage,
  type VoiceSnapshot,
} from "../lib/voiceSession";

export interface UseVoiceOrderingOptions {
  language?: VoiceLanguage;
  continuous?: boolean;
  autoSubmit?: boolean;
  onFinalTranscript: (transcript: string, sessionId: number) => void;
}

export function useVoiceOrdering({
  language = "en-IN",
  continuous = true,
  autoSubmit = false,
  onFinalTranscript,
}: UseVoiceOrderingOptions) {
  const onFinalRef = useRef(onFinalTranscript);
  onFinalRef.current = onFinalTranscript;

  const langRef = useRef<VoiceLanguage>(language);
  const continuousRef = useRef<boolean>(continuous);
  const autoSubmitRef = useRef<boolean>(autoSubmit);
  const controllerRef = useRef<VoiceSessionController | null>(null);

  const [snapshot, setSnapshot] = useState<VoiceSnapshot>(() => ({
    status: "idle",
    isSupported: isSpeechRecognitionSupported(),
    finalTranscript: "",
    interimTranscript: "",
    transcript: "",
    error: null,
    errorCode: null,
    language,
    sessionId: 0,
  }));

  useEffect(() => {
    // Instantiate inside useEffect so React 18 StrictMode mount→unmount→remount
    // always gets a fresh, non-destroyed controller instance.
    const controller = new VoiceSessionController({
      language: langRef.current,
      continuous: continuousRef.current,
      autoSubmit: autoSubmitRef.current,
      onStateChange: (next) => setSnapshot(next),
      onFinalTranscript: (text, sessionId) => onFinalRef.current(text, sessionId),
    });
    controllerRef.current = controller;
    setSnapshot(controller.getSnapshot());

    return () => {
      controller.destroy();
      if (controllerRef.current === controller) {
        controllerRef.current = null;
      }
    };
  }, []);

  const start = useCallback(() => controllerRef.current?.start(), []);
  const stop = useCallback(() => controllerRef.current?.stop(), []);
  const cancel = useCallback(() => controllerRef.current?.cancel(), []);
  const markIdle = useCallback(() => controllerRef.current?.markIdle(), []);
  const clearError = useCallback(() => controllerRef.current?.clearError(), []);
  const setLanguage = useCallback((next: VoiceLanguage) => {
    langRef.current = next;
    controllerRef.current?.setLanguage(next);
  }, []);

  return {
    ...snapshot,
    start,
    stop,
    cancel,
    markIdle,
    clearError,
    setLanguage,
  };
}
