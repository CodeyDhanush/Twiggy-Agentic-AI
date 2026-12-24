import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PHOTOS } from "../lib/cuisineVisuals";

const FEATURED = [
  {
    name: "South Indian",
    note: "Dosas, idlis, filter comfort",
    img: PHOTOS.southIndian,
  },
  {
    name: "Biryani",
    note: "Slow-cooked regional bowls",
    img: PHOTOS.biryani,
  },
  {
    name: "North Indian",
    note: "Dal, paneer, tandoori breads",
    img: PHOTOS.northIndian,
  },
  {
    name: "Healthy",
    note: "Light salads & grain bowls",
    img: PHOTOS.healthy,
  },
];

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Minimal Top Bar */}
      <header className="sticky top-0 z-30 border-b border-rule bg-paper/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link to="/" className="text-lg font-bold tracking-tight text-ink">
            Twiggy <span className="text-chili-500">Genie</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link
              to="/login"
              className="text-sm font-medium text-ink-muted hover:text-ink transition"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-chili-500 transition"
            >
              Create account
            </Link>
          </div>
        </div>
      </header>

      {/* Editorial Hero */}
      <section className="mx-auto max-w-6xl px-5 sm:px-8 py-14 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.05fr_1fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-chili-500">
              Bengaluru · Mumbai · Delhi · Hyderabad · Chennai · Pune
            </p>
            <h1 className="mt-4 font-serif text-5xl sm:text-6xl leading-[1.04] tracking-tight text-ink">
              Order dinner that fits your diet,{" "}
              <em className="italic text-chili-500">without reading every menu line.</em>
            </h1>
            <p className="mt-6 text-base text-ink-muted leading-relaxed max-w-lg">
              Tell Twiggy Genie what you want in plain English or Hinglish. It searches 120 kitchens,
              leaves out your allergens, recalculates the bill honestly, and waits for your okay
              before placing anything.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-lg bg-chili-500 px-6 py-3 text-sm font-semibold text-white hover:bg-chili-600 transition"
              >
                Open Twiggy Genie
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center rounded-lg border border-rule bg-white px-5 py-3 text-sm font-medium text-ink hover:border-[#cfc8bd] transition"
              >
                Set up your diet profile
              </Link>
            </div>

            <div className="mt-10 pt-6 border-t border-rule grid grid-cols-3 gap-6 max-w-md text-xs">
              <div>
                <p className="text-lg font-semibold text-ink tabular-nums">120</p>
                <p className="text-ink-muted mt-0.5">Kitchens listed</p>
              </div>
              <div>
                <p className="text-lg font-semibold text-ink tabular-nums">3,000</p>
                <p className="text-ink-muted mt-0.5">Menu items</p>
              </div>
              <div>
                <p className="text-lg font-semibold text-ink">MCP</p>
                <p className="text-ink-muted mt-0.5">8 verified tools</p>
              </div>
            </div>
          </div>

          {/* Clean Full-Bleed Food Photography Frame */}
          <div className="relative">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-rule bg-[#DED7CC]">
              <img
                src={PHOTOS.hero}
                alt="Freshly served Indian dishes in brass bowls"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-ink-muted">
              <span>Allergen and dietary rules checked before checkout</span>
              <span className="font-medium text-ink">Free delivery over ₹500</span>
            </div>
          </div>
        </div>
      </section>

      {/* Kitchen Photo Row */}
      <section className="border-t border-rule bg-white py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex items-end justify-between mb-8">
            <h2 className="font-serif text-3xl sm:text-4xl text-ink">What people order here</h2>
            <Link
              to="/login"
              className="text-sm font-medium text-chili-500 hover:text-chili-600 transition"
            >
              Browse kitchens →
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURED.map((item) => (
              <Link key={item.name} to="/login" className="group block">
                <div className="aspect-[4/3] overflow-hidden rounded-lg border border-rule bg-[#E6E0D6]">
                  <img
                    src={item.img}
                    alt={item.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <p className="mt-2.5 text-sm font-semibold text-ink group-hover:text-chili-500 transition">
                  {item.name}
                </p>
                <p className="text-xs text-ink-muted">{item.note}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Honest 3-Column Editorial Notes */}
      <section className="border-t border-rule bg-paper py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 grid gap-10 md:grid-cols-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-soft">
              Allergens &amp; diet
            </p>
            <h3 className="mt-2 text-lg font-semibold text-ink">
              Blocked on the server, not just promised in chat.
            </h3>
            <p className="mt-2 text-sm text-ink-muted leading-relaxed">
              Vegetarian, Jain, eggetarian, and allergen rules run through a single backend policy
              check. Missing allergen tags fail closed instead of guessing safe.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-soft">
              Confirmation
            </p>
            <h3 className="mt-2 text-lg font-semibold text-ink">
              No accidental orders, even over ₹2,000.
            </h3>
            <p className="mt-2 text-sm text-ink-muted leading-relaxed">
              Every order requires a single-use confirmation ID tied to your current bag total.
              Orders above ₹2,000 ask for a second explicit approval.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-soft">
              Open protocol
            </p>
            <h3 className="mt-2 text-lg font-semibold text-ink">
              Same tools for the web app and external assistants.
            </h3>
            <p className="mt-2 text-sm text-ink-muted leading-relaxed">
              Built on Streamable HTTP MCP with Bearer JWT auth. Connect MCP Inspector, Claude
              Desktop, or Cursor to the exact same eight tools.
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t border-rule bg-white py-8">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 flex flex-wrap items-center justify-between gap-4 text-xs text-ink-muted">
          <span className="font-semibold text-ink">Twiggy Genie</span>
          <span>India AI Open Round 2 · Demo catalog (no real payments or deliveries)</span>
        </div>
      </footer>
    </div>
  );
};
