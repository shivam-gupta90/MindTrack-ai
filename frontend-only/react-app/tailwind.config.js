/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#f6f5ef",
        ink: { DEFAULT: "#1b2a26", 2: "#3b4d47", muted: "#62736d" },
        line: { DEFAULT: "#e3e7df", strong: "#cfd6cc" },
        sage: { 50: "#eef6f0", 100: "#dceee2", 200: "#bfe0cb", 400: "#74b895", 500: "#4e9c77", 600: "#3c8764", 700: "#2b6b52", 900: "#17382d" },
        sky: { 50: "#eef4f9", 100: "#dde9f3", 300: "#a9c8e0", 500: "#5b8fb9", 700: "#365f83" },
        sand: { 50: "#fbf4e6", 500: "#c98a2b", 700: "#8a5a12" },
        rose: { 50: "#fbefee", 500: "#c0584f", 700: "#8f352e" },
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        sans: ["DM Sans", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(23,56,45,.05), 0 8px 24px -8px rgba(23,56,45,.10)",
        lift: "0 2px 4px rgba(23,56,45,.04), 0 24px 48px -16px rgba(23,56,45,.18)",
      },
      keyframes: {
        panelIn: { from: { opacity: 0, transform: "translateX(14px)" }, to: { opacity: 1, transform: "none" } },
        ripple: { "0%": { transform: "scale(.5)", opacity: 0.8 }, "100%": { transform: "scale(1.3)", opacity: 0 } },
        fadeUp: { from: { opacity: 0, transform: "translateY(12px)" }, to: { opacity: 1, transform: "none" } },
      },
      animation: {
        panel: "panelIn .4s cubic-bezier(.22,.61,.36,1)",
        ripple: "ripple 1.8s cubic-bezier(.22,.61,.36,1) infinite",
        fadeUp: ".6s cubic-bezier(.22,.61,.36,1) both fadeUp",
      },
    },
  },
  plugins: [],
};
