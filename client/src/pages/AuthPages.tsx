import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { GoogleSignInButton } from "../components/GoogleSignInButton";
import { LanguageSelector } from "../components/LanguageSelector";
import { TurnstileWidget } from "../components/TurnstileWidget";
import { BrandLogo } from "../components/ui/BrandLogo";
import { Button, FoodImage, Input, Select } from "../components/ui/Primitives";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { api } from "../lib/api";
import { FOOD_PHOTOS } from "../lib/foodMedia";

const CITIES = ["Bengaluru", "Mumbai", "Delhi", "Hyderabad", "Chennai", "Pune"];

const DIET_OPTIONS = [
  { id: "veg", label: "Vegetarian", desc: "No meat or eggs" },
  { id: "jain", label: "Jain", desc: "Strictly Jain-friendly" },
  { id: "eggetarian", label: "Eggetarian", desc: "Veg plus eggs" },
  { id: "nonveg", label: "Non-veg", desc: "All dishes allowed" },
];

const ALLERGENS = [
  { id: "peanut", label: "Peanuts" },
  { id: "tree_nut", label: "Tree nuts" },
  { id: "dairy", label: "Dairy" },
  { id: "gluten", label: "Gluten" },
  { id: "soy", label: "Soy" },
  { id: "egg", label: "Egg" },
  { id: "shellfish", label: "Shellfish" },
];

interface AuthConfig {
  googleEnabled: boolean;
  googleClientId: string | null;
  captchaEnabled: boolean;
  turnstileSiteKey: string | null;
}

function useAuthConfig(): AuthConfig {
  const [cfg, setCfg] = useState<AuthConfig>({
    googleEnabled: false,
    googleClientId: null,
    captchaEnabled: false,
    turnstileSiteKey: null,
  });

  useEffect(() => {
    void api.authConfig().then(setCfg).catch(() => {});
  }, []);

  return cfg;
}

