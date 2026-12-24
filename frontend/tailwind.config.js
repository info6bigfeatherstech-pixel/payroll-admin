/** @type {import('tailwindcss').Config} */

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],

  theme: {
    extend: {
      colors: {
        primary: "rgb(var(--color-primary-rgb) / <alpha-value>)",
        "primary-dark": "var(--color-primary-hover)",
        white: "rgb(var(--color-surface-rgb) / <alpha-value>)",
        sidebar: "var(--color-sidebar)",
        background: "var(--color-workspace)",
        blue: {
          50: "rgb(var(--color-surface-secondary-rgb) / <alpha-value>)", 100: "rgb(var(--color-surface-secondary-rgb) / <alpha-value>)",
          200: "rgb(var(--color-border-rgb) / <alpha-value>)", 300: "rgb(var(--color-border-rgb) / <alpha-value>)",
          400: "rgb(var(--color-accent-rgb) / <alpha-value>)", 500: "rgb(var(--color-accent-rgb) / <alpha-value>)",
          600: "rgb(var(--color-accent-dark-rgb) / <alpha-value>)", 700: "rgb(var(--color-accent-dark-rgb) / <alpha-value>)",
          800: "rgb(var(--color-primary-rgb) / <alpha-value>)", 900: "rgb(var(--color-primary-rgb) / <alpha-value>)",
        },
        indigo: {
          50: "rgb(var(--color-surface-secondary-rgb) / <alpha-value>)", 100: "rgb(var(--color-surface-secondary-rgb) / <alpha-value>)",
          200: "rgb(var(--color-border-rgb) / <alpha-value>)", 300: "rgb(var(--color-border-rgb) / <alpha-value>)",
          400: "rgb(var(--color-accent-rgb) / <alpha-value>)", 500: "rgb(var(--color-accent-rgb) / <alpha-value>)",
          600: "rgb(var(--color-accent-dark-rgb) / <alpha-value>)", 700: "rgb(var(--color-accent-dark-rgb) / <alpha-value>)",
          800: "rgb(var(--color-primary-rgb) / <alpha-value>)", 900: "rgb(var(--color-primary-rgb) / <alpha-value>)",
        },
        slate: {
          50: "rgb(var(--color-surface-secondary-rgb) / <alpha-value>)", 100: "rgb(var(--color-border-rgb) / <alpha-value>)",
          200: "rgb(var(--color-border-rgb) / <alpha-value>)", 300: "var(--color-border-hover)",
          400: "var(--color-text-light)", 500: "var(--color-text-muted)",
          600: "var(--color-text-secondary)", 700: "var(--color-text-secondary)",
          800: "var(--color-text-primary)", 900: "var(--color-text-primary)",
          950: "rgb(var(--color-primary-rgb) / <alpha-value>)",
        },
        gray: {
          50: "rgb(var(--color-surface-secondary-rgb) / <alpha-value>)", 100: "rgb(var(--color-border-rgb) / <alpha-value>)",
          200: "rgb(var(--color-border-rgb) / <alpha-value>)", 300: "var(--color-border-hover)",
          400: "var(--color-text-light)", 500: "var(--color-text-muted)",
          600: "var(--color-text-secondary)", 700: "var(--color-text-secondary)",
          800: "var(--color-text-primary)", 900: "var(--color-text-primary)",
        },
      },
    },
  },

  plugins: [],
};
