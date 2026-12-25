import React from "react";

interface BrandLogoProps {
  showTagline?: boolean;
  tone?: "dark" | "light";
  size?: "sm" | "md";
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  showTagline = false,
  tone = "dark",
  size = "md",
}) => {
  const iconBox = size === "sm" ? "h-8 w-8 rounded-lg" : "h-9 w-9 rounded-[10px]";
  const textColor = tone === "light" ? "text-cream" : "text-cocoa";
  const accentColor = tone === "light" ? "text-gold" : "text-terracotta";
  const subColor = tone === "light" ? "text-sand/85" : "text-caramel";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconBox} ${
          tone === "light"
            ? "bg-terracotta border border-gold/40 shadow-surface"
            : "bg-cocoa border border-caramel/40 shadow-surface"
        } flex items-center justify-center shrink-0`}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M5 13.5C5 9.634 8.134 6.5 12 6.5C15.866 6.5 19 9.634 19 13.5H5Z"
            fill="#F3E8D2"
          />
          <circle cx="12" cy="4.75" r="1.45" fill="#D5A84F" />
          <path
            d="M3.5 15.5H20.5"
            stroke="#F3E8D2"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M7.5 18.25H16.5"
            stroke="#D5A84F"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="leading-none">
        <div className={`font-display font-bold tracking-tight text-[16px] ${textColor}`}>
          Twiggy <span className={accentColor}>Genie</span>
        </div>
        {showTagline && (
          <div className={`text-[10px] font-semibold uppercase tracking-[0.09em] mt-0.5 ${subColor}`}>
            AI Food Concierge
          </div>
        )}
      </div>
    </div>
  );
};
