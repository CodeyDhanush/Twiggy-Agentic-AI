/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F6F4F0",
        rule: "#E5E0D8",
        ink: {
          DEFAULT: "#161513",
          muted: "#6B655D",
          soft: "#8F887F",
        },
        chili: {
          50: "#FDF3EF",
          100: "#FAE3D9",
          500: "#C8421B",
          600: "#AC3614",
          700: "#8F2B0F",
        },
        leaf: {
          50: "#EFF8F3",
          100: "#D5EFE0",
          600: "#1A7F4B",
          700: "#14633A",
        },
        // Back-compat aliases for any remaining class names
        cream: {
          50: "#F6F4F0",
          100: "#EEEAE2",
          200: "#E5E0D8",
        },
        twiggy: {
          50: "#FDF3EF",
          100: "#FAE3D9",
          200: "#F1C4B0",
          400: "#D95D38",
          500: "#C8421B",
          600: "#AC3614",
          700: "#8F2B0F",
        },
        charcoal: {
          600: "#57524C",
          700: "#3D3A35",
          800: "#262421",
          900: "#161513",
          950: "#0F0E0D",
        },
      },
      fontFamily: {
        sans: ['"Inter"', "system-ui", "-apple-system", "sans-serif"],
        serif: ['"Instrument Serif"', "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};
