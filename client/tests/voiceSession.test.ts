import { describe, expect, it, vi } from "vitest";
import {
  VoiceSessionController,
  type SpeechErrorEventLike,
  type SpeechRecognitionLike,
  type SpeechResultEventLike,
  type SpeechResultLike,
  type VoiceStatus,
} from "../src/lib/voiceSession";

class FakeRecognition implements SpeechRecognitionLike {
  lang = "";
  continuous = false;
  interimResults = false;
  maxAlternatives = 1;
  onstart: (() => void) | null = null;
  onresult: ((event: SpeechResultEventLike) => void) | null = null;
  onerror: ((event: SpeechErrorEventLike) => void) | null = null;
  onend: (() => void) | null = null;

  startCalls = 0;
  stopCalls = 0;
  abortCalls = 0;

  start(): void {
    this.startCalls++;
  }
  stop(): void {
    this.stopCalls++;
  }
  abort(): void {
    this.abortCalls++;
  }

  emitStart(): void {
    this.onstart?.();
  }
  emitResults(resultIndex: number, items: Array<{ text: string; isFinal: boolean }>): void {
    const results: SpeechResultLike[] = items.map((item) => {
      const r: SpeechResultLike = {
        isFinal: item.isFinal,
        length: 1,
        0: { transcript: item.text, confidence: 0.95 },
      };
      return r;
    });
    this.onresult?.({ resultIndex, results });
  }
  emitError(error: string): void {
    this.onerror?.({ error });
  }
  emitEnd(): void {
    this.onend?.();
  }
}

function createHarness(opts?: { rejectPermission?: Error }) {
  const instances: FakeRecognition[] = [];
  const statuses: VoiceStatus[] = [];
  const submissions: Array<{ text: string; sessionId: number }> = [];

  const controller = new VoiceSessionController({
    language: "en-IN",
    createRecognition: () => {
      const inst = new FakeRecognition();
      instances.push(inst);
      return inst;
    },
    requestPermission: opts?.rejectPermission
      ? () => Promise.reject(opts.rejectPermission)
      : () => Promise.resolve(),
    onStateChange: (snap) => {
      statuses.push(snap.status);
    },
    onFinalTranscript: (text, sessionId) => {
      submissions.push({ text, sessionId });
    },
  });

  return { controller, instances, statuses, submissions };
}

