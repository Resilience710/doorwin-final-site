import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx,mdx}",
    "./components/**/*.{ts,tsx}",
    "./content/**/*.mdx",
  ],
  theme: {
    extend: {
      colors: {
        orange: {
          DEFAULT: "#FF6B2C",
          light: "#FF8F5E",
          dark: "#E85A1E",
        },
        navy: {
          DEFAULT: "#0D1B2A",
          light: "#1B2D45",
        },
        blue: {
          DEFAULT: "#3A86FF",
          light: "#5FA0FF",
        },
        teal: {
          DEFAULT: "#00C9A7",
        },
        cream: "#FFF8F2",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Space Grotesk", "system-ui", "sans-serif"],
      },
      borderRadius: {
        DEFAULT: "16px",
        sm: "10px",
        lg: "24px",
      },
      boxShadow: {
        DEFAULT: "0 4px 24px rgba(0,0,0,0.06)",
        lg: "0 12px 48px rgba(0,0,0,0.1)",
        orange: "0 8px 32px rgba(255,107,44,0.25)",
      },
      keyframes: {
        "float-phone": {
          "0%, 100%": {
            transform:
              "perspective(1000px) rotateY(-8deg) rotateX(2deg) translateY(0)",
          },
          "50%": {
            transform:
              "perspective(1000px) rotateY(-8deg) rotateX(2deg) translateY(-12px)",
          },
        },
        "float-badge": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        pulse: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.4" },
        },
        "map-pulse": {
          "0%, 100%": { opacity: "0.8", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.2)" },
        },
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "bar-grow": {
          "0%": { height: "0" },
        },
      },
      animation: {
        "float-phone": "float-phone 6s ease-in-out infinite",
        "float-badge": "float-badge 5s ease-in-out infinite",
        pulse: "pulse 2s infinite",
        "map-pulse": "map-pulse 3s infinite",
        "fade-in-up": "fade-in-up 0.6s ease forwards",
        "bar-grow": "bar-grow 1.5s ease-out forwards",
      },
    },
  },
  plugins: [],
};

export default config;
