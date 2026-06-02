import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./data/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        travel: {
          ocean: "#0f766e",
          deep: "#12343b",
          sand: "#f6f1e7",
          sun: "#f59e0b"
        }
      },
      boxShadow: {
        soft: "0 14px 40px rgba(15, 118, 110, 0.12)"
      }
    }
  },
  plugins: []
};

export default config;
