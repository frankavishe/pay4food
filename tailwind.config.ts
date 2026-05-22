import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        charcoal: "#171717",
        tomato: "#E5483F",
        basil: "#2F7D55",
        maize: "#F4C95D",
        cream: "#FFF9ED"
      },
      boxShadow: {
        panel: "0 18px 50px rgba(23, 23, 23, 0.12)"
      }
    }
  },
  plugins: []
};

export default config;
