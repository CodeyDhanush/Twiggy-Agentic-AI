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
import { useLanguage } from "../context/LanguageContext";
import { CartPanel } from "./CartPanel";
import { DietBadge } from "./DietBadge";
import { LanguageSelector } from "./LanguageSelector";
import { BrandLogo } from "./ui/BrandLogo";

const NAV_ITEMS = [
  { to: "/app", labelKey: "navGenie" as const, icon: Sparkles },
  { to: "/discover", labelKey: "navExplore" as const, icon: Compass },
  { to: "/orders", labelKey: "navOrders" as const, icon: Package },
  { to: "/profile", labelKey: "navProfile" as const, icon: UserIcon },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, cart, logout } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const isChatRoute = location.pathname.startsWith("/app");

  const initials = user?.name
    ? user.name
        .split(/\s+/)
        .slice(0, 2)
        .map((n) => n[0]?.toUpperCase() ?? "")
        .join("")
    : "U";

  return (
    <div className="min-h-screen texture-sand flex flex-col text-espresso">
      {/* Global Navigation: Warm Cream surface with Deep Cocoa brand & Caramel hovers */}
      <header className="sticky top-0 z-30 border-b border-border bg-cream/95 backdrop-blur-md shadow-sm">
        <div className="mx-auto flex h-14 md:h-16 max-w-[1600px] items-center justify-between px-3 sm:px-6 gap-2 sm:gap-4">
          <Link to="/app" className="shrink-0">
            <span className="sm:hidden">
              <BrandLogo size="sm" />
            </span>
            <span className="hidden sm:inline-flex">
              <BrandLogo showTagline />
            </span>
          </Link>

          <nav
            className="hidden md:flex items-center gap-1 rounded-xl bg-sand/75 p-1 border border-border-soft"
            aria-label="Main navigation"
          >
            {NAV_ITEMS.map(({ to, labelKey, icon: Icon }) => {
              const active = location.pathname.startsWith(to);
              return (
                <Link
                  key={to}
                  to={to}
                  className={`relative flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                    active ? "text-cream" : "text-cocoa hover:text-caramel"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-cocoa shadow-surface"
                    />
                  )}
                  <Icon className="h-4 w-4 relative z-10" />
                  <span className="relative z-10">{t(labelKey)}</span>
                </Link>
              );
            })}
          </nav>

          {user && (
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              <LanguageSelector />

              <Link
                to="/profile"
                className="hidden xl:inline-flex items-center gap-2 rounded-lg border border-border bg-sand/80 px-3 py-1.5 text-xs text-espresso hover:border-caramel hover:bg-peach-soft transition"
              >
                <MapPin className="h-3.5 w-3.5 text-cocoa" />
                <span className="font-semibold text-cocoa">{user.city}</span>
                <span className="text-caramel/50">|</span>
                <DietBadge diet={user.diet} />
              </Link>

              <button
                type="button"
                onClick={() => setCartDrawerOpen(true)}
                className="relative inline-flex items-center gap-2 rounded-lg border border-caramel/40 bg-sand px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-cocoa hover:bg-caramel hover:text-cream transition group"
                aria-label="Open shopping cart"
              >
                <ShoppingBag className="h-4 w-4 text-cocoa group-hover:text-gold transition-colors" />
                <span className="hidden sm:inline tabular-nums">
                  {cart && cart.item_count > 0 ? `₹${cart.total}` : t("navCart")}
                </span>
                <AnimatePresence>
                  {cart && cart.item_count > 0 && (
                    <motion.span
                      key={cart.item_count}
                      initial={{ scale: 0.7 }}
                      animate={{ scale: 1 }}
                      className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-bold text-cream tabular-nums shadow-sm"
                    >
                      {cart.item_count}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              <Link
                to="/profile"
                title={user.name}
                className="hidden sm:flex h-8 w-8 items-center justify-center rounded-full bg-cocoa border border-gold/50 text-[11px] font-bold text-cream hover:bg-caramel transition"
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
                className="flex h-8 w-8 items-center justify-center rounded-lg text-cocoa hover:bg-caramel/20 hover:text-espresso transition"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </header>

      <main className={`flex-1 ${isChatRoute ? "" : "main-mobile-pad"}`}>{children}</main>

      {/* Mobile Bottom Navigation: Fixed above Android gesture bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-caramel/40 bg-espresso flex justify-around pt-1.5 mobile-bottom-nav shadow-[0_-4px_16px_rgba(38,21,15,0.28)]"
      >
        {NAV_ITEMS.map(({ to, labelKey, icon: Icon }) => {
          const active = location.pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-semibold px-3 py-1 rounded-lg transition ${
                active ? "text-cream bg-caramel" : "text-sand/80"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t(labelKey)}
            </Link>
          );
        })}
      </nav>

      {/* Slide-Over Cart Drawer */}
      <AnimatePresence>
        {cartDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartDrawerOpen(false)}
              className="absolute inset-0 bg-espresso-950/60 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              className="relative w-full max-w-sm bg-sand h-full shadow-modal flex flex-col border-l border-caramel/40"
            >
              <div className="flex items-center justify-between px-5 py-3 bg-cocoa text-cream border-b border-caramel/40">
                <span className="text-xs font-bold uppercase tracking-wider text-gold">
                  {t("navYourBag")}
                </span>
                <button
                  type="button"
                  onClick={() => setCartDrawerOpen(false)}
                  aria-label="Close cart drawer"
                  className="p-1.5 rounded-lg text-sand hover:bg-caramel hover:text-cream"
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
