import type { Config } from "tailwindcss";

// Token values mirror docs/DESIGN_SYSTEM.md — swap these (or the CSS
// variables they reference in styles/globals.css) when real brand colors
// arrive; component code never hard-codes hex values.
const config: Config = {
  darkMode: ["class"],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--color-bg)",
        "bg-elevated": "var(--color-bg-elevated)",
        text: {
          primary: "var(--color-text-primary)",
          secondary: "var(--color-text-secondary)",
        },
        border: "var(--color-border)",
        accent: {
          DEFAULT: "var(--color-accent)",
          hover: "var(--color-accent-hover)",
        },
        featured: "var(--color-featured)",
        success: "var(--color-success)",
        warning: "var(--color-warning)",
        danger: "var(--color-danger)",
        cat: {
          education: "var(--cat-education)",
          experience: "var(--cat-experience)",
          research: "var(--cat-research)",
          project: "var(--cat-project)",
          leadership: "var(--cat-leadership)",
          achievement: "var(--cat-achievement)",
          certification: "var(--cat-certification)",
          volunteering: "var(--cat-volunteering)",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
        serif: ["var(--font-serif)", "serif"],
      },
      maxWidth: {
        content: "1280px",
        wide: "1440px",
      },
      transitionTimingFunction: {
        confident: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
