import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eff4ff",
          100: "#dbe6fe",
          400: "#60a5fa",
          500: "#3b82f6",
          600: "#2563eb",
          700: "#1e3a8a",
          900: "#172554",
          950: "#0f172a",
        },
      },
    },
  },
  plugins: [],
};

export default config;
