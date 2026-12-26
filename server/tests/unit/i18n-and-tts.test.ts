import { describe, expect, it } from "vitest";
import { hasExpectedNativeScript } from "../../src/agent/genie.js";
import { chunkTextForTts } from "../../src/routes/tts.routes.js";

describe("Native Indian script enforcement & TTS chunking", () => {
  it("detects when Gemini drifts back to English for Tamil, Telugu, and Hindi", () => {
    const englishReply = "Here are some light Jain-friendly options nearby in Chennai: Sweet House 6.";
    expect(hasExpectedNativeScript(englishReply, "en-IN")).toBe(true);
    expect(hasExpectedNativeScript(englishReply, "ta-IN")).toBe(false);
    expect(hasExpectedNativeScript(englishReply, "te-IN")).toBe(false);
    expect(hasExpectedNativeScript(englishReply, "hi-IN")).toBe(false);

    const tamilReply =
      "சென்னையில் உங்களுக்கான ஜெயின் உணவுகள் இதோ: Sweet House 6 இல் Millet Khichdi ₹405. கார்ட்டில் சேர்க்கட்டுமா?";
    expect(hasExpectedNativeScript(tamilReply, "ta-IN")).toBe(true);

    const teluguReply = "మీ కోసం జైన్ భోజనం ఎంపికలు ఇక్కడ ఉన్నాయి: ఇడ్లీ సాంబార్ ₹272.";
    expect(hasExpectedNativeScript(teluguReply, "te-IN")).toBe(true);

    const hindiReply = "आपके लिए हल्का जैन लंच यहाँ है: इडली सांबर ₹272। क्या मैं कार्ट में जोड़ दूँ?";
    expect(hasExpectedNativeScript(hindiReply, "hi-IN")).toBe(true);
  });

  it("splits long Indian-language speech into <=175 char chunks cleanly", () => {
    const longTamil =
      "உங்கள் சமீபத்திய ஆர்டரின் தற்போதைய நிலை இதோ. உணவகம்: ஸ்பைஸ் கார்டன். நிலை: தயாராகிறது. ஆர்டர் செய்த உணவு: 2 ஹைதராபாத் பிரியாணி. மொத்த தொகை: 480 ரூபாய். டெலிவரி நேரம்: சுமார் 25 நிமிடங்கள். டெலிவரி முகவரி: 42 இந்திராநகர். டெலிவரிக்கு புறப்பட்டதும் நான் உங்களுக்குத் தெரிவிக்கிறேன்.";
    const chunks = chunkTextForTts(longTamil, 175);
    expect(chunks.length).toBeGreaterThanOrEqual(2);
    for (const c of chunks) {
      expect(c.length).toBeLessThanOrEqual(175);
      expect(c.length).toBeGreaterThan(0);
    }
    expect(chunks.join(" ")).toContain("ஸ்பைஸ் கார்டன்");
  });
});
