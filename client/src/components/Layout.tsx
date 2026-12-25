import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Compass,
  LogOut,
  MapPin,
  Package,
  ShoppingBag,
  Sparkles,
  User as UserIcon,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { CartPanel } from "./CartPanel";
import { DietBadge } from "./DietBadge";
import { BrandLogo } from "./ui/BrandLogo";

const NAV_ITEMS = [
  { to: "/app", label: "Genie", icon: Sparkles },
  { to: "/discover", label: "Explore", icon: Compass },
  { to: "/orders", label: "Orders", icon: Package },
  { to: "/profile", label: "Profile", icon: UserIcon },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, cart, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  const initials = user?.name
    ? user.name
        .split(/\s+/)
        .slice(0, 2)
        .map((n) => n[0]?.toUpperCase() ?? "")
        .join("")
    : "U";

  return (
    <div className="min-h-screen bg-ivory flex flex-col text-charcoal">
      <header className="sticky top-0 z-30 border-b border-border bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4 sm:px-6 gap-4">
          {/* Left: Brand */}
          <Link to="/app" className="shrink-0">
            <BrandLogo showTagline />
          </Link>

          {/* Center: Navigation with Framer Motion layoutId active indicator */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
              const active = location.pathname.startsWith(to);
              return (
                <Link
                  key={to}
                  to={to}
                  className={`relative flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[13px] font-medium transition-colors ${
                    active ? "text-forest-800 font-semibold" : "text-charcoal-500 hover:text-charcoal"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-sage-100"
                    />
                  )}
                  <Icon className="h-4 w-4 relative z-10" />
                  <span className="relative z-10">{label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: City, Diet, Cart, Avatar */}
          {user && (
            <div className="flex items-center gap-2.5 shrink-0">
              <Link
                to="/profile"
                className="hidden xl:inline-flex items-center gap-2 rounded-lg border border-border bg-ivory px-3 py-1.5 text-xs text-charcoal-600 hover:border-forest-200 transition"
              >
                <MapPin className="h-3.5 w-3.5 text-forest-700" />
                <span className="font-medium text-charcoal">{user.city}</span>
                <span className="text-border">|</span>
                <DietBadge diet={user.diet} />
              </Link>

              <button
                type="button"
                onClick={() => setCartDrawerOpen(true)}
                className="relative inline-flex items-center gap-2 rounded-lg border border-border bg-white px-3 py-1.5 text-xs font-medium text-charcoal hover:border-forest-200 hover:bg-sage-50 transition"
                aria-label="Open shopping cart"
              >
                <ShoppingBag className="h-4 w-4 text-forest-800" />
                <span className="hidden sm:inline tabular-nums">
                  {cart && cart.item_count > 0 ? `₹${cart.total}` : "Cart"}
                </span>
                <AnimatePresence>
                  {cart && cart.item_count > 0 && (
                    <motion.span
                      key={cart.item_count}
                      initial={{ scale: 0.7 }}
                      animate={{ scale: 1 }}
                      className="flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-tangerine-500 px-1 text-[10px] font-bold text-white tabular-nums"
                    >
                      {cart.item_count}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              <Link
                to="/profile"
                title={user.name}
                className="hidden sm:flex h-8 w-8 items-center justify-center rounded-full bg-forest-800 text-[11px] font-semibold text-white hover:bg-forest-700 transition"
              >
                {initials}
              </Link>

              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
                title="Sign out"
                aria-label="Sign out"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-charcoal-500 hover:bg-sage-100 hover:text-charcoal transition"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1">{children}</main>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden sticky bottom-0 z-30 border-t border-border bg-white/95 backdrop-blur flex justify-around py-2"
      >
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const active = location.pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-medium px-3 py-1 rounded-lg ${
                active ? "text-forest-800 bg-sage-100" : "text-charcoal-500"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Accessible Slide-Over Cart Drawer */}
      <AnimatePresence>
        {cartDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartDrawerOpen(false)}
              className="absolute inset-0 bg-forest-900/35 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              className="relative w-full max-w-sm bg-white h-full shadow-modal flex flex-col border-l border-border"
            >
              <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-ivory">
                <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                  Bag
                </span>
                <button
                  type="button"
                  onClick={() => setCartDrawerOpen(false)}
                  aria-label="Close cart drawer"
                  className="p-1.5 rounded-lg text-charcoal-500 hover:bg-sage-100 hover:text-charcoal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 min-h-0">
                <CartPanel onCheckoutSuccess={() => setCartDrawerOpen(false)} />
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
