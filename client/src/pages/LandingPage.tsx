import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Cpu,
  Lock,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-cream-50 text-charcoal-900">
      <header className="border-b border-stone-200/70 bg-white/80 backdrop-blur sticky top-0 z-20">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-twiggy-500 to-twiggy-700 text-white shadow">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight">Twiggy </span>
              <span className="text-lg font-extrabold tracking-tight text-twiggy-600">Genie</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="rounded-xl px-4 py-2 text-sm font-semibold text-charcoal-800 hover:bg-stone-100"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="rounded-xl bg-twiggy-600 px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-twiggy-700 transition"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 pt-16 pb-20">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-twiggy-200 bg-twiggy-50 px-3 py-1 text-xs font-semibold text-twiggy-700">
              <Cpu className="h-3.5 w-3.5" />
              India AI Open Round 2 · Model Context Protocol (MCP)
            </div>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-charcoal-900 sm:text-5xl leading-[1.1]">
              Order food with AI that{" "}
              <span className="text-twiggy-600">actually respects</span> your diet & allergens.
            </h1>
            <p className="mt-5 text-base text-stone-600 leading-relaxed max-w-xl">
              Twiggy Genie pairs Google Gemini with a production Streamable HTTP MCP Server backed
              by 120 restaurants, 3,000 dishes, a centralized policy engine, cryptographic order
              confirmations, and live order tracking.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-twiggy-600 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-twiggy-700 transition"
              >
                Launch Genie Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-6 py-3 text-sm font-bold text-charcoal-900 hover:bg-stone-50 transition"
              >
                Try Demo Account
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-stone-200 pt-6">
              <div>
                <p className="text-2xl font-extrabold text-charcoal-900">120</p>
                <p className="text-xs text-stone-500">Seeded Restaurants</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-charcoal-900">3,000</p>
                <p className="text-xs text-stone-500">Policy-Indexed Dishes</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-twiggy-600">8 Tools</p>
                <p className="text-xs text-stone-500">Streamable HTTP MCP</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-stone-200 bg-charcoal-900 p-6 text-cream-50 shadow-2xl">
            <div className="flex items-center justify-between border-b border-charcoal-700 pb-3">
              <div className="flex items-center gap-2">
                <Bot className="h-5 w-5 text-twiggy-500" />
                <span className="text-sm font-bold">Genie MCP Session</span>
              </div>
              <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                Bearer Auth · Isolated
              </span>
            </div>
            <div className="mt-5 space-y-3 text-xs font-mono">
              <div className="rounded-xl bg-charcoal-800 p-3 text-amber-100">
                User: &quot;Find spicy vegetarian food under ₹300, no peanuts.&quot;
              </div>
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/40 p-3 text-emerald-200">
                → MCP call: search_restaurants(diet=&quot;veg&quot;, max_price=300, spice_level_min=3)
                <br />
                ✓ Excluded peanuts · Sanitized 8 prompt injections
              </div>
              <div className="rounded-xl bg-charcoal-800 p-3 text-stone-200">
                → MCP call: preview_order()
                <br />
                ✓ Issued confirmation_id: cfm_8xK2... (TTL 5m, single-use)
              </div>
              <div className="rounded-xl border border-twiggy-500/40 bg-twiggy-700/20 p-3 text-orange-100">
                → MCP call: place_order(confirmation_id)
                <br />
                ✓ Atomic DB transaction · Order PLACED → Live SSE
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-stone-200 bg-white py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center text-2xl font-extrabold text-charcoal-900">
            Built for Adversarial Security & Real MCP Clients
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: "Centralized Policy Engine",
                desc: "Allergen conflicts, unknown metadata (fail-closed), Jain/Veg/Egg diets, closed kitchens, and ₹2,000+ double confirmation enforced strictly in the backend.",
              },
              {
                icon: Lock,
                title: "Atomic Order Confirmation",
                desc: "preview_order issues a cryptographically random, expiring, cart-version-bound confirmation ID consumed atomically inside PostgreSQL transactions.",
              },
              {
                icon: Zap,
                title: "Same MCP Tools Everywhere",
                desc: "Genie, MCP Inspector, Claude Desktop, and Cursor all connect to the exact same 8 Bearer-authenticated Streamable HTTP tools.",
              },
            ].map((f) => (
              <div key={f.title} className="rounded-2xl border border-stone-200 bg-cream-50 p-6">
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-twiggy-100 text-twiggy-700">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-charcoal-900">{f.title}</h3>
                <p className="mt-2 text-sm text-stone-600">{f.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap justify-center gap-6 text-xs font-semibold text-stone-500">
            {["Prompt Injection Defense", "Hinglish + Voice Input", "Live SSE Order Tracking", "Group Ordering Links"].map((item) => (
              <span key={item} className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> {item}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
