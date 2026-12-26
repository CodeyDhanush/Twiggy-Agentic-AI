export type IndianLanguageCode =
  | "en-IN"
  | "hi-IN"
  | "ta-IN"
  | "te-IN"
  | "ml-IN"
  | "kn-IN"
  | "bn-IN"
  | "mr-IN"
  | "gu-IN";

export interface LanguageMeta {
  code: IndianLanguageCode;
  nativeName: string;
  englishName: string;
  short: string;
  speechLocale: IndianLanguageCode;
}

/**
 * Strictly Indian languages supported across Twiggy Genie UI, Gemini replies,
 * voice input (SpeechRecognition), and voice replies (SpeechSynthesis).
 */
export const INDIAN_LANGUAGES: ReadonlyArray<LanguageMeta> = [
  { code: "en-IN", nativeName: "English", englishName: "English (India)", short: "EN", speechLocale: "en-IN" },
  { code: "hi-IN", nativeName: "हिन्दी", englishName: "Hindi", short: "हिं", speechLocale: "hi-IN" },
  { code: "ta-IN", nativeName: "தமிழ்", englishName: "Tamil", short: "தமி", speechLocale: "ta-IN" },
  { code: "te-IN", nativeName: "తెలుగు", englishName: "Telugu", short: "తెలు", speechLocale: "te-IN" },
  { code: "ml-IN", nativeName: "മലയാളം", englishName: "Malayalam", short: "മല", speechLocale: "ml-IN" },
  { code: "kn-IN", nativeName: "ಕನ್ನಡ", englishName: "Kannada", short: "ಕನ್ನ", speechLocale: "kn-IN" },
  { code: "bn-IN", nativeName: "বাংলা", englishName: "Bengali", short: "বাং", speechLocale: "bn-IN" },
  { code: "mr-IN", nativeName: "मराठी", englishName: "Marathi", short: "मरा", speechLocale: "mr-IN" },
  { code: "gu-IN", nativeName: "ગુજરાતી", englishName: "Gujarati", short: "ગુજ", speechLocale: "gu-IN" },
];

export const DEFAULT_LANGUAGE: IndianLanguageCode = "en-IN";

export function getLanguageMeta(code?: string): LanguageMeta {
  return (
    INDIAN_LANGUAGES.find((l) => l.code === code) ??
    INDIAN_LANGUAGES[0]
  );
}

export function isIndianLanguageCode(value: unknown): value is IndianLanguageCode {
  return typeof value === "string" && INDIAN_LANGUAGES.some((l) => l.code === value);
}
