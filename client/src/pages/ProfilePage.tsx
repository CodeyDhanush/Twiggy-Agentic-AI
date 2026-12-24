import React, { useState } from "react";
import { Save, Share2, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";

const CITIES = ["Bengaluru", "Mumbai", "Delhi", "Hyderabad", "Chennai", "Pune"];
const ALLERGENS = ["peanut", "tree_nut", "dairy", "gluten", "soy", "egg", "shellfish"];

export const ProfilePage: React.FC = () => {
  const { user, preferences, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name ?? "");
  const [city, setCity] = useState(user?.city ?? "Bengaluru");
  const [address, setAddress] = useState(user?.address ?? "");
  const [diet, setDiet] = useState(user?.diet ?? "veg");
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
        diet: diet as "veg" | "jain" | "eggetarian" | "nonveg",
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
    <div className="mx-auto max-w-3xl px-4 py-6 space-y-6">
      <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-extrabold text-charcoal-900">Your Profile &amp; Guardrails</h1>
        <p className="text-xs text-stone-500 mt-0.5">
          All changes immediately apply to Genie AI and MCP tool authorizations.
        </p>

        {saved && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
            Profile updated!
          </div>
        )}
        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Name</label>
              <input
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

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Delivery Address
            </label>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Diet Restriction
              </label>
              <select
                value={diet}
                onChange={(e) =>
                  setDiet(e.target.value as "veg" | "jain" | "eggetarian" | "nonveg")
                }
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
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-2">
              Blocked Allergens
            </label>
            <div className="flex flex-wrap gap-2">
              {ALLERGENS.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => toggleAllergen(a)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold border transition ${
                    allergens.includes(a)
                      ? "border-red-300 bg-red-50 text-red-700"
                      : "border-stone-200 bg-cream-50 text-stone-600"
                  }`}
                >
                  {a.replace("_", " ")}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-twiggy-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-twiggy-700"
          >
            <Save className="h-4 w-4" /> Save Profile
          </button>
        </form>
      </div>

      {/* Bonus: Preference Memory & Group Ordering */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 font-bold text-charcoal-900">
            <Sparkles className="h-4 w-4 text-twiggy-600" /> Preference Memory
          </h2>
          {preferences && preferences.totalOrders > 0 ? (
            <div className="mt-3 space-y-1.5 text-xs text-stone-600">
              <p>Total Orders: <strong>{preferences.totalOrders}</strong></p>
              <p>Avg Order Value: <strong>₹{preferences.avgOrderValue}</strong></p>
              <p>Favorite Cuisines: <strong>{preferences.favoriteCuisines.join(", ")}</strong></p>
              <p>Preferred Spice: <strong>{preferences.preferredSpice ?? "-"}/5</strong></p>
            </div>
          ) : (
            <p className="mt-2 text-xs text-stone-500">
              Place an order to let Genie learn your cuisine and spice preferences automatically.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="flex items-center gap-2 font-bold text-charcoal-900">
              <Share2 className="h-4 w-4 text-twiggy-600" /> Group Ordering
            </h2>
            <p className="mt-2 text-xs text-stone-500">
              Generate a shareable link so friends or teammates can add dishes together.
            </p>
          </div>
          <button
            type="button"
            onClick={startGroupOrder}
            className="mt-4 w-full rounded-xl bg-charcoal-900 py-2 text-xs font-bold text-white hover:bg-charcoal-800"
          >
            Create Shareable Group Cart
          </button>
        </div>
      </div>
    </div>
  );
};
