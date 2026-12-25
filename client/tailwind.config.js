/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ivory: "#FAF8F3",
        forest: {
          50: "#EEF4F1",
          100: "#D8E5DF",
          200: "#B2CCC0",
          600: "#245446",
          700: "#1D463A",
          800: "#183D32",
          900: "#112B23",
        },
        charcoal: {
          DEFAULT: "#242722",
          50: "#F4F5F3",
          200: "#DADDD8",
          500: "#636860",
          600: "#4C5049",
          700: "#393C37",
          800: "#2D302B",
          900: "#242722",
        },
        tangerine: {
          50: "#FEF3EC",
          100: "#FBE8DA",
          200: "#F6CEB2",
          500: "#F47732",
          600: "#DF621F",
          700: "#B84D15",
        },
        sage: {
          50: "#F2F6F1",
          100: "#E8EFE7",
          200: "#D3E0D1",
          600: "#4F6B4B",
          700: "#3D5539",
        },
        peach: "#FBE8DA",
        border: "#E5E2D9",
      },
      fontFamily: {
        heading: ['"Plus Jakarta Sans"', "Inter", "system-ui", "sans-serif"],
        sans: ['"Inter"', "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        surface: "0 1px 2px rgba(36, 39, 34, 0.04), 0 4px 16px -4px rgba(36, 39, 34, 0.05)",
        elevated: "0 2px 6px rgba(36, 39, 34, 0.05), 0 12px 32px -12px rgba(24, 61, 50, 0.14)",
        modal: "0 24px 64px -16px rgba(24, 61, 50, 0.24)",
      },
    },
  },
  plugins: [],
};
