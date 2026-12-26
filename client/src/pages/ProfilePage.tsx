import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Save, Share2, ShieldCheck, Sparkles } from "lucide-react";
import { Button, Input, Select, ToastNotification } from "../components/ui/Primitives";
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
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <ToastNotification message={toast?.msg ?? null} tone={toast?.tone} />

      {/* Deep Cocoa Profile Header */}
      <section className="texture-cocoa text-cream border-b-4 border-gold/55">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-6 sm:py-10 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-gold">
              Personal dining profile
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-4xl font-bold tracking-tight">
              {user?.name ?? "Your profile"}
            </h1>
            <p className="text-xs sm:text-sm text-sand/90 mt-1">
              Changes apply instantly across Genie chat, restaurant discovery, and order guardrails.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-caramel px-3.5 py-1.5 text-xs font-bold text-cream border border-gold/35">
            <ShieldCheck className="h-4 w-4 text-gold" />
            Server-enforced
          </span>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8 pb-16 space-y-6">
        <div className="rounded-2xl border-2 border-caramel/40 bg-cream p-6 sm:p-8 shadow-elevated">
          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                id="prof-name"
                label="Full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Select
                id="prof-city"
                label="City"
                value={city}
                onChange={setCity}
                options={CITIES.map((c) => ({ value: c, label: c }))}
              />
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
              <label className="block text-xs font-semibold text-cocoa">Dietary preference</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {DIET_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDiet(opt.id)}
                    className={`rounded-xl border p-3 text-left transition ${
                      diet === opt.id
                        ? "border-cocoa bg-cocoa text-cream shadow-surface"
                        : "border-border bg-sand-light text-espresso hover:border-caramel"
                    }`}
                  >
                    <p className="text-xs font-bold">{opt.label}</p>
                    <p
                      className={`text-[10px] mt-0.5 ${
                        diet === opt.id ? "text-sand/85" : "text-espresso-600"
                      }`}
                    >
                      {opt.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-cocoa">Blocked allergens</label>
              <div className="flex flex-wrap gap-1.5">
                {ALLERGENS.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => toggleAllergen(a.id)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      allergens.includes(a.id)
                        ? "border-[#8E2A1E] bg-[#8E2A1E] text-cream"
                        : "border-border bg-sand-light text-espresso hover:border-caramel"
                    }`}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </div>

            <Button type="submit" variant="primary" size="lg" loading={saving}>
              <Save className="h-4 w-4" /> Save preferences
            </Button>
          </form>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <div className="rounded-2xl texture-olive text-cream p-6 shadow-elevated border border-olive-800/35">
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-gold" />
              Preference memory
            </h2>
            {preferences && preferences.totalOrders > 0 ? (
              <div className="mt-3 space-y-1.5 text-xs text-cream/90">
                <p>Orders placed: <strong className="text-gold">{preferences.totalOrders}</strong></p>
                <p>Average order value: <strong className="text-gold">₹{preferences.avgOrderValue}</strong></p>
                <p>Favorite cuisines: <strong className="text-cream">{preferences.favoriteCuisines.join(", ")}</strong></p>
                <p>Preferred spice level: <strong className="text-cream">{preferences.preferredSpice ?? "-"}/5</strong></p>
              </div>
            ) : (
              <p className="mt-2 text-xs text-cream/90 leading-relaxed">
                Place an order to let Genie learn your cuisine and spice preferences automatically.
              </p>
            )}
          </div>

          <div className="rounded-2xl texture-caramel text-cream p-6 flex flex-col justify-between shadow-elevated border border-caramel-800/35">
            <div>
              <h2 className="font-display text-lg font-bold flex items-center gap-2">
                <Share2 className="h-4 w-4 text-gold" />
                Group ordering
              </h2>
              <p className="mt-2 text-xs text-cream/90 leading-relaxed">
                Generate a shareable link so friends or colleagues can add their own dishes together.
              </p>
            </div>
            <Button variant="cocoa" className="mt-5 w-full" onClick={() => void startGroupOrder()}>
              Create shareable group link
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
