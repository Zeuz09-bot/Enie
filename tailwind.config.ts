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
        canvas: "var(--bg-canvas)",
        surface: "var(--bg-surface)",
        "card-light": "var(--bg-card-light)",
        border: "var(--border-subtle)",
        "border-announcement": "var(--border-announcement)",
        ink: "var(--text-primary)",
        muted: "var(--text-muted)",
        "ink-dark": "var(--text-on-light)",
        "muted-dark": "var(--text-muted-on-light)",
        accent: "var(--accent)",
        "accent-hover": "var(--accent-hover)",
        "badge-new": "var(--badge-new)",
        "badge-sale": "var(--badge-sale)",
      },
      fontFamily: {
        sans: ["var(--font-poppins)", "sans-serif"],
        script: ["var(--font-yellowtail)", "cursive"],
      },
      maxWidth: {
        container: "1096px",
      },
      borderRadius: {
        card: "10px",
      },
    },
  },
  plugins: [],
};

export default config;
