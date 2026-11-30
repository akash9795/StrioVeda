import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          rose: "#A85568",       // Refined dusty rose-plum accent
          pink: "#C97A8B",       // Soft antique blush
          blush: "#F7ECEE",      // Muted rose-tinted surface
          lavender: "#6D5A88",   // Smoky botanical lavender
          lilac: "#F1ECF7",      // Soft mist lavender surface
          cream: "#FAF6F0",      // Warm ivory linen canvas
          linen: "#F2EAE0",      // Deeper warm sand section tint
          sage: "#2D4F3E",       // Signature deep botanical sage
          mint: "#E6EFE9",       // Soft eucalyptus tint
          ink: "#221E20",        // Rich warm espresso ink
          muted: "#625B5E",      // Warm taupe body copy
        },
      },
      fontFamily: {
        sans: ["var(--font-plus-jakarta)", "system-ui", "sans-serif"],
        display: ["var(--font-fraunces)", "Georgia", "serif"],
      },
      boxShadow: {
        wellness: "0 20px 50px rgba(45, 79, 62, 0.08)",
        card: "0 8px 28px rgba(34, 30, 32, 0.05)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
    },
  },
  plugins: [],
};

export default config;