const AuthVisualPanel: React.FC<{ headline: string; description: string }> = ({
  headline,
  description,
}) => (
  <div className="hidden lg:flex flex-col justify-between texture-cocoa text-cream p-10 xl:p-12 relative overflow-hidden border-r-4 border-gold/50">
    <div className="absolute inset-0 opacity-20">
      <FoodImage src={FOOD_PHOTOS.thali} alt="Indian food spread" className="h-full w-full" />
    </div>
    <div className="absolute inset-0 bg-gradient-to-t from-espresso via-cocoa/85 to-cocoa/75" />

    <div className="relative z-10">
      <Link to="/">
        <BrandLogo tone="light" showTagline />
      </Link>
    </div>

    <div className="relative z-10 space-y-6 my-10">
      <div className="grid grid-cols-3 gap-2.5">
        <FoodImage
          src={FOOD_PHOTOS.biryani}
          alt="Biryani"
          eager
          className="aspect-[4/3] rounded-xl border-2 border-gold/45 shadow-elevated"
        />
        <FoodImage
          src={FOOD_PHOTOS.dosa}
          alt="Masala Dosa"
          eager
          className="aspect-[4/3] rounded-xl border-2 border-caramel shadow-elevated"
        />
        <FoodImage
          src={FOOD_PHOTOS.streetFood}
          alt="Pav Bhaji"
          eager
          className="aspect-[4/3] rounded-xl border-2 border-olive shadow-elevated"
        />
      </div>

      <h2 className="font-display text-3xl xl:text-4xl font-bold leading-tight tracking-tight max-w-md text-cream">
        {headline}
      </h2>
      <p className="text-sm text-sand/90 leading-relaxed max-w-md">{description}</p>

      <ul className="space-y-3 pt-1">
        {[
          "Allergen and dietary checks enforced on every order",
          "Conversational ordering powered by Gemini & MCP",
          "Transparent pricing with single-use order confirmation",
        ].map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-xs text-cream/90">
            <CheckCircle2 className="h-4 w-4 text-gold shrink-0 mt-0.5" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>

    <div className="relative z-10 flex items-center gap-2 text-[11px] text-sand/85">
      <ShieldCheck className="h-4 w-4 text-gold" />
      Secured with JWT, Cloudflare Turnstile &amp; Google OAuth 2.0
    </div>
  </div>
);

export const LoginPage: React.FC = () => {
  const { login, loginWithGoogle, loginAsEval } = useAuth();
  const { t } = useLanguage();
  const authConfig = useAuthConfig();
  const navigate = useNavigate();
  const [email, setEmail] = useState("demo@twiggy.ai");
  const [password, setPassword] = useState("TwiggyDemo@123");
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaReset, setCaptchaReset] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onCaptchaToken = useCallback((token: string | null) => setCaptchaToken(token), []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (authConfig.captchaEnabled && !captchaToken) {
      setError("Please complete the CAPTCHA verification first.");
      return;
    }
    setBusy(true);
    try {
      await login(email, password, captchaToken ?? undefined);
      navigate("/app");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
      if (authConfig.captchaEnabled) setCaptchaReset((n) => n + 1);
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleCredential = async (credential: string) => {
    setError(null);
    if (authConfig.captchaEnabled && !captchaToken) {
      setError("Please complete the CAPTCHA verification before signing in with Google.");
      return;
    }
    setBusy(true);
    try {
      await loginWithGoogle({ credential, captchaToken: captchaToken ?? undefined });
      navigate("/app");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google Sign-In failed.");
      if (authConfig.captchaEnabled) setCaptchaReset((n) => n + 1);
    } finally {
      setBusy(false);
    }
  };

  const quickEval = async (diet: string, allergens: string[], city: string) => {
    setError(null);
    setBusy(true);
    try {
      await loginAsEval({ diet, allergens, city, budget: 500 });
      navigate("/app");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create demo session.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 texture-sand">
      <AuthVisualPanel
        headline="Welcome back to your personal food concierge."
        description="Sign in to access your saved preferences, live cart, order history, and conversations with Genie."
      />

      <div className="flex items-center justify-center p-4 sm:p-10 overflow-x-hidden">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-md rounded-2xl border border-caramel/40 bg-cream p-5 sm:p-9 shadow-elevated overflow-hidden"
        >
          <div className="flex items-center justify-between gap-2 mb-5">
            <div className="lg:hidden">
              <Link to="/">
                <BrandLogo showTagline />
              </Link>
            </div>
            <div className="ml-auto">
              <LanguageSelector compact />
            </div>
          </div>

          <h1 className="font-display text-3xl font-bold text-cocoa">{t("authSignInTitle")}</h1>
          <p className="text-sm text-espresso-600 mt-1">
            {t("authSignInSub")}
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-[#8E2A1E]/40 bg-[#F4DFD8] px-3.5 py-2.5 text-xs font-semibold text-[#7D241C]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Input
              id="login-email"
              label="Email address"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              id="login-password"
              label="Password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {authConfig.captchaEnabled && authConfig.turnstileSiteKey && (
              <div className="pt-1">
                <TurnstileWidget
                  siteKey={authConfig.turnstileSiteKey}
                  onToken={onCaptchaToken}
                  resetSignal={captchaReset}
                />
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={busy}
              disabled={authConfig.captchaEnabled && !captchaToken}
              className="w-full"
            >
              Sign in
            </Button>
          </form>

          {authConfig.googleEnabled && authConfig.googleClientId && (
            <div className="mt-5 space-y-3">
              <div className="flex items-center gap-3 text-[11px] font-semibold text-caramel">
                <span className="h-px flex-1 bg-caramel/30" />
                OR
                <span className="h-px flex-1 bg-caramel/30" />
              </div>
              <GoogleSignInButton
                clientId={authConfig.googleClientId}
                onCredential={(cred) => void handleGoogleCredential(cred)}
                text="signin_with"
              />
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-caramel/25">
            <p className="text-[11px] font-bold uppercase tracking-wider text-caramel mb-2.5">
              {t("authQuickEval")}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <Button
                type="button"
                variant="olive"
                size="sm"
                disabled={busy}
                onClick={() => void quickEval("veg", ["peanut"], "Bengaluru")}
              >
                Veg · Bengaluru
              </Button>
              <Button
                type="button"
                variant="caramel"
                size="sm"
                disabled={busy}
                onClick={() => void quickEval("jain", ["gluten"], "Delhi")}
              >
                Jain · Delhi
              </Button>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-espresso-600">
            {t("authNewUser")}{" "}
            <Link to="/register" className="font-bold text-cocoa hover:text-terracotta underline">
              {t("authCreateTitle")}
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const { register, loginWithGoogle } = useAuth();
  const { t } = useLanguage();
  const authConfig = useAuthConfig();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("Bengaluru");
  const [address, setAddress] = useState("");
  const [diet, setDiet] = useState("veg");
  const [allergens, setAllergens] = useState<string[]>([]);
  const [budget, setBudget] = useState(500);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaReset, setCaptchaReset] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onCaptchaToken = useCallback((token: string | null) => setCaptchaToken(token), []);

  const toggleAllergen = (a: string) => {
    setAllergens((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (authConfig.captchaEnabled && !captchaToken) {
      setError("Please complete the CAPTCHA verification first.");
      return;
    }
    setBusy(true);
    try {
      await register({
        name,
        email,
        password,
        city,
        address: address || undefined,
        diet,
        allergens,
        defaultBudget: Number(budget) || 500,
        captchaToken: captchaToken ?? undefined,
      });
      navigate("/app");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
      if (authConfig.captchaEnabled) setCaptchaReset((n) => n + 1);
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleCredential = async (credential: string) => {
    setError(null);
    if (authConfig.captchaEnabled && !captchaToken) {
      setError("Please complete the CAPTCHA verification before signing up with Google.");
      return;
    }
    setBusy(true);
    try {
      await loginWithGoogle({
        credential,
        city,
        diet,
        allergens,
        defaultBudget: Number(budget) || 500,
        captchaToken: captchaToken ?? undefined,
      });
      navigate("/app");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google Sign-Up failed.");
      if (authConfig.captchaEnabled) setCaptchaReset((n) => n + 1);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-[0.88fr_1.12fr] texture-sand">
      <AuthVisualPanel
        headline="Tell Genie what you eat once. Enjoy safer ordering every time."
        description="Your dietary preference, allergen exclusions, city, and budget are enforced automatically across every search and checkout."
      />

      <div className="flex items-center justify-center p-4 sm:p-10 overflow-x-hidden">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-xl rounded-2xl border border-caramel/40 bg-cream p-5 sm:p-9 shadow-elevated overflow-hidden"
        >
          <div className="flex items-center justify-between gap-2 mb-5">
            <div className="lg:hidden">
              <Link to="/">
                <BrandLogo showTagline />
              </Link>
            </div>
            <div className="ml-auto">
              <LanguageSelector compact />
            </div>
          </div>

          <h1 className="font-display text-3xl font-bold text-cocoa">{t("authCreateTitle")}</h1>
          <p className="text-sm text-espresso-600 mt-1">
            {t("authCreateSub")}
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-[#8E2A1E]/40 bg-[#F4DFD8] px-3.5 py-2.5 text-xs font-semibold text-[#7D241C]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid sm:grid-cols-2 gap-3.5">
              <Input
                id="reg-name"
                label="Full name"
                required
                placeholder="Aarav Mehta"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Select
                id="reg-city"
                label="City"
                value={city}
                onChange={setCity}
                options={CITIES.map((c) => ({ value: c, label: c }))}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <Input
                id="reg-email"
                label="Email address"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input
                id="reg-password"
                label="Password"
                type="password"
                minLength={6}
                required
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="grid sm:grid-cols-[1.5fr_1fr] gap-3.5">
              <Input
                id="reg-address"
                label="Delivery address"
                placeholder="42 Indiranagar 100ft Rd"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
              <Input
                id="reg-budget"
                label="Default budget (₹)"
                type="number"
                min={50}
                max={50000}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-cocoa">Dietary preference</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {DIET_OPTIONS.map((opt) => {
                  const selected = diet === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDiet(opt.id)}
                      className={`rounded-xl border p-3 text-left transition ${
                        selected
                          ? "border-cocoa bg-cocoa text-cream shadow-surface"
                          : "border-border bg-sand-light text-espresso hover:border-caramel"
                      }`}
                    >
                      <p className="text-xs font-bold">{opt.label}</p>
                      <p
                        className={`text-[10px] mt-0.5 ${
                          selected ? "text-sand/85" : "text-espresso-600"
                        }`}
                      >
                        {opt.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-cocoa">
                Allergens to strictly exclude
              </label>
              <div className="flex flex-wrap gap-1.5">
                {ALLERGENS.map((a) => {
                  const selected = allergens.includes(a.id);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => toggleAllergen(a.id)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        selected
                          ? "border-[#8E2A1E] bg-[#8E2A1E] text-cream"
                          : "border-border bg-sand-light text-espresso hover:border-caramel"
                      }`}
                    >
                      {a.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {authConfig.captchaEnabled && authConfig.turnstileSiteKey && (
              <div className="pt-1">
                <TurnstileWidget
                  siteKey={authConfig.turnstileSiteKey}
                  onToken={onCaptchaToken}
                  resetSignal={captchaReset}
                />
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={busy}
              disabled={authConfig.captchaEnabled && !captchaToken}
              className="w-full"
            >
              Create account
            </Button>
          </form>

          {authConfig.googleEnabled && authConfig.googleClientId && (
            <div className="mt-5 space-y-3">
              <div className="flex items-center gap-3 text-[11px] font-semibold text-caramel">
                <span className="h-px flex-1 bg-caramel/30" />
                OR
                <span className="h-px flex-1 bg-caramel/30" />
              </div>
              <GoogleSignInButton
                clientId={authConfig.googleClientId}
                onCredential={(cred) => void handleGoogleCredential(cred)}
                text="signup_with"
              />
            </div>
          )}

          <p className="mt-5 text-center text-xs text-espresso-600">
            {t("authHaveAccount")}{" "}
            <Link to="/login" className="font-bold text-cocoa hover:text-terracotta underline">
              {t("navSignIn")}
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};
