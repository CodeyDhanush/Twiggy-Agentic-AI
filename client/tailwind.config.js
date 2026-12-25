/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Core 4 anchor colors (exact user hexes)
        cocoa: {
          DEFAULT: "#622B14",
          950: "#35170B",
          900: "#4A200F",
          800: "#622B14",
          700: "#78371B",
          600: "#8B4424",
          200: "#D5B7A8",
          100: "#EAD8CE",
        },
        caramel: {
          DEFAULT: "#995F2F",
          800: "#734620",
          700: "#845127",
          600: "#995F2F",
          500: "#AF713D",
          200: "#DFC4AD",
          100: "#EFE1D3",
        },
        olive: {
          DEFAULT: "#978F66",
          900: "#4A4630",
          800: "#645E41",
          700: "#7D7652",
          600: "#978F66",
          400: "#B2AB87",
          300: "#C5BFA1",
          200: "#D8D3BC",
          100: "#E8E4D3",
        },
        sand: {
          DEFAULT: "#E4D6A9",
          light: "#ECE1BC",
          soft: "#EFE5C7",
          deep: "#D4C28E",
          border: "#C9B581",
        },
        // Complementary palette (exact user hexes)
        cream: {
          DEFAULT: "#F3E8D2",
          light: "#F8F0DF",
          deep: "#E9DAC0",
        },
        terracotta: {
          DEFAULT: "#C76B35",
          700: "#9D4E21",
          600: "#B35B28",
          500: "#C76B35",
          400: "#D68250",
          200: "#ECC5AC",
          100: "#F5E1D3",
        },
        espresso: {
          DEFAULT: "#3D241B",
          950: "#26150F",
          900: "#3D241B",
          800: "#4E3025",
          700: "#634135",
          600: "#785749",
          500: "#8E6E5F",
        },
        gold: {
          DEFAULT: "#D5A84F",
          700: "#9F782B",
          600: "#B98F3B",
          500: "#D5A84F",
          300: "#E4C482",
          200: "#EDD6A5",
          100: "#F6E9CC",
        },
        peach: {
          DEFAULT: "#EBC6A5",
          soft: "#F2D7BE",
          deep: "#DEB087",
        },
        border: {
          DEFAULT: "#C7B285",
          soft: "#D8C7A0",
          dark: "#7E4326",
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', "Georgia", "serif"],
        heading: ['"Plus Jakarta Sans"', "Inter", "system-ui", "sans-serif"],
        sans: ['"Inter"', "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        surface: "0 2px 6px rgba(61, 36, 27, 0.08), 0 8px 20px -8px rgba(61, 36, 27, 0.14)",
        elevated: "0 4px 12px rgba(61, 36, 27, 0.12), 0 18px 36px -14px rgba(98, 43, 20, 0.28)",
        modal: "0 28px 72px -18px rgba(38, 21, 15, 0.55)",
      },
    },
  },
  plugins: [],
};
