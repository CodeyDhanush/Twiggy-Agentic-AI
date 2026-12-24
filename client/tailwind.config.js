/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: {
          50: "#FAF8F5",
          100: "#F4EFE6",
          200: "#EBE2D3",
        },
        twiggy: {
          50: "#FFF5EB",
          100: "#FFE7D1",
          200: "#FFCAA0",
          400: "#FF9240",
          500: "#FC8019",
          600: "#EA580C",
          700: "#C2410C",
        },
        charcoal: {
          600: "#52525B",
          700: "#3F3F46",
          800: "#27272A",
          900: "#18181B",
          950: "#09090B",
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 4px 24px -6px rgba(24, 24, 27, 0.08)",
        card: "0 2px 12px -2px rgba(24, 24, 27, 0.06)",
        glow: "0 10px 30px -8px rgba(252, 128, 25, 0.35)",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
      },
      animation: {
        "fade-up": "fadeUp 0.4s ease-out both",
        float: "float 4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
