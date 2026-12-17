import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#25212A",
        brand: {
          50: "#FDF5FA",
          100: "#F9EAF4",
          200: "#F2D4E8",
          300: "#E8B3D6",
          400: "#D96BB8",
          500: "#C72A9D",
          600: "#B12589",
          700: "#8F1E6F",
          800: "#6E1856",
          900: "#4A103A",
        },
        gold: {
          300: "#F2D4E8",
          400: "#D96BB8",
          500: "#C72A9D",
          600: "#8F1E6F",
        },
        cream: "#FFFFFF",
        mist: "#F9EAF4",
      },
      fontFamily: {
        sans: ["Cairo", "Manrope", "system-ui", "sans-serif"],
        display: ["Cairo", "Manrope", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 20px 60px -25px rgba(199, 42, 157, 0.25)",
        card: "0 10px 40px -20px rgba(37, 33, 42, 0.12)",
        glow: "0 0 0 1px rgba(199,42,157,.18), 0 18px 50px -20px rgba(199,42,157,.30)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
    },
  },
  plugins: [],
};

export default config;
