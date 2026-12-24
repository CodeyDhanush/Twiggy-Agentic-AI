import React from "react";
import { CartPanel } from "../components/CartPanel";

export const CartPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-xl px-5 py-8">
      <h1 className="font-serif text-4xl text-ink mb-5">Your bag</h1>
      <div className="rounded-lg border border-rule bg-white overflow-hidden min-h-[380px]">
        <CartPanel />
      </div>
    </div>
  );
};
