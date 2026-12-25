import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Clock, ShieldCheck, Sparkles, Star } from "lucide-react";
import { BrandLogo } from "../components/ui/BrandLogo";
import { Button, FoodImage } from "../components/ui/Primitives";
import { FOOD_PHOTOS } from "../lib/foodMedia";

const CUISINE_SHOWCASE = [
  { name: "Biryani", meta: "Slow-cooked regional bowls", photo: FOOD_PHOTOS.biryani },
  { name: "South Indian", meta: "Dosas, idlis & filter comfort", photo: FOOD_PHOTOS.southIndian },
  { name: "North Indian", meta: "Rich curries & tandoor breads", photo: FOOD_PHOTOS.northIndian },
  { name: "Healthy", meta: "Seasonal grain & salad bowls", photo: FOOD_PHOTOS.healthy },
];

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      {/* Navigation */}
      <header className="sticky top-0 z-30 border-b border-border bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <BrandLogo showTagline />
          <div className="flex items-center gap-2.5">
            <Link to="/login">
              <Button variant="ghost" size="sm">
                Sign in
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="forest" size="sm">
                Get started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-5 sm:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid gap-12 lg:grid-cols-[1.05fr_1fr] lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-sage-100 border border-sage-200 px-3 py-1 text-xs font-medium text-forest-800">
              <Sparkles className="h-3.5 w-3.5 text-tangerine-500" />
              Powered by Gemini &amp; Model Context Protocol
            </div>

            <h1 className="mt-6 font-heading text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-tight text-charcoal leading-[1.08]">
              Good food starts with a good{" "}
              <span className="text-forest-800">conversation.</span>
            </h1>

            <p className="mt-5 text-base text-charcoal-500 leading-relaxed max-w-lg">
              Tell Twiggy Genie what you&apos;re craving across six Indian cities. It checks your
              diet and allergens at the server, previews exact pricing, and tracks your meal live.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/login">
                <Button variant="primary" size="lg">
                  Open Twiggy Genie
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="secondary" size="lg">
                  Create food profile
                </Button>
              </Link>
            </div>

            <div className="mt-9 pt-6 border-t border-border grid grid-cols-3 gap-6 max-w-md">
              <div>
                <p className="font-heading text-xl font-bold text-forest-800 tabular-nums">120</p>
                <p className="text-xs text-charcoal-500 mt-0.5">Verified kitchens</p>
              </div>
              <div>
                <p className="font-heading text-xl font-bold text-forest-800 tabular-nums">3,000</p>
                <p className="text-xs text-charcoal-500 mt-0.5">Indexed dishes</p>
              </div>
              <div>
                <p className="font-heading text-xl font-bold text-forest-800">8 tools</p>
                <p className="text-xs text-charcoal-500 mt-0.5">Remote MCP</p>
              </div>
            </div>
          </motion.div>

          {/* Editorial Photo Collage */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-12 gap-3"
          >
            <div className="col-span-8 row-span-2 relative rounded-2xl overflow-hidden border border-border shadow-elevated aspect-[4/4.3]">
              <FoodImage
                src={FOOD_PHOTOS.heroSpread}
                alt="Curated Indian meal spread"
                eager
                className="h-full w-full"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-900/75 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur px-2.5 py-0.5 text-[10px] font-medium mb-2">
                  <ShieldCheck className="h-3 w-3 text-[#F8B690]" />
                  Allergen &amp; diet verified
                </div>
                <p className="font-heading text-base font-semibold">
                  Filtered automatically around your profile
                </p>
              </div>
            </div>
            <div className="col-span-4 rounded-2xl overflow-hidden border border-border shadow-surface aspect-square">
              <FoodImage src={FOOD_PHOTOS.dosa} alt="Masala dosa" eager className="h-full w-full" />
            </div>
            <div className="col-span-4 rounded-2xl overflow-hidden border border-border shadow-surface aspect-square">
              <FoodImage src={FOOD_PHOTOS.paneer} alt="Paneer curry" eager className="h-full w-full" />
            </div>
            <div className="col-span-12 rounded-2xl bg-white border border-border p-4 shadow-surface flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage-100 text-forest-800">
                  <Clock className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-charcoal truncate">
                    “Find spicy veg under ₹300, no peanuts”
                  </p>
                  <p className="text-[11px] text-charcoal-500 mt-0.5">
                    3 safe options · ~24 min arrival · confirmed before ordering
                  </p>
                </div>
              </div>
              <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-forest-800 px-2.5 py-1 text-[10px] font-semibold text-white">
                <Star className="h-3 w-3 fill-tangerine-500 text-tangerine-500" /> 4.7
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Curated Cuisines */}
      <section className="border-t border-border bg-white py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-forest-700">
                Explore kitchens
              </p>
              <h2 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-charcoal">
                Discover your next favourite meal
              </h2>
            </div>
            <Link to="/login" className="text-sm font-medium text-forest-800 hover:text-tangerine-500 transition">
              Browse all cuisines →
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {CUISINE_SHOWCASE.map((item) => (
              <Link key={item.name} to="/login" className="group block">
                <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-border">
                  <FoodImage
                    src={item.photo}
                    alt={item.name}
                    className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <h3 className="mt-3 font-heading text-sm font-semibold text-charcoal group-hover:text-forest-800">
                  {item.name}
                </h3>
                <p className="text-xs text-charcoal-500">{item.meta}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Pillars */}
      <section className="border-t border-border bg-sage-100/60 py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                title: "Server-enforced guardrails",
                body: "Vegetarian, Jain, eggetarian, and allergen rules run through a centralized backend policy engine. Missing allergen metadata fails closed.",
              },
              {
                title: "Cryptographic confirmations",
                body: "Every order requires a single-use confirmation ID tied to your exact cart version and total. Orders above ₹2,000 require second explicit approval.",
              },
              {
                title: "Open MCP architecture",
                body: "Genie and external assistants like Claude Desktop, Cursor, and MCP Inspector connect to the exact same eight Streamable HTTP tools.",
              },
            ].map((p) => (
              <div key={p.title} className="rounded-2xl border border-border bg-white p-6 shadow-surface">
                <CheckCircle2 className="h-5 w-5 text-forest-700 mb-3" />
                <h3 className="font-heading text-base font-semibold text-charcoal">{p.title}</h3>
                <p className="mt-2 text-sm text-charcoal-500 leading-relaxed">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-border bg-white py-8">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 flex flex-wrap items-center justify-between gap-4">
          <BrandLogo size="sm" />
          <p className="text-xs text-charcoal-500">
            India AI Open Round 2 · Demo catalog (no real payments or deliveries)
          </p>
        </div>
      </footer>
    </div>
  );
};
