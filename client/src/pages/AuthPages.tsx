import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const CITIES = ["Bengaluru", "Mumbai", "Delhi", "Hyderabad", "Chennai", "Pune"];
const ALLERGENS = ["peanut", "tree_nut", "dairy", "gluten", "soy", "egg", "shellfish"];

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
      setError(err instanceof Error ? err.message : "Login failed");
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
      setError(err instanceof Error ? err.message : "Failed to create session");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-8 shadow-lg">
        <Link to="/" className="flex items-center gap-2 mb-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-twiggy-600 text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="font-extrabold text-charcoal-900">
            Twiggy <span className="text-twiggy-600">Genie</span>
          </span>
        </Link>
        <h1 className="text-2xl font-extrabold text-charcoal-900">Welcome back</h1>
        <p className="text-sm text-stone-500 mt-1">Sign in to your isolated ordering session.</p>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-twiggy-500 focus:outline-none focus:ring-2 focus:ring-twiggy-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-twiggy-500 focus:outline-none focus:ring-2 focus:ring-twiggy-100"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-twiggy-600 py-2.5 text-sm font-bold text-white hover:bg-twiggy-700 disabled:opacity-60 transition"
          >
            {busy ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-stone-200">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 mb-2">
            Instant Isolated Sandbox Profiles (/api/eval/token)
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => quickEval("veg", ["peanut"], "Bengaluru")}
              className="rounded-xl border border-stone-200 bg-cream-50 px-3 py-2 text-xs font-semibold text-charcoal-800 hover:bg-twiggy-50"
            >
              Veg · No Peanut · BLR
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => quickEval("jain", ["gluten"], "Delhi")}
              className="rounded-xl border border-stone-200 bg-cream-50 px-3 py-2 text-xs font-semibold text-charcoal-800 hover:bg-twiggy-50"
            >
              Jain · No Gluten · DEL
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-stone-500">
          New here?{" "}
          <Link to="/register" className="font-bold text-twiggy-600 hover:underline">
            Create an account
          </Link>
        </p>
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
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream-50 flex items-center justify-center p-6">
      <div className="w-full max-w-lg rounded-3xl border border-stone-200 bg-white p-8 shadow-lg">
        <Link to="/" className="flex items-center gap-2 mb-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-twiggy-600 text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="font-extrabold text-charcoal-900">
            Twiggy <span className="text-twiggy-600">Genie</span>
          </span>
        </Link>
        <h1 className="text-2xl font-extrabold text-charcoal-900">Create your food profile</h1>
        <p className="text-sm text-stone-500 mt-1">
          Your diet and allergen profile is enforced automatically on every order.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Full Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">City</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm bg-white"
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
              <label className="block text-xs font-semibold text-stone-700 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Password</label>
              <input
                type="password"
                minLength={6}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Delivery Address
            </label>
            <input
              placeholder="e.g. 42 Indiranagar 100ft Rd"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Dietary Preference
              </label>
              <select
                value={diet}
                onChange={(e) => setDiet(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm bg-white"
              >
                <option value="veg">Vegetarian (Veg)</option>
                <option value="jain">Jain</option>
                <option value="eggetarian">Eggetarian</option>
                <option value="nonveg">Non-Vegetarian</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Default Budget (₹)
              </label>
              <input
                type="number"
                min={50}
                max={50000}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-2">
              Allergens to strictly block
            </label>
            <div className="flex flex-wrap gap-2">
              {ALLERGENS.map((a) => {
                const selected = allergens.includes(a);
                return (
                  <button
                    key={a}
                    type="button"
                    onClick={() => toggleAllergen(a)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold border transition ${
                      selected
                        ? "border-red-300 bg-red-50 text-red-700"
                        : "border-stone-200 bg-cream-50 text-stone-600 hover:bg-stone-100"
                    }`}
                  >
                    {a.replace("_", " ")}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-twiggy-600 py-2.5 text-sm font-bold text-white hover:bg-twiggy-700 disabled:opacity-60 transition"
          >
            {busy ? "Creating account..." : "Create Account & Enter Genie"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-stone-500">
          Already have an account?{" "}
          <Link to="/login" className="font-bold text-twiggy-600 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};
