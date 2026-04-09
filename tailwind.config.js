/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: {
          night: "#07120c",
          deep: "#0d1f17",
          dark: "#1b4332",
          DEFAULT: "#2d6a4f",
          light: "#95d5b2",
        },
        gold: {
          DEFAULT: "#d4a017",
          light: "#ffd76a",
          pale: "#fff3b0",
          dark: "#b8860b",
        },
      },
      fontFamily: {
        arabic: ['"Tajawal"', '"Cairo"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        gold: "0 0 30px rgba(212,160,23,0.35)",
      },
    },
  },
  plugins: [],
};
