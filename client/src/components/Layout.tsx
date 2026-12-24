import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Compass,
  LogOut,
  MapPin,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  UserCircle2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { DietBadge } from "./DietBadge";

const NAV_ITEMS = [
  { to: "/app", label: "Genie", icon: Sparkles },
  { to: "/discover", label: "Explore", icon: Compass },
  { to: "/orders", label: "Orders", icon: PackageCheck },
  { to: "/profile", label: "Profile", icon: UserCircle2 },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, cart, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-cream-50 flex flex-col">
      <header className="sticky top-0 z-30 border-b border-zinc-200/70 glass">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4 sm:px-6 gap-4">
          <div className="flex items-center gap-5">
            <Link to="/app" className="flex items-center gap-2.5 shrink-0 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-twiggy-400 to-twiggy-600 text-white shadow-glow transition group-hover:scale-105">
                <Sparkles className="h-4.5 w-4.5" />
              </div>
              <div className="leading-none">
                <span className="text-base font-extrabold tracking-tight text-charcoal-900">
                  twiggy{" "}
                </span>
                <span className="text-base font-extrabold tracking-tight text-twiggy-500">
                  genie
                </span>
                <p className="text-[10px] font-medium text-zinc-400 mt-0.5">
                  AI Food Concierge
                </p>
              </div>
            </Link>

            {user && (
              <Link
                to="/profile"
                className="hidden lg:inline-flex items-center gap-1.5 rounded-full bg-cream-100 hover:bg-cream-200/70 px-3 py-1.5 text-xs font-semibold text-charcoal-800 transition"
                title="Change city or delivery address"
              >
                <MapPin className="h-3.5 w-3.5 text-twiggy-500" />
                <span>{user.city}</span>
                <span className="text-zinc-300">•</span>
                <DietBadge diet={user.diet} compact />
                <span className="capitalize text-zinc-600">{user.diet}</span>
              </Link>
            )}
          </div>

          <nav className="hidden md:flex items-center gap-1 rounded-full border border-zinc-200/80 bg-white/90 p-1 shadow-sm">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
              const active = location.pathname.startsWith(to);
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-charcoal-900 text-white shadow-sm"
                      : "text-zinc-600 hover:text-charcoal-900 hover:bg-zinc-100"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </Link>
              );
            })}
          </nav>

          {user && (
            <div className="flex items-center gap-2.5 shrink-0">
              {user.allergens.length > 0 && (
                <span className="hidden xl:inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Blocking {user.allergens.join(", ")}
                </span>
              )}

              <Link
                to="/cart"
                className={`relative inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold transition shadow-sm ${
                  cart && cart.item_count > 0
                    ? "bg-twiggy-500 text-white hover:bg-twiggy-600 shadow-glow"
                    : "bg-white border border-zinc-200 text-charcoal-800 hover:bg-zinc-50"
                }`}
              >
                <ShoppingBag className="h-4 w-4" />
                <span className="hidden sm:inline">
                  {cart && cart.item_count > 0 ? `₹${cart.total}` : "Cart"}
                </span>
                {cart && cart.item_count > 0 && (
                  <span className="flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-white px-1 text-[10px] font-extrabold text-twiggy-600">
                    {cart.item_count}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-500 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1">{children}</main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden sticky bottom-0 z-30 border-t border-zinc-200 glass flex justify-around py-2 pb-safe">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const active = location.pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-semibold transition ${
                active ? "text-twiggy-600" : "text-zinc-500"
              }`}
            >
              <Icon className="h-4.5 w-4.5" />
              {label}
            </Link>
          );
        })}
        <Link
          to="/cart"
          className={`relative flex flex-col items-center gap-0.5 text-[10px] font-semibold ${
            location.pathname === "/cart" ? "text-twiggy-600" : "text-zinc-500"
          }`}
        >
          <ShoppingBag className="h-4.5 w-4.5" />
          Cart
          {cart && cart.item_count > 0 && (
            <span className="absolute -top-1 right-0 h-3.5 min-w-[14px] rounded-full bg-twiggy-500 px-1 text-[9px] font-bold text-white flex items-center justify-center">
              {cart.item_count}
            </span>
          )}
        </Link>
      </nav>
    </div>
  );
};