describe("VoiceSessionController — 10 Required Voice Ordering Scenarios", () => {
  it("TEST 1: Single word 'Biryani' yields one transcript and one submission", async () => {
    const { controller, instances, submissions } = createHarness();
    await controller.start();
    const rec = instances[0];
    rec.emitStart();
    expect(controller.getSnapshot().status).toBe("listening");

    rec.emitResults(0, [{ text: "Biryani", isFinal: true }]);
    // Never submits from onresult directly
    expect(submissions).toHaveLength(0);

    rec.emitEnd();
    expect(submissions).toEqual([{ text: "Biryani", sessionId: 1 }]);
    expect(controller.getSnapshot().status).toBe("processing");

    // Repeated stray onend must NOT duplicate submission
    rec.emitEnd();
    expect(submissions).toHaveLength(1);
  });

  it("TEST 2: 'I want spicy chicken biryani' with re-emitted final events is NOT duplicated", async () => {
    const { controller, instances, submissions } = createHarness();
    await controller.start();
    const rec = instances[0];
    rec.emitStart();

    // Simulate Chrome/Android bug re-emitting the same final segment multiple times
    rec.emitResults(0, [{ text: "I want spicy chicken biryani", isFinal: true }]);
    rec.emitResults(0, [{ text: "I want spicy chicken biryani", isFinal: true }]);
    rec.emitResults(0, [
      { text: "I want spicy chicken biryani", isFinal: true },
      { text: "I want spicy chicken biryani", isFinal: true },
    ]);
    rec.emitEnd();

    expect(submissions).toHaveLength(1);
    expect(submissions[0].text).toBe("I want spicy chicken biryani");
  });

  it("TEST 3: Continuous interim updates stay live and separate without duplicating finalized words", async () => {
    const { controller, instances, submissions } = createHarness();
    await controller.start();
    const rec = instances[0];
    rec.emitStart();

    rec.emitResults(0, [{ text: "Add two", isFinal: false }]);
    expect(controller.getSnapshot().finalTranscript).toBe("");
    expect(controller.getSnapshot().interimTranscript).toBe("Add two");
    expect(controller.getSnapshot().transcript).toBe("Add two");

    rec.emitResults(0, [{ text: "Add two paneer", isFinal: true }]);
    expect(controller.getSnapshot().finalTranscript).toBe("Add two paneer");
    expect(controller.getSnapshot().interimTranscript).toBe("");

    rec.emitResults(1, [
      { text: "Add two paneer", isFinal: true },
      { text: "biryani to cart", isFinal: false },
    ]);
    expect(controller.getSnapshot().finalTranscript).toBe("Add two paneer");
    expect(controller.getSnapshot().interimTranscript).toBe("biryani to cart");
    expect(controller.getSnapshot().transcript).toBe("Add two paneer biryani to cart");

    rec.emitResults(1, [
      { text: "Add two paneer", isFinal: true },
      { text: "biryani to my cart", isFinal: true },
    ]);
    rec.emitEnd();

    expect(submissions).toHaveLength(1);
    expect(submissions[0].text).toBe("Add two paneer biryani to my cart");
  });

  it("TEST 4: Stopping manually stops recognition and processes transcript exactly once", async () => {
    const { controller, instances, submissions } = createHarness();
    await controller.start();
    const rec = instances[0];
    rec.emitStart();
    rec.emitResults(0, [{ text: "Track my latest order", isFinal: false }]);

    controller.stop();
    expect(rec.stopCalls).toBe(1);
    // Double stop is ignored
    controller.stop();
    expect(rec.stopCalls).toBe(1);

    // Ends before interim became isFinal — controller promotes interim once
    rec.emitEnd();
    expect(submissions).toHaveLength(1);
    expect(submissions[0].text).toBe("Track my latest order");
  });

  it("TEST 5: Second recording starts fresh with NO leftover transcript from session 1", async () => {
    const { controller, instances, submissions } = createHarness();

    await controller.start();
    instances[0].emitStart();
    instances[0].emitResults(0, [{ text: "Spicy biryani under 300", isFinal: true }]);
    instances[0].emitEnd();
    controller.markIdle();

    expect(controller.getSnapshot().status).toBe("idle");
    expect(controller.getSnapshot().transcript).toBe("");

    await controller.start();
    expect(instances).toHaveLength(2);
    instances[1].emitStart();
    instances[1].emitResults(0, [{ text: "Show Jain lunch options", isFinal: true }]);
    instances[1].emitEnd();

    expect(submissions).toEqual([
      { text: "Spicy biryani under 300", sessionId: 1 },
      { text: "Show Jain lunch options", sessionId: 2 },
    ]);
  });

  it("TEST 6: Repeated rapid clicks NEVER open multiple simultaneous recognition sessions", async () => {
    const { controller, instances } = createHarness();

    await Promise.all([controller.start(), controller.start(), controller.start()]);
    expect(instances).toHaveLength(1);
    expect(instances[0].startCalls).toBe(1);

    instances[0].emitStart();
    await controller.start();
    expect(instances).toHaveLength(1);
  });

  it("TEST 7: Denied microphone permission transitions cleanly to error with retry capability", async () => {
    const err = Object.assign(new Error("Permission denied"), { name: "NotAllowedError" });
    const { controller, instances, submissions } = createHarness({ rejectPermission: err });

    await controller.start();
    expect(controller.getSnapshot().status).toBe("error");
    expect(controller.getSnapshot().errorCode).toBe("not-allowed");
    expect(controller.getSnapshot().error).toMatch(/permission was denied/i);
    expect(instances).toHaveLength(0);
    expect(submissions).toHaveLength(0);

    // Clear error returns cleanly to idle for retry
    controller.clearError();
    expect(controller.getSnapshot().status).toBe("idle");
  });

  it("TEST 8: Unexpected recognition error/end exits listening without stuck state or duplicate submit", async () => {
    const { controller, instances, submissions } = createHarness();
    await controller.start();
    const rec = instances[0];
    rec.emitStart();
    rec.emitResults(0, [{ text: "Add paneer", isFinal: false }]);

    rec.emitError("network");
    expect(controller.getSnapshot().status).toBe("error");
    expect(controller.getSnapshot().errorCode).toBe("network");

    // Trailing onend after fatal error must NOT submit partial transcript
    rec.emitEnd();
    expect(submissions).toHaveLength(0);
    expect(controller.getSnapshot().status).toBe("error");
  });

  it("TEST 9: Cancel aborts active session and ignores stale callbacks; unmount destroys cleanly", async () => {
    const { controller, instances, submissions } = createHarness();
    await controller.start();
    const rec = instances[0];
    rec.emitStart();
    rec.emitResults(0, [{ text: "Half spoken order", isFinal: false }]);

    controller.cancel();
    expect(rec.abortCalls).toBe(1);
    expect(controller.getSnapshot().status).toBe("idle");
    expect(controller.getSnapshot().transcript).toBe("");

    // Even if a stale callback fires manually later, nothing submits
    rec.emitEnd();
    expect(submissions).toHaveLength(0);

    const onChange = vi.fn();
    controller.setCallbacks({ onStateChange: onChange });
    controller.destroy();
    await controller.start();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("TEST 10: Identical spoken requests in separate sessions each execute once as distinct actions", async () => {
    const { controller, instances, submissions } = createHarness();

    await controller.start();
    instances[0].emitStart();
    instances[0].emitResults(0, [{ text: "Find spicy biryani", isFinal: true }]);
    instances[0].emitEnd();
    controller.markIdle();

    await controller.start();
    instances[1].emitStart();
    instances[1].emitResults(0, [{ text: "Find spicy biryani", isFinal: true }]);
    instances[1].emitEnd();

    expect(submissions).toEqual([
      { text: "Find spicy biryani", sessionId: 1 },
      { text: "Find spicy biryani", sessionId: 2 },
    ]);
  });

  it("TEST 11 (Dictation mode): autoSubmit=false enables continuous capture and returns to idle without auto-sending", async () => {
    const instances: FakeRecognition[] = [];
    const results: string[] = [];

    const controller = new VoiceSessionController({
      language: "en-IN",
      continuous: true,
      autoSubmit: false,
      createRecognition: () => {
        const inst = new FakeRecognition();
        instances.push(inst);
        return inst;
      },
      requestPermission: () => Promise.resolve(),
      onFinalTranscript: (text) => results.push(text),
    });

    await controller.start();
    const rec = instances[0];
    expect(rec.continuous).toBe(true);
    rec.emitStart();

    // User speaks first sentence, pauses, then continues speaking
    rec.emitResults(0, [{ text: "I want spicy biryani", isFinal: true }]);
    rec.emitResults(1, [
      { text: "I want spicy biryani", isFinal: true },
      { text: "and one masala chai", isFinal: true },
    ]);
    // Still listening — nothing finalized/submitted yet
    expect(results).toHaveLength(0);
    expect(controller.getSnapshot().status).toBe("listening");
    expect(controller.getSnapshot().transcript).toBe("I want spicy biryani and one masala chai");

    // User clicks Stop manually
    controller.stop();
    rec.emitEnd();

    // Hands complete transcript ONCE and returns straight to idle (ready for user to edit & press Enter)
    expect(results).toEqual(["I want spicy biryani and one masala chai"]);
    expect(controller.getSnapshot().status).toBe("idle");

    // Duplicate trailing onend does NOT fire again
    rec.emitEnd();
    expect(results).toHaveLength(1);
  });

  it("TEST 12 (Fast path): starts SpeechRecognition synchronously without getUserMedia lag and flushes on Stop watchdog", async () => {
    vi.useFakeTimers();
    try {
      const instances: FakeRecognition[] = [];
      const results: string[] = [];

      const controller = new VoiceSessionController({
        language: "en-IN",
        continuous: true,
        autoSubmit: false,
        createRecognition: () => {
          const inst = new FakeRecognition();
          instances.push(inst);
          return inst;
        },
        onFinalTranscript: (text) => results.push(text),
      });

      // Synchronous — no awaited promise needed before rec.start()!
      void controller.start();
      expect(instances).toHaveLength(1);
      expect(instances[0].startCalls).toBe(1);

      instances[0].emitStart();
      instances[0].emitResults(0, [{ text: "Find two dosa", isFinal: false }]);
      controller.stop();

      // Simulate Chrome delaying onend past 400ms
      vi.advanceTimersByTime(450);
      expect(results).toEqual(["Find two dosa"]);
      expect(controller.getSnapshot().status).toBe("idle");
    } finally {
      vi.useRealTimers();
    }
  });
});
