
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        background: "#090B12",
        surface: "#111521",
        "surface-light": "#191F2D",
        primary: "#8B5CF6",
        accent: "#A78BFA",
        muted: "#8B93A7"
      },
      fontFamily: {
        sans: ["Arial", "sans-serif"]
      },
      boxShadow: {
        glow: "0 0 40px rgba(139, 92, 246, 0.18)"
      }
    }
  },
  plugins: []
};

export default config;
