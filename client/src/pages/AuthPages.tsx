import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import { GoogleSignInButton } from "../components/GoogleSignInButton";
import { TurnstileWidget } from "../components/TurnstileWidget";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";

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
    void api
      .authConfig()
      .then(setCfg)
      .catch(() => {
        // Keep safe defaults if config endpoint temporarily unavailable
      });
  }, []);

  return cfg;
}

const CITIES = ["Bengaluru", "Mumbai", "Delhi", "Hyderabad", "Chennai", "Pune"];

const DIET_OPTIONS = [
  { id: "veg", label: "Veg", emoji: "🟢", desc: "Plant & dairy" },
  { id: "jain", label: "Jain", emoji: "🌿", desc: "Strictly Jain" },
  { id: "eggetarian", label: "Egg", emoji: "🟡", desc: "Veg + eggs" },
  { id: "nonveg", label: "Non-Veg", emoji: "🔴", desc: "All dishes" },
];

const ALLERGENS = [
  { id: "peanut", label: "Peanuts", emoji: "🥜" },
  { id: "tree_nut", label: "Tree nuts", emoji: "🌰" },
  { id: "dairy", label: "Dairy", emoji: "🥛" },
  { id: "gluten", label: "Gluten", emoji: "🌾" },
  { id: "soy", label: "Soy", emoji: "🫘" },
  { id: "egg", label: "Egg", emoji: "🥚" },
  { id: "shellfish", label: "Shellfish", emoji: "🦐" },
];

const SideShowcase: React.FC<{ headline: string; subtext: string }> = ({ headline, subtext }) => (
  <div className="hidden lg:flex flex-col justify-between rounded-[2rem] bg-gradient-to-br from-twiggy-500 via-orange-500 to-amber-500 p-10 text-white shadow-soft relative overflow-hidden">
    <div className="pointer-events-none absolute -bottom-16 -right-16 h-64 w-64 rounded-full bg-white/15 blur-2xl" />
    <Link to="/" className="relative flex items-center gap-2.5 w-fit">
      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">
        <Sparkles className="h-5 w-5 text-white" />
      </div>
      <span className="text-xl font-extrabold tracking-tight">twiggy genie</span>
    </Link>

    <div className="relative my-10 space-y-5">
      <div className="text-5xl">🍛 🥞 🍜</div>
      <h2 className="text-3xl font-extrabold leading-tight">{headline}</h2>
      <p className="text-sm text-orange-50/90 leading-relaxed max-w-sm">{subtext}</p>
      <div className="space-y-2.5 pt-2">
        {[
          "Allergen & diet rules enforced on every order",
          "English, Hinglish & voice ordering support",
          "Live order tracking with transparent billing",
        ].map((line) => (
          <div key={line} className="flex items-center gap-2 text-xs font-semibold text-white">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-100" />
            {line}
          </div>
        ))}
      </div>
    </div>

    <div className="relative flex items-center gap-2 text-[11px] font-semibold text-orange-50/90">
      <ShieldCheck className="h-4 w-4" /> Protected by Model Context Protocol (MCP)
    </div>
  </div>
);

