import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // CareBusiness brand — vibrant, colourful palette matching the mountain logo
        CareBusiness: {
          50: "#eef6ff",
          100: "#d9ecff",
          200: "#bcdcff",
          300: "#8ec6ff",
          400: "#59a5ff",
          500: "#2979d6",   // Primary blue (matches logo mountain)
          600: "#1e65b8",
          700: "#1a5296",
          800: "#1b4578",
          900: "#1c3a64",
          950: "#142542",
        },
        navy: {
          50: "#f2f5f9",
          100: "#e4eaf2",
          200: "#c5d3e5",
          300: "#95b1cf",
          400: "#5e8ab5",
          500: "#3d6d9c",
          600: "#2d5683",
          700: "#1a237e",   // Deep navy from logo text
          800: "#1a1f5c",
          900: "#161a4a",
          950: "#0e1133",
        },
        gold: {
          300: "#fbbf24",
          400: "#f59e0b",   // Warm amber from logo peak
          500: "#d97706",
          600: "#b45309",
        },
        sunset: {
          400: "#fb923c",
          500: "#f97316",   // Orange from logo
          600: "#ea580c",
        },
        peak: {
          400: "#f87171",
          500: "#ef4444",   // Red from logo top
          600: "#dc2626",
        },
        care: {
          400: "#4ade80",
          500: "#22c55e",   // Green from logo hands
          600: "#16a34a",
        },
      },
      fontFamily: {
        display: ["var(--font-playfair)", "Georgia", "serif"],
        body: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      maxWidth: {
        site: "90rem", // 1440px
        "site-wide": "96rem", // 1536px
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
};

export default config;
