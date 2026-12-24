import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Clock,
  MessageSquareHeart,
  ShieldCheck,
  Sparkles,
  Star,
  Utensils,
} from "lucide-react";

const CUISINE_STRIP = [
  { emoji: "🍛", label: "Biryani" },
  { emoji: "🥞", label: "South Indian" },
  { emoji: "🍲", label: "North Indian" },
  { emoji: "🍜", label: "Chinese" },
  { emoji: "🌮", label: "Street Food" },
  { emoji: "🥗", label: "Healthy" },
  { emoji: "🦐", label: "Seafood" },
  { emoji: "🍰", label: "Desserts" },
];

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-cream-50 text-charcoal-900 overflow-x-hidden">
      {/* Glass Topbar */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/60 glass">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-twiggy-400 to-twiggy-600 text-white shadow-glow">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="leading-none">
              <span className="text-lg font-extrabold tracking-tight">twiggy </span>
              <span className="text-lg font-extrabold tracking-tight text-twiggy-500">genie</span>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="rounded-full px-4 py-2 text-sm font-semibold text-charcoal-800 hover:bg-zinc-100 transition"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="rounded-full bg-charcoal-900 px-5 py-2 text-sm font-bold text-white hover:bg-twiggy-600 transition shadow-sm"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative mx-auto max-w-6xl px-5 sm:px-6 pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-twiggy-200/40 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 -left-24 h-72 w-72 rounded-full bg-amber-200/40 blur-3xl" />

        <div className="relative grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:items-center">
          <div className="animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-twiggy-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-twiggy-700 shadow-sm">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Allergen-safe AI food ordering across 6 Indian cities
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-charcoal-900 sm:text-6xl leading-[1.06]">
              Just tell us what you&apos;re craving.{" "}
              <span className="bg-gradient-to-r from-twiggy-500 to-orange-600 bg-clip-text text-transparent">
                We&apos;ll handle the rest.
              </span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-zinc-600 leading-relaxed max-w-xl">
              Discover fresh meals in English or Hinglish, skip every dish with your allergens,
              customize in seconds, and track your order live—all in one effortless chat.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-twiggy-500 to-twiggy-600 px-7 py-3.5 text-sm font-bold text-white shadow-glow hover:from-twiggy-600 hover:to-twiggy-700 transition active:scale-[0.98]"
              >
                Start ordering free <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-6 py-3.5 text-sm font-bold text-charcoal-900 hover:bg-zinc-50 hover:border-zinc-400 transition shadow-sm"
              >
                Try instant demo
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-semibold text-zinc-500">
              <span className="flex items-center gap-1.5">
                <Utensils className="h-4 w-4 text-twiggy-500" /> 120 kitchens
              </span>
              <span className="flex items-center gap-1.5">
                <Star className="h-4 w-4 text-amber-500 fill-amber-500" /> 3,000 curated dishes
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600" /> Powered by MCP
              </span>
            </div>
          </div>

          {/* Appetizing Interactive Preview Card */}
          <div className="relative animate-fade-up">
            <div className="rounded-[2rem] border border-zinc-200/80 bg-white p-5 shadow-soft space-y-4">
              {/* Mock chat bubble */}
              <div className="flex justify-end">
                <div className="rounded-2xl rounded-tr-sm bg-charcoal-900 px-4 py-2.5 text-xs font-medium text-white shadow-sm">
                  &ldquo;Spicy veg dinner under ₹300, no peanuts&rdquo;
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1 w-fit">
                <ShieldCheck className="h-3.5 w-3.5" /> Filtered out peanuts &amp; non-veg automatically
              </div>

              {/* Dish preview cards */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  {
                    emoji: "🥞",
                    name: "Mysore Masala Dosa",
                    rest: "Sweet Corner 85",
                    price: "₹249",
                    eta: "24 min",
                    rating: "4.6",
                    bg: "from-amber-400 to-orange-500",
                  },
                  {
                    emoji: "🍛",
                    name: "Hyderabadi Veg Biryani",
                    rest: "Spice Garden",
                    price: "₹279",
                    eta: "28 min",
                    rating: "4.7",
                    bg: "from-orange-500 to-red-500",
                  },
                ].map((dish) => (
                  <div
                    key={dish.name}
                    className="overflow-hidden rounded-2xl border border-zinc-100 bg-white shadow-card"
                  >
                    <div
                      className={`h-24 bg-gradient-to-br ${dish.bg} flex items-center justify-center text-4xl relative`}
                    >
                      <span>{dish.emoji}</span>
                      <span className="absolute top-2 right-2 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-charcoal-900 flex items-center gap-0.5 shadow-sm">
                        <Star className="h-2.5 w-2.5 fill-amber-500 text-amber-500" />
                        {dish.rating}
                      </span>
                    </div>
                    <div className="p-3">
                      <p className="text-xs font-bold text-charcoal-900 truncate">{dish.name}</p>
                      <p className="text-[10px] text-zinc-500 truncate">{dish.rest}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-xs font-extrabold text-charcoal-900">{dish.price}</span>
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-twiggy-600">
                          <Clock className="h-2.5 w-2.5" /> {dish.eta}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Floating live status toast */}
            <div className="hidden sm:flex items-center gap-3 absolute -bottom-5 -left-6 rounded-2xl border border-zinc-100 bg-white px-4 py-3 shadow-soft animate-float">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-lg">
                🛵
              </div>
              <div>
                <p className="text-xs font-bold text-charcoal-900">Order out for delivery</p>
                <p className="text-[11px] text-emerald-600 font-semibold">Arriving in 12 mins · Live</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cuisine Strip */}
      <section className="border-y border-zinc-200/70 bg-white py-6">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 flex items-center gap-3 overflow-x-auto no-scrollbar">
          {CUISINE_STRIP.map((c) => (
            <Link
              key={c.label}
              to="/login"
              className="shrink-0 inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-cream-50 px-4 py-2 text-xs font-bold text-charcoal-800 hover:border-twiggy-300 hover:bg-twiggy-50 hover:text-twiggy-700 transition"
            >
              <span className="text-base">{c.emoji}</span>
              {c.label}
            </Link>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-6xl px-5 sm:px-6 py-20">
        <div className="text-center max-w-xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-twiggy-500">
            Simple &amp; safe by design
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-charcoal-900">
            From craving to doorstep in 3 steps
          </h2>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            {
              step: "01",
              icon: MessageSquareHeart,
              color: "bg-twiggy-50 text-twiggy-600",
              title: "Ask naturally",
              desc: "Chat in English, Hinglish, or voice. Say “light Jain lunch” or “spicy veg under ₹300” and tap + Add right inside chat.",
            },
            {
              step: "02",
              icon: ShieldCheck,
              color: "bg-emerald-50 text-emerald-600",
              title: "Automatic safety checks",
              desc: "Every dish is checked against your diet, allergens, restaurant status, and real server-side prices before you ever confirm.",
            },
            {
              step: "03",
              icon: Clock,
              color: "bg-amber-50 text-amber-600",
              title: "Confirm once, track live",
              desc: "Review a clear bill with exact GST and ETA, confirm securely, and watch every stage update in real time.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="group rounded-3xl border border-zinc-200/80 bg-white p-7 shadow-card hover:shadow-soft hover:-translate-y-1 transition"
            >
              <div className="flex items-center justify-between">
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${item.color}`}>
                  <item.icon className="h-6 w-6" />
                </div>
                <span className="text-xs font-extrabold text-zinc-300">{item.step}</span>
              </div>
              <h3 className="mt-5 text-lg font-extrabold text-charcoal-900">{item.title}</h3>
              <p className="mt-2 text-sm text-zinc-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className="mx-auto max-w-6xl px-5 sm:px-6 pb-20">
        <div className="rounded-[2.25rem] bg-gradient-to-br from-charcoal-900 via-charcoal-800 to-zinc-900 p-10 sm:p-14 text-center text-white shadow-soft relative overflow-hidden">
          <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 h-64 w-96 rounded-full bg-twiggy-500/25 blur-3xl" />
          <h2 className="relative text-3xl sm:text-4xl font-extrabold tracking-tight">
            Hungry? Let Genie pick your next favourite meal.
          </h2>
          <p className="relative mt-3 text-sm sm:text-base text-zinc-300 max-w-lg mx-auto">
            Try a pre-configured vegetarian profile in one click—or create your own custom diet &amp;
            allergen preferences in 20 seconds.
          </p>
          <div className="relative mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-full bg-twiggy-500 px-7 py-3 text-sm font-bold text-white hover:bg-twiggy-400 transition shadow-glow"
            >
              Launch Twiggy Genie <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-zinc-200/70 bg-white py-6 text-center text-xs text-zinc-500">
        Twiggy Genie · India AI Open Round 2 · Built on Model Context Protocol (MCP) &amp; Google Gemini
      </footer>
    </div>
  );
};
