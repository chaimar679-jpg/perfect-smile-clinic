import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0B2B2B",
        teal: {
          50: "#EAF7F4",
          100: "#D2EFE8",
          200: "#A8DED2",
          300: "#74C7B7",
          400: "#3EAA98",
          500: "#1E8E7E",
          600: "#147167",
          700: "#115A53",
          800: "#104841",
          900: "#0D3B36",
        },
        gold: {
          300: "#E7CF9A",
          400: "#D9B76A",
          500: "#C9A24A",
          600: "#A98435",
        },
        cream: "#FBF8F3",
        mist: "#F1F7F5",
      },
      fontFamily: {
        sans: ["Cairo", "Tajawal", "system-ui", "sans-serif"],
        display: ["Cairo", "Tajawal", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 20px 60px -25px rgba(13, 59, 54, 0.35)",
        card: "0 10px 40px -20px rgba(13, 59, 54, 0.25)",
        glow: "0 0 0 1px rgba(201,162,74,.25), 0 18px 50px -20px rgba(20,113,103,.35)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
    },
  },
  plugins: [],
};

export default config;
