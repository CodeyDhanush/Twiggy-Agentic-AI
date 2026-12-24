import React, { useState } from "react";
import { Save, Share2, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";

const CITIES = ["Bengaluru", "Mumbai", "Delhi", "Hyderabad", "Chennai", "Pune"];
const DIET_OPTIONS = [
  { id: "veg", label: "Veg", emoji: "🟢" },
  { id: "jain", label: "Jain", emoji: "🌿" },
  { id: "eggetarian", label: "Egg", emoji: "🟡" },
  { id: "nonveg", label: "Non-Veg", emoji: "🔴" },
] as const;

const ALLERGENS = [
  { id: "peanut", label: "Peanuts", emoji: "🥜" },
  { id: "tree_nut", label: "Tree nuts", emoji: "🌰" },
  { id: "dairy", label: "Dairy", emoji: "🥛" },
  { id: "gluten", label: "Gluten", emoji: "🌾" },
  { id: "soy", label: "Soy", emoji: "🫘" },
  { id: "egg", label: "Egg", emoji: "🥚" },
  { id: "shellfish", label: "Shellfish", emoji: "🦐" },
];

export const ProfilePage: React.FC = () => {
  const { user, preferences, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name ?? "");
  const [city, setCity] = useState(user?.city ?? "Bengaluru");
  const [address, setAddress] = useState(user?.address ?? "");
  const [diet, setDiet] = useState<"veg" | "jain" | "eggetarian" | "nonveg">(
    user?.diet ?? "veg"
  );
  const [allergens, setAllergens] = useState<string[]>(user?.allergens ?? []);
  const [budget, setBudget] = useState(user?.defaultBudget ?? 500);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleAllergen = (a: string) => {
    setAllergens((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    setError(null);
    try {
      await api.updateProfile({
        name,
        city,
        address,
        diet,
        allergens,
        defaultBudget: Number(budget) || 500,
      });
      await refreshUser();
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save profile.");
    }
  };

  const startGroupOrder = async () => {
    const g = await api.createGroup({ title: `${user?.name ?? "Team"}'s Group Order` });
    navigate(`/group/${g.share_code}`);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-7 space-y-6">
      <div className="rounded-[2rem] border border-zinc-200/80 bg-white p-6 sm:p-8 shadow-soft">
        <h1 className="text-2xl font-extrabold text-charcoal-900">Your taste &amp; safety profile</h1>
        <p className="text-sm text-zinc-500 mt-0.5">
          Updates apply instantly to Genie and every restaurant menu.
        </p>

        {saved && (
          <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-700">
            ✓ Profile saved!
          </div>
        )}
        {error && (
          <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="mt-6 space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-2xl border border-zinc-200 bg-cream-50 px-4 py-2.5 text-sm focus:border-twiggy-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">City</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-2xl border border-zinc-200 bg-cream-50 px-4 py-2.5 text-sm focus:border-twiggy-500 focus:bg-white focus:outline-none"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-[1.5fr_1fr] gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Delivery address
              </label>
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-2xl border border-zinc-200 bg-cream-50 px-4 py-2.5 text-sm focus:border-twiggy-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Default budget (₹)
              </label>
              <input
                type="number"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full rounded-2xl border border-zinc-200 bg-cream-50 px-4 py-2.5 text-sm focus:border-twiggy-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-700 mb-2">Diet preference</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {DIET_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDiet(opt.id)}
                  className={`rounded-2xl border py-2.5 px-3 text-sm font-bold transition ${
                    diet === opt.id
                      ? "border-twiggy-500 bg-twiggy-50 text-twiggy-700 ring-2 ring-twiggy-100"
                      : "border-zinc-200 bg-cream-50 text-zinc-700 hover:bg-zinc-50"
                  }`}
                >
                  {opt.emoji} {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-700 mb-2">Blocked allergens</label>
            <div className="flex flex-wrap gap-2">
              {ALLERGENS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => toggleAllergen(a.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition ${
                    allergens.includes(a.id)
                      ? "border-red-300 bg-red-50 text-red-700"
                      : "border-zinc-200 bg-cream-50 text-zinc-600 hover:bg-zinc-100"
                  }`}
                >
                  {a.emoji} {a.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-twiggy-500 to-twiggy-600 px-6 py-3 text-sm font-bold text-white shadow-glow hover:from-twiggy-600 hover:to-twiggy-700 transition"
          >
            <Save className="h-4 w-4" /> Save preferences
          </button>
        </form>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-card">
          <h2 className="flex items-center gap-2 font-extrabold text-charcoal-900">
            <Sparkles className="h-4 w-4 text-twiggy-500" /> Taste memory
          </h2>
          {preferences && preferences.totalOrders > 0 ? (
            <div className="mt-3 space-y-1.5 text-xs text-zinc-600">
              <p>Orders placed: <strong className="text-charcoal-900">{preferences.totalOrders}</strong></p>
              <p>Average order: <strong className="text-charcoal-900">₹{preferences.avgOrderValue}</strong></p>
              <p>Top cuisines: <strong className="text-charcoal-900">{preferences.favoriteCuisines.join(", ")}</strong></p>
              <p>Preferred spice: <strong className="text-charcoal-900">{preferences.preferredSpice ?? "-"}/5</strong></p>
            </div>
          ) : (
            <p className="mt-2 text-xs text-zinc-500">
              Place an order and Genie will automatically remember your favorite cuisines and spice level.
            </p>
          )}
        </div>

        <div className="rounded-3xl border border-zinc-200/80 bg-gradient-to-br from-charcoal-900 to-charcoal-800 p-6 text-white shadow-card flex flex-col justify-between">
          <div>
            <h2 className="flex items-center gap-2 font-extrabold">
              <Share2 className="h-4 w-4 text-twiggy-400" /> Group ordering
            </h2>
            <p className="mt-2 text-xs text-zinc-300 leading-relaxed">
              Share one link with friends or teammates so everyone adds their own dish together.
            </p>
          </div>
          <button
            type="button"
            onClick={startGroupOrder}
            className="mt-4 w-full rounded-full bg-twiggy-500 py-2.5 text-xs font-bold text-white hover:bg-twiggy-400 transition"
          >
            Create shareable link
          </button>
        </div>
      </div>
    </div>
  );
};
