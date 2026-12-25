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
  const textColor = tone === "light" ? "text-white" : "text-charcoal";
  const subColor = tone === "light" ? "text-forest-200" : "text-charcoal-500";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconBox} ${
          tone === "light" ? "bg-white/15 border border-white/20" : "bg-forest-800"
        } flex items-center justify-center shrink-0`}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M5 13.5C5 9.634 8.134 6.5 12 6.5C15.866 6.5 19 9.634 19 13.5H5Z"
            fill="#FAF8F3"
          />
          <circle cx="12" cy="4.75" r="1.4" fill="#F47732" />
          <path
            d="M3.5 15.5H20.5"
            stroke="#FAF8F3"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M7.5 18.25H16.5"
            stroke="#F47732"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="leading-none">
        <div className={`font-heading font-bold tracking-tight text-[15px] ${textColor}`}>
          Twiggy <span className={tone === "light" ? "text-[#F8B690]" : "text-tangerine-500"}>Genie</span>
        </div>
        {showTagline && (
          <div className={`text-[10px] font-medium tracking-wide mt-0.5 ${subColor}`}>
            AI Food Concierge
          </div>
        )}
      </div>
    </div>
  );
};
