import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#070707",
          900: "#0B0B0B",
          800: "#111111",
          700: "#1A1A1A",
          600: "#242424",
        },
        gold: {
          50: "#FFFBEB",
          100: "#FFF3C4",
          200: "#FFE68A",
          300: "#FFD24D",
          400: "#FFBE1A",
          500: "#F2A900",
          600: "#C98700",
          700: "#9A6700",
          800: "#6B4800",
          900: "#3D2B00"
        }
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(242,169,0,.25), 0 12px 60px rgba(242,169,0,.10)",
        soft: "0 10px 30px rgba(0,0,0,.35)"
      },
      backgroundImage: {
        "radial-gold": "radial-gradient(800px circle at var(--x, 30%) var(--y, 20%), rgba(242,169,0,.18), transparent 55%)",
        "grid": "linear-gradient(to right, rgba(255,255,255,.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.04) 1px, transparent 1px)"
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "0% 50%" },
          "100%": { backgroundPosition: "100% 50%" }
        }
      },
      animation: {
        shimmer: "shimmer 2.8s ease-in-out infinite"
      }
    },
  },
  plugins: [],
};

export default config;
