import React from "react";
import { CartPanel } from "../components/CartPanel";

export const CartPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-extrabold text-charcoal-900 mb-4">Your Cart</h1>
      <div className="rounded-3xl border border-stone-200 bg-white shadow-sm overflow-hidden min-h-[420px]">
        <CartPanel />
      </div>
    </div>
  );
};
