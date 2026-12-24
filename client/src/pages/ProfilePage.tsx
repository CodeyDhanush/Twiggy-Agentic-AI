import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";

const CITIES = ["Bengaluru", "Mumbai", "Delhi", "Hyderabad", "Chennai", "Pune"];
const DIET_OPTIONS = [
  { id: "veg", label: "Vegetarian" },
  { id: "jain", label: "Jain" },
  { id: "eggetarian", label: "Eggetarian" },
  { id: "nonveg", label: "Non-veg" },
] as const;
const ALLERGENS = [
  { id: "peanut", label: "Peanuts" },
  { id: "tree_nut", label: "Tree nuts" },
  { id: "dairy", label: "Dairy" },
  { id: "gluten", label: "Gluten" },
  { id: "soy", label: "Soy" },
  { id: "egg", label: "Egg" },
  { id: "shellfish", label: "Shellfish" },
];

export const ProfilePage: React.FC = () => {
  const { user, preferences, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name ?? "");
  const [city, setCity] = useState(user?.city ?? "Bengaluru");
  const [address, setAddress] = useState(user?.address ?? "");
  const [diet, setDiet] = useState<"veg" | "jain" | "eggetarian" | "nonveg">(user?.diet ?? "veg");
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
    <div className="mx-auto max-w-3xl px-5 sm:px-6 py-8 space-y-6">
      <div className="border-b border-rule pb-5">
        <h1 className="font-serif text-4xl text-ink">Profile</h1>
        <p className="text-sm text-ink-muted mt-1">
          Diet, allergens, and delivery address apply immediately across chat and menus.
        </p>
      </div>

      <div className="rounded-lg border border-rule bg-white p-6">
        {saved && (
          <div className="mb-4 rounded-lg border border-leaf-100 bg-leaf-50 px-3 py-2 text-xs font-medium text-leaf-700">
            Preferences saved.
          </div>
        )}
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1">Name</label>
              <input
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

          <div className="grid sm:grid-cols-[1.5fr_1fr] gap-4">
            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1">
                Delivery address
              </label>
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-lg border border-rule px-3.5 py-2 text-sm focus:border-ink focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1">
                Default budget (₹)
              </label>
              <input
                type="number"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full rounded-lg border border-rule px-3.5 py-2 text-sm focus:border-ink focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-muted mb-1.5">Diet</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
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
              {ALLERGENS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => toggleAllergen(a.id)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                    allergens.includes(a.id)
                      ? "border-red-300 bg-red-50 text-red-700"
                      : "border-rule bg-white text-ink-muted hover:text-ink"
                  }`}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="rounded-lg bg-chili-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-chili-600 transition"
          >
            Save changes
          </button>
        </form>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-lg border border-rule bg-white p-5">
          <h2 className="text-sm font-semibold text-ink">Order memory</h2>
          {preferences && preferences.totalOrders > 0 ? (
            <div className="mt-2.5 space-y-1 text-xs text-ink-muted">
              <p>Orders placed: <span className="text-ink font-medium">{preferences.totalOrders}</span></p>
              <p>Average order: <span className="text-ink font-medium">₹{preferences.avgOrderValue}</span></p>
              <p>Favorite cuisines: <span className="text-ink font-medium">{preferences.favoriteCuisines.join(", ")}</span></p>
              <p>Preferred spice: <span className="text-ink font-medium">{preferences.preferredSpice ?? "-"}/5</span></p>
            </div>
          ) : (
            <p className="mt-1.5 text-xs text-ink-muted">
              Learned automatically after your first order.
            </p>
          )}
        </div>

        <div className="rounded-lg border border-rule bg-white p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-semibold text-ink">Group order</h2>
            <p className="mt-1.5 text-xs text-ink-muted">
              Create a shareable link so friends or teammates can add dishes to one list.
            </p>
          </div>
          <button
            type="button"
            onClick={startGroupOrder}
            className="mt-4 w-full rounded-lg border border-rule bg-paper py-2 text-xs font-medium text-ink hover:border-[#cfc8bd] transition"
          >
            Create group link
          </button>
        </div>
      </div>
    </div>
  );
};
