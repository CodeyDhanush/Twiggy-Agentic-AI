import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { PHOTOS } from "../lib/cuisineVisuals";

const CITIES = ["Bengaluru", "Mumbai", "Delhi", "Hyderabad", "Chennai", "Pune"];
const DIET_OPTIONS = [
  { id: "veg", label: "Vegetarian" },
  { id: "jain", label: "Jain" },
  { id: "eggetarian", label: "Eggetarian" },
  { id: "nonveg", label: "Non-veg" },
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

const PhotoPanel: React.FC<{ caption: string }> = ({ caption }) => (
  <div className="hidden lg:flex flex-col relative overflow-hidden bg-[#262421]">
    <img
      src={PHOTOS.thali}
      alt="Traditional Indian thali meal"
      className="h-full w-full object-cover opacity-85"
    />
    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
    <div className="absolute bottom-0 left-0 right-0 p-10 text-white">
      <Link to="/" className="text-lg font-bold tracking-tight">
        Twiggy <span className="text-[#F5A888]">Genie</span>
      </Link>
      <p className="mt-2 font-serif text-3xl leading-tight max-w-sm">{caption}</p>
    </div>
  </div>
);

export const LoginPage: React.FC = () => {
  const { login, loginAsEval } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("demo@twiggy.ai");
  const [password, setPassword] = useState("TwiggyDemo@123");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await login(email, password);
      navigate("/app");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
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
      setError(err instanceof Error ? err.message : "Could not create demo session.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white">
      <PhotoPanel caption="Good food, checked against what you actually eat." />

      <div className="flex items-center justify-center px-6 py-12 bg-paper lg:bg-white">
        <div className="w-full max-w-sm">
          <Link to="/" className="lg:hidden block text-lg font-bold tracking-tight mb-8">
            Twiggy <span className="text-chili-500">Genie</span>
          </Link>

          <h1 className="font-serif text-4xl text-ink">Sign in</h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Demo account is filled in if you just want to look around.
          </p>

          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-rule bg-white px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-rule bg-white px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-chili-500 py-2.5 text-sm font-semibold text-white hover:bg-chili-600 disabled:opacity-60 transition"
            >
              {busy ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-rule">
            <p className="text-xs text-ink-muted mb-2.5">Or start a fresh test profile:</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => quickEval("veg", ["peanut"], "Bengaluru")}
                className="rounded-lg border border-rule bg-paper px-3 py-2 text-xs font-medium text-ink hover:border-[#c8c0b4] transition"
              >
                Veg, no peanuts (BLR)
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => quickEval("jain", ["gluten"], "Delhi")}
                className="rounded-lg border border-rule bg-paper px-3 py-2 text-xs font-medium text-ink hover:border-[#c8c0b4] transition"
              >
                Jain, no gluten (DEL)
              </button>
            </div>
          </div>

          <p className="mt-6 text-xs text-ink-muted">
            Don&apos;t have an account?{" "}
            <Link to="/register" className="font-semibold text-chili-500 hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("Bengaluru");
  const [address, setAddress] = useState("");
  const [diet, setDiet] = useState("veg");
  const [allergens, setAllergens] = useState<string[]>([]);
  const [budget, setBudget] = useState(500);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const toggleAllergen = (a: string) => {
    setAllergens((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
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
      });
      navigate("/app");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-[0.85fr_1.15fr] bg-white">
      <PhotoPanel caption="Tell us what you avoid once. We remember every time." />

      <div className="flex items-center justify-center px-6 py-10 bg-paper lg:bg-white">
        <div className="w-full max-w-md">
          <Link to="/" className="lg:hidden block text-lg font-bold tracking-tight mb-6">
            Twiggy <span className="text-chili-500">Genie</span>
          </Link>

          <h1 className="font-serif text-4xl text-ink">Create account</h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Your diet and allergen preferences apply to every search and order.
          </p>

          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-ink-muted mb-1">Full name</label>
                <input
                  required
                  placeholder="Rohan Kulkarni"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-rule px-3.5 py-2 text-sm focus:border-ink focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-muted mb-1">City</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-lg border border-rule px-3 py-2 text-sm bg-white focus:border-ink focus:outline-none"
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
                <label className="block text-xs font-medium text-ink-muted mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-rule px-3.5 py-2 text-sm focus:border-ink focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-muted mb-1">Password</label>
                <input
                  type="password"
                  minLength={6}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-rule px-3.5 py-2 text-sm focus:border-ink focus:outline-none"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-[1.5fr_1fr] gap-3">
              <div>
                <label className="block text-xs font-medium text-ink-muted mb-1">
                  Delivery address
                </label>
                <input
                  placeholder="Indiranagar 100ft Rd"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-lg border border-rule px-3.5 py-2 text-sm focus:border-ink focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-muted mb-1">Budget (₹)</label>
                <input
                  type="number"
                  min={50}
                  max={50000}
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="w-full rounded-lg border border-rule px-3.5 py-2 text-sm focus:border-ink focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1.5">Diet</label>
              <div className="grid grid-cols-4 gap-2">
                {DIET_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDiet(opt.id)}
                    className={`rounded-lg border py-2 text-xs font-medium transition ${
                      diet === opt.id
                        ? "border-ink bg-ink text-white"
                        : "border-rule bg-white text-ink hover:bg-paper"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1.5">Allergens</label>
              <div className="flex flex-wrap gap-1.5">
                {ALLERGENS.map((a) => {
                  const selected = allergens.includes(a.id);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => toggleAllergen(a.id)}
                      className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                        selected
                          ? "border-red-300 bg-red-50 text-red-700"
                          : "border-rule bg-white text-ink-muted hover:text-ink"
                      }`}
                    >
                      {a.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-chili-500 py-2.5 text-sm font-semibold text-white hover:bg-chili-600 disabled:opacity-60 transition"
            >
              {busy ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="mt-5 text-xs text-ink-muted">
            Already registered?{" "}
            <Link to="/login" className="font-semibold text-chili-500 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
