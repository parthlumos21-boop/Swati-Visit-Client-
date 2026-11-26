import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        swati: {
          navy: "#0F2557",
          blue: "#1E3A8A",
          sky: "#2563EB",
          accent: "#DC2626",
          darkred: "#991B1B",
          slate: "#F8FAFC",
          surface: "#F1F5F9",
          border: "#E2E8F0",
        },
      },
    },
  },
  plugins: [],
};

export default config;
