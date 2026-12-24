import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LogOut, MapPin, ShoppingBag } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { DietBadge } from "./DietBadge";

const NAV_ITEMS = [
  { to: "/app", label: "Order" },
  { to: "/discover", label: "Kitchens" },
  { to: "/orders", label: "Orders" },
  { to: "/profile", label: "Profile" },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, cart, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-paper flex flex-col text-ink">
      <header className="sticky top-0 z-30 border-b border-rule bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-4 sm:px-6 gap-4">
          <div className="flex items-center gap-6">
            <Link to="/app" className="text-[17px] font-bold tracking-tight text-ink shrink-0">
              Twiggy <span className="text-chili-500">Genie</span>
            </Link>

            <nav className="hidden md:flex items-center gap-5">
              {NAV_ITEMS.map(({ to, label }) => {
                const active = location.pathname.startsWith(to);
                return (
                  <Link
                    key={to}
                    to={to}
                    className={`relative py-4 text-[13px] font-medium transition ${
                      active ? "text-ink font-semibold" : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    {label}
                    {active && (
                      <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-chili-500" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {user && (
            <div className="flex items-center gap-3 shrink-0">
              <Link
                to="/profile"
                className="hidden sm:inline-flex items-center gap-2 text-xs text-ink-muted hover:text-ink transition"
              >
                <MapPin className="h-3.5 w-3.5 text-chili-500" />
                <span className="font-medium text-ink">{user.city}</span>
                <span className="text-rule">|</span>
                <DietBadge diet={user.diet} />
              </Link>

              <Link
                to="/cart"
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition border ${
                  cart && cart.item_count > 0
                    ? "bg-chili-500 border-chili-500 text-white hover:bg-chili-600"
                    : "bg-white border-rule text-ink hover:bg-paper"
                }`}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>
                  {cart && cart.item_count > 0
                    ? `${cart.item_count} · ₹${cart.total}`
                    : "Bag"}
                </span>
              </Link>

              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
                className="p-1.5 text-ink-muted hover:text-ink rounded-md hover:bg-paper transition"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1">{children}</main>

      {/* Mobile bottom tabs */}
      <nav className="md:hidden sticky bottom-0 z-30 border-t border-rule bg-white flex justify-around py-2.5">
        {NAV_ITEMS.map(({ to, label }) => {
          const active = location.pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={`text-[11px] font-semibold ${
                active ? "text-chili-500" : "text-ink-muted"
              }`}
            >
              {label}
            </Link>
          );
        })}
        <Link
          to="/cart"
          className={`text-[11px] font-semibold ${
            location.pathname === "/cart" ? "text-chili-500" : "text-ink-muted"
          }`}
        >
          Bag{cart && cart.item_count > 0 ? ` (${cart.item_count})` : ""}
        </Link>
      </nav>
    </div>
  );
};
