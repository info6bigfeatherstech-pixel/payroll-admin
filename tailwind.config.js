/** @type {import('tailwindcss').Config} */

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],

  theme: {
    extend: {
      colors: {
        primary: "#2563EB",
        sidebar: "#172033",
        background: "#F8FAFC",
      },
    },
  },

  plugins: [],
};