import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronDown, Save, Share2, Sparkles } from "lucide-react";
import { Button, Input, ToastNotification } from "../components/ui/Primitives";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";

const CITIES = ["Bengaluru", "Mumbai", "Delhi", "Hyderabad", "Chennai", "Pune"];
const DIET_OPTIONS = [
  { id: "veg", label: "Vegetarian", desc: "No meat or eggs" },
  { id: "jain", label: "Jain", desc: "Strictly Jain-friendly" },
  { id: "eggetarian", label: "Eggetarian", desc: "Veg plus eggs" },
  { id: "nonveg", label: "Non-veg", desc: "All dishes allowed" },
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
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; tone: "success" | "error" } | null>(null);

  const toggleAllergen = (a: string) => {
    setAllergens((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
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
      setToast({ msg: "Profile preferences saved", tone: "success" });
    } catch (err) {
      setToast({ msg: err instanceof Error ? err.message : "Failed to save profile.", tone: "error" });
    } finally {
      setSaving(false);
      setTimeout(() => setToast(null), 2600);
    }
  };

  const startGroupOrder = async () => {
    const g = await api.createGroup({ title: `${user?.name ?? "Team"}'s Group Order` });
    navigate(`/group/${g.share_code}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-4xl px-4 sm:px-6 py-8 space-y-6"
    >
      <ToastNotification message={toast?.msg ?? null} tone={toast?.tone} />

      <div>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-charcoal">
          Profile &amp; preferences
        </h1>
        <p className="text-sm text-charcoal-500 mt-1">
          Changes apply instantly across Genie chat, restaurant discovery, and order guardrails.
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-white p-6 sm:p-8 shadow-surface">
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              id="prof-name"
              label="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <div className="space-y-1.5">
              <label htmlFor="prof-city" className="block text-xs font-medium text-charcoal-600">
                City
              </label>
              <div className="relative">
                <select
                  id="prof-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-10 appearance-none rounded-[10px] border border-border bg-white pl-3.5 pr-9 py-0 leading-[2.5rem] text-sm text-charcoal focus:border-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-100"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none h-4 w-4 text-charcoal-500 absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-[1.5fr_1fr] gap-4">
            <Input
              id="prof-address"
              label="Delivery address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
            <Input
              id="prof-budget"
              label="Default budget (₹)"
              type="number"
              min={50}
              max={50000}
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-charcoal-600">
              Dietary preference
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {DIET_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDiet(opt.id)}
                  className={`rounded-xl border p-3 text-left transition ${
                    diet === opt.id
                      ? "border-forest-800 bg-sage-100 ring-1 ring-forest-800"
                      : "border-border bg-white hover:bg-sage-50"
                  }`}
                >
                  <p className="text-xs font-semibold text-charcoal">{opt.label}</p>
                  <p className="text-[10px] text-charcoal-500 mt-0.5">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-charcoal-600">Blocked allergens</label>
            <div className="flex flex-wrap gap-1.5">
              {ALLERGENS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => toggleAllergen(a.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    allergens.includes(a.id)
                      ? "border-red-300 bg-red-50 text-red-700"
                      : "border-border bg-white text-charcoal-600 hover:bg-sage-50"
                  }`}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" variant="primary" loading={saving}>
            <Save className="h-4 w-4" /> Save preferences
          </Button>
        </form>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-border bg-sage-50 p-6">
          <h2 className="font-heading text-base font-bold text-forest-800 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-tangerine-500" />
            Preference memory
          </h2>
          {preferences && preferences.totalOrders > 0 ? (
            <div className="mt-3 space-y-1.5 text-xs text-charcoal-600">
              <p>Orders placed: <strong className="text-charcoal">{preferences.totalOrders}</strong></p>
              <p>Average order value: <strong className="text-charcoal">₹{preferences.avgOrderValue}</strong></p>
              <p>Favorite cuisines: <strong className="text-charcoal">{preferences.favoriteCuisines.join(", ")}</strong></p>
              <p>Preferred spice level: <strong className="text-charcoal">{preferences.preferredSpice ?? "-"}/5</strong></p>
            </div>
          ) : (
            <p className="mt-2 text-xs text-charcoal-500 leading-relaxed">
              Place an order to let Genie learn your cuisine and spice preferences automatically.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-forest-800 p-6 text-white flex flex-col justify-between">
          <div>
            <h2 className="font-heading text-base font-bold flex items-center gap-2">
              <Share2 className="h-4 w-4 text-[#F8B690]" />
              Group ordering
            </h2>
            <p className="mt-2 text-xs text-forest-100/90 leading-relaxed">
              Generate a shareable link so friends or colleagues can add their own dishes together.
            </p>
          </div>
          <Button variant="primary" className="mt-5 w-full" onClick={() => void startGroupOrder()}>
            Create shareable group link
          </Button>
        </div>
      </div>
    </motion.div>
  );
};
