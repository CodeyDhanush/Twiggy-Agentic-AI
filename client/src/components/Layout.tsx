import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Compass,
  LogOut,
  PackageCheck,
  Shield,
  ShoppingCart,
  Sparkles,
  UserCircle2,
  Users,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { DietBadge } from "./DietBadge";

const NAV_ITEMS = [
  { to: "/app", label: "Genie AI", icon: Sparkles },
  { to: "/discover", label: "Discover", icon: Compass },
  { to: "/cart", label: "Cart", icon: ShoppingCart },
  { to: "/orders", label: "Orders", icon: PackageCheck },
  { to: "/profile", label: "Profile", icon: UserCircle2 },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, cart, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-cream-50 flex flex-col">
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between px-4 gap-4">
          <Link to="/app" className="flex items-center gap-2 shrink-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-twiggy-500 to-twiggy-700 text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <span className="font-extrabold tracking-tight text-charcoal-900">Twiggy</span>{" "}
              <span className="font-extrabold tracking-tight text-twiggy-600">Genie</span>
              <p className="text-[10px] font-medium text-stone-500 -mt-0.5">MCP Food Platform</p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
              const active = location.pathname.startsWith(to);
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-twiggy-50 text-twiggy-700 border border-twiggy-200"
                      : "text-stone-600 hover:bg-stone-100 hover:text-charcoal-900"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                  {to === "/cart" && cart && cart.item_count > 0 && (
                    <span className="ml-0.5 rounded-full bg-twiggy-600 px-1.5 text-[10px] text-white">
                      {cart.item_count}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {user && (
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="hidden sm:flex items-center gap-2 rounded-xl border border-stone-200 bg-cream-50 px-2.5 py-1">
                <DietBadge diet={user.diet} />
                <span className="text-xs font-medium text-stone-600">{user.city}</span>
                {user.allergens.length > 0 && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-red-700 bg-red-50 rounded px-1.5 py-0.5">
                    <Shield className="h-2.5 w-2.5" /> No {user.allergens.join(", ")}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
                className="flex items-center gap-1 rounded-xl border border-stone-200 px-2.5 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-100"
                title="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          )}
        </div>
      </header>
      <main className="flex-1">{children}</main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden sticky bottom-0 z-30 border-t border-stone-200 bg-white flex justify-around py-2">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const active = location.pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-semibold ${
                active ? "text-twiggy-600" : "text-stone-500"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
        <Link
          to="/group/demo"
          className="flex flex-col items-center gap-0.5 text-[10px] font-semibold text-stone-500"
        >
          <Users className="h-4 w-4" />
          Group
        </Link>
      </nav>
    </div>
  );
};