export const LoginPage: React.FC = () => {
  const { login, loginWithGoogle, loginAsEval } = useAuth();
  const authConfig = useAuthConfig();
  const navigate = useNavigate();
  const [email, setEmail] = useState("demo@twiggy.ai");
  const [password, setPassword] = useState("TwiggyDemo@123");
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaReset, setCaptchaReset] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onCaptchaToken = useCallback((token: string | null) => {
    setCaptchaToken(token);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (authConfig.captchaEnabled && !captchaToken) {
      setError("Please complete the CAPTCHA check first.");
      return;
    }
    setBusy(true);
    try {
      await login(email, password, captchaToken ?? undefined);
      navigate("/app");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
      if (authConfig.captchaEnabled) setCaptchaReset((n) => n + 1);
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleCredential = async (credential: string) => {
    setError(null);
    if (authConfig.captchaEnabled && !captchaToken) {
      setError("Please complete the CAPTCHA check before signing in with Google.");
      return;
    }
    setBusy(true);
    try {
      await loginWithGoogle({ credential, captchaToken: captchaToken ?? undefined });
      navigate("/app");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google Sign-In failed");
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
      setError(err instanceof Error ? err.message : "Failed to start instant session");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream-50 flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-4xl grid lg:grid-cols-2 gap-6 items-stretch">
        <SideShowcase
          headline="Welcome back, hungry?"
          subtext="Sign in to pick up where you left off—your diet, allergens, past orders, and live cart are waiting."
        />

        <div className="rounded-[2rem] border border-zinc-200/80 bg-white p-7 sm:p-10 shadow-soft flex flex-col justify-center">
          <Link to="/" className="lg:hidden flex items-center gap-2 mb-6">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-twiggy-500 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="font-extrabold text-charcoal-900">
              twiggy <span className="text-twiggy-500">genie</span>
            </span>
          </Link>

          <h1 className="text-2xl font-extrabold text-charcoal-900">Sign in</h1>
          <p className="text-sm text-zinc-500 mt-1">
            Demo credentials are pre-filled so you can explore right away.
          </p>

          {error && (
            <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">Email address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl border border-zinc-200 bg-cream-50 px-4 py-3 text-sm focus:border-twiggy-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-twiggy-100 transition"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-2xl border border-zinc-200 bg-cream-50 px-4 py-3 text-sm focus:border-twiggy-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-twiggy-100 transition"
              />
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
            <button
              type="submit"
              disabled={busy || (authConfig.captchaEnabled && !captchaToken)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-twiggy-500 to-twiggy-600 py-3.5 text-sm font-bold text-white shadow-glow hover:from-twiggy-600 hover:to-twiggy-700 disabled:opacity-60 transition"
            >
              {busy ? "Signing in..." : "Sign in to Genie"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {authConfig.googleEnabled && authConfig.googleClientId && (
            <div className="mt-4 space-y-3">
              <div className="flex items-center gap-3 text-[11px] font-semibold text-zinc-400">
                <span className="h-px flex-1 bg-zinc-200" />
                OR
                <span className="h-px flex-1 bg-zinc-200" />
              </div>
              <GoogleSignInButton
                clientId={authConfig.googleClientId}
                onCredential={(cred) => void handleGoogleCredential(cred)}
                text="signin_with"
              />
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-zinc-100">
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-2.5">
              Or try a fresh one-click profile
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => quickEval("veg", ["peanut"], "Bengaluru")}
                className="rounded-2xl border border-zinc-200 bg-cream-50 px-3 py-2.5 text-xs font-bold text-charcoal-800 hover:border-twiggy-300 hover:bg-twiggy-50 transition"
              >
                🟢 Veg · Bengaluru
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => quickEval("jain", ["gluten"], "Delhi")}
                className="rounded-2xl border border-zinc-200 bg-cream-50 px-3 py-2.5 text-xs font-bold text-charcoal-800 hover:border-emerald-300 hover:bg-emerald-50 transition"
              >
                🌿 Jain · Delhi
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-zinc-500">
            New to Twiggy Genie?{" "}
            <Link to="/register" className="font-bold text-twiggy-600 hover:underline">
              Create your food profile
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const { register, loginWithGoogle } = useAuth();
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

  const onCaptchaToken = useCallback((token: string | null) => {
    setCaptchaToken(token);
  }, []);

  const toggleAllergen = (a: string) => {
    setAllergens((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (authConfig.captchaEnabled && !captchaToken) {
      setError("Please complete the CAPTCHA check first.");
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
      setError(err instanceof Error ? err.message : "Registration failed");
      if (authConfig.captchaEnabled) setCaptchaReset((n) => n + 1);
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleCredential = async (credential: string) => {
    setError(null);
    if (authConfig.captchaEnabled && !captchaToken) {
      setError("Please complete the CAPTCHA check before signing up with Google.");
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
      setError(err instanceof Error ? err.message : "Google Sign-Up failed");
      if (authConfig.captchaEnabled) setCaptchaReset((n) => n + 1);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream-50 flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-5xl grid lg:grid-cols-[0.85fr_1.15fr] gap-6 items-stretch">
        <SideShowcase
          headline="Personalize your palate in 20 seconds."
          subtext="Tell Genie what you eat and what you avoid—we'll automatically hide unsafe dishes and tailor every recommendation."
        />

        <div className="rounded-[2rem] border border-zinc-200/80 bg-white p-7 sm:p-9 shadow-soft">
          <Link to="/" className="lg:hidden flex items-center gap-2 mb-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-twiggy-500 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="font-extrabold text-charcoal-900">
              twiggy <span className="text-twiggy-500">genie</span>
            </span>
          </Link>

          <h1 className="text-2xl font-extrabold text-charcoal-900">Create your account</h1>
          <p className="text-sm text-zinc-500 mt-1">
            We&apos;ll enforce these preferences automatically on every meal.
          </p>

          {error && (
            <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Full name</label>
                <input
                  required
                  placeholder="Aarav Mehta"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-2xl border border-zinc-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-twiggy-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-twiggy-100"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">City</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-2xl border border-zinc-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-twiggy-500 focus:bg-white focus:outline-none"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-2xl border border-zinc-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-twiggy-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-twiggy-100"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Password</label>
                <input
                  type="password"
                  minLength={6}
                  required
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-2xl border border-zinc-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-twiggy-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-twiggy-100"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-[1.5fr_1fr] gap-3">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Delivery address</label>
                <input
                  placeholder="42 Indiranagar 100ft Rd"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-2xl border border-zinc-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-twiggy-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Budget (₹)</label>
                <input
                  type="number"
                  min={50}
                  max={50000}
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="w-full rounded-2xl border border-zinc-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-twiggy-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-2">Dietary preference</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {DIET_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDiet(opt.id)}
                    className={`rounded-2xl border p-2.5 text-left transition ${
                      diet === opt.id
                        ? "border-twiggy-500 bg-twiggy-50 ring-2 ring-twiggy-100"
                        : "border-zinc-200 bg-cream-50 hover:bg-zinc-50"
                    }`}
                  >
                    <p className="text-sm font-bold text-charcoal-900">
                      {opt.emoji} {opt.label}
                    </p>
                    <p className="text-[10px] text-zinc-500">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-2">
                Allergens to strictly block
              </label>
              <div className="flex flex-wrap gap-2">
                {ALLERGENS.map((a) => {
                  const selected = allergens.includes(a.id);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => toggleAllergen(a.id)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition ${
                        selected
                          ? "border-red-300 bg-red-50 text-red-700 shadow-sm"
                          : "border-zinc-200 bg-cream-50 text-zinc-600 hover:bg-zinc-100"
                      }`}
                    >
                      {a.emoji} {a.label}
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

            <button
              type="submit"
              disabled={busy || (authConfig.captchaEnabled && !captchaToken)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-twiggy-500 to-twiggy-600 py-3.5 text-sm font-bold text-white shadow-glow hover:from-twiggy-600 hover:to-twiggy-700 disabled:opacity-60 transition"
            >
              {busy ? "Creating your profile..." : "Create account & start ordering"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {authConfig.googleEnabled && authConfig.googleClientId && (
            <div className="mt-4 space-y-3">
              <div className="flex items-center gap-3 text-[11px] font-semibold text-zinc-400">
                <span className="h-px flex-1 bg-zinc-200" />
                OR
                <span className="h-px flex-1 bg-zinc-200" />
              </div>
              <GoogleSignInButton
                clientId={authConfig.googleClientId}
                onCredential={(cred) => void handleGoogleCredential(cred)}
                text="signup_with"
              />
            </div>
          )}

          <p className="mt-5 text-center text-xs text-zinc-500">
            Already have an account?{" "}
            <Link to="/login" className="font-bold text-twiggy-600 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
