import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Clock, ShieldCheck, Sparkles, Star } from "lucide-react";
import { LanguageSelector } from "../components/LanguageSelector";
import { BrandLogo } from "../components/ui/BrandLogo";
import { Button, FoodImage } from "../components/ui/Primitives";
import { useLanguage } from "../context/LanguageContext";
import { FOOD_PHOTOS } from "../lib/foodMedia";

const CUISINE_SHOWCASE = [
  { name: "Biryani", meta: "Slow-cooked regional bowls", photo: FOOD_PHOTOS.biryani, accent: "bg-cocoa text-cream" },
  { name: "South Indian", meta: "Dosas, idlis & filter comfort", photo: FOOD_PHOTOS.dosa, accent: "bg-caramel text-cream" },
  { name: "North Indian", meta: "Rich curries & tandoor breads", photo: FOOD_PHOTOS.northIndian, accent: "bg-olive text-cream" },
  { name: "Street Food", meta: "Mumbai pav bhaji & chaat", photo: FOOD_PHOTOS.streetFood, accent: "bg-terracotta text-cream" },
];

export const LandingPage: React.FC = () => {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen bg-sand text-espresso">
      {/* Navigation: Warm Cream */}
      <header className="sticky top-0 z-30 border-b border-border bg-cream/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-8 gap-2">
          <BrandLogo showTagline />
          <div className="flex items-center gap-2">
            <LanguageSelector compact />
            <Link to="/login">
              <Button variant="ghost" size="sm">
                {t("navSignIn")}
              </Button>
            </Link>
            <Link to="/register" className="hidden sm:inline-flex">
              <Button variant="cocoa" size="sm">
                {t("navGetStarted")}
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section: Rich Deep Cocoa */}
      <section className="texture-cocoa text-cream border-b-4 border-gold/60">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid gap-12 lg:grid-cols-[1.05fr_1fr] lg:items-center">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="inline-flex items-center gap-2 rounded-full bg-caramel/90 border border-gold/40 px-3.5 py-1 text-xs font-semibold text-cream">
                <Sparkles className="h-3.5 w-3.5 text-gold" />
                {t("landingBadge")}
              </div>

              <h1 className="mt-6 font-display text-4xl sm:text-5xl lg:text-[58px] font-bold tracking-tight text-cream leading-[1.06]">
                {t("landingHeroTitle1")}{" "}
                <span className="italic text-gold">{t("landingHeroTitleHighlight")}</span>
              </h1>

              <p className="mt-5 text-base text-sand/90 leading-relaxed max-w-lg">
                {t("landingHeroSub")}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/login">
                  <Button variant="primary" size="lg">
                    {t("landingOpenGenie")}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/register">
                  <Button
                    variant="secondary"
                    size="lg"
                    className="bg-sand text-cocoa border-gold/40 hover:bg-cream"
                  >
                    {t("landingCreateProfile")}
                  </Button>
                </Link>
              </div>
            </motion.div>

            {/* Editorial Photo Collage framed in Warm Sand / Caramel */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-12 gap-3"
            >
              <div className="col-span-8 row-span-2 relative rounded-2xl overflow-hidden border-2 border-gold/40 shadow-modal aspect-[4/4.3]">
                <FoodImage
                  src={FOOD_PHOTOS.heroSpread}
                  alt="Curated Indian meal spread"
                  eager
                  className="h-full w-full"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso/90 via-cocoa/20 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-cream">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-olive/95 px-2.5 py-0.5 text-[10px] font-semibold mb-2">
                    <ShieldCheck className="h-3 w-3 text-gold" />
                    Allergen &amp; diet verified
                  </div>
                  <p className="font-display text-lg font-semibold leading-snug">
                    Curated around your taste &amp; safety profile
                  </p>
                </div>
              </div>
              <div className="col-span-4 rounded-2xl overflow-hidden border-2 border-caramel/60 shadow-elevated aspect-square">
                <FoodImage src={FOOD_PHOTOS.dosa} alt="Masala dosa" eager className="h-full w-full" />
              </div>
              <div className="col-span-4 rounded-2xl overflow-hidden border-2 border-olive/80 shadow-elevated aspect-square">
                <FoodImage src={FOOD_PHOTOS.paneer} alt="Paneer curry" eager className="h-full w-full" />
              </div>
              <div className="col-span-12 rounded-2xl bg-sand border border-gold/50 p-4 shadow-elevated flex items-center justify-between gap-4 text-espresso">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cocoa text-gold">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-cocoa truncate">
                      “Find spicy veg under ₹300, no peanuts”
                    </p>
                    <p className="text-[11px] text-espresso-600 mt-0.5">
                      3 safe options · ~24 min arrival · confirmed before ordering
                    </p>
                  </div>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1 rounded-md bg-gold px-2.5 py-1 text-[11px] font-bold text-espresso">
                  <Star className="h-3 w-3 fill-cocoa text-cocoa" /> 4.7
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Caramel Brand Strip */}
      <section className="texture-caramel border-b border-cocoa/30 py-8 text-cream">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 grid grid-cols-3 gap-6 text-center">
          <div>
            <p className="font-display text-3xl sm:text-4xl font-bold text-gold tabular-nums">120</p>
            <p className="text-xs sm:text-sm font-medium text-cream/90 mt-1">{t("landingStatsKitchens")}</p>
          </div>
          <div className="border-x border-cream/20">
            <p className="font-display text-3xl sm:text-4xl font-bold text-gold tabular-nums">3,000</p>
            <p className="text-xs sm:text-sm font-medium text-cream/90 mt-1">{t("landingStatsDishes")}</p>
          </div>
          <div>
            <p className="font-display text-3xl sm:text-4xl font-bold text-gold">8 tools</p>
            <p className="text-xs sm:text-sm font-medium text-cream/90 mt-1">{t("landingStatsTools")}</p>
          </div>
        </div>
      </section>

      {/* Warm Sand Cuisine Showcase */}
      <section className="texture-sand py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-9">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-caramel">
                {t("landingExploreHeading")}
              </p>
              <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-cocoa">
                {t("landingExploreSub")}
              </h2>
            </div>
            <Link
              to="/login"
              className="rounded-lg bg-cocoa px-4 py-2 text-xs font-semibold text-cream hover:bg-terracotta transition shadow-surface"
            >
              {t("landingBrowseAll")}
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {CUISINE_SHOWCASE.map((item) => (
              <Link key={item.name} to="/login" className="group block">
                <div className="overflow-hidden rounded-2xl border border-caramel/40 bg-cream shadow-surface group-hover:shadow-elevated transition-all duration-300">
                  <div className="aspect-[4/3] overflow-hidden">
                    <FoodImage
                      src={item.photo}
                      alt={item.name}
                      className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className={`px-4 py-3.5 ${item.accent}`}>
                    <h3 className="font-display text-base font-semibold">{item.name}</h3>
                    <p className="text-[11px] opacity-90 mt-0.5">{item.meta}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Olive Taupe Trust Pillars */}
      <section className="texture-olive border-t border-olive-800/40 py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="text-center max-w-xl mx-auto mb-10 text-cream">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-sand">
              Built for safety &amp; trust
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-bold">
              Crafted like a dining room, guarded like a bank
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                title: "Server-enforced guardrails",
                body: "Vegetarian, Jain, eggetarian, and allergen rules run through a centralized backend policy engine. Missing allergen metadata fails closed.",
                cls: "bg-cocoa text-cream border-gold/35",
                iconCls: "text-gold",
                bodyCls: "text-sand/85",
              },
              {
                title: "Cryptographic confirmations",
                body: "Every order requires a single-use confirmation ID tied to your exact cart version and total. Orders above ₹2,000 require second explicit approval.",
                cls: "bg-cream text-espresso border-caramel/40",
                iconCls: "text-terracotta",
                bodyCls: "text-espresso-600",
              },
              {
                title: "Open MCP architecture",
                body: "Genie and external assistants like Claude Desktop, Cursor, and MCP Inspector connect to the exact same eight Streamable HTTP tools.",
                cls: "bg-caramel text-cream border-cream/25",
                iconCls: "text-gold",
                bodyCls: "text-cream/90",
              },
            ].map((p) => (
              <div key={p.title} className={`rounded-2xl border p-6 shadow-elevated ${p.cls}`}>
                <CheckCircle2 className={`h-6 w-6 mb-3 ${p.iconCls}`} />
                <h3 className="font-display text-lg font-bold">{p.title}</h3>
                <p className={`mt-2 text-sm leading-relaxed ${p.bodyCls}`}>{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Terracotta CTA Strip */}
      <section className="bg-terracotta text-cream py-10 border-t border-cream/20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-2xl font-bold">Ready for dinner?</h3>
            <p className="text-sm text-cream/90">Start a conversation with Genie or explore 120 kitchens.</p>
          </div>
          <Link to="/register">
            <Button variant="cocoa" size="lg">
              Create your profile <ArrowRight className="h-4 w-4 text-gold" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Espresso Footer */}
      <footer className="texture-espresso border-t border-caramel/40 py-8 text-sand">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 flex flex-wrap items-center justify-between gap-4">
          <BrandLogo tone="light" size="sm" />
          <p className="text-xs text-sand/80">
            India AI Open Round 2 · Demo catalog (no real payments or deliveries)
          </p>
        </div>
      </footer>
    </div>
  );
};
