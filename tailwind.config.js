/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        ibadan: {
          yellow: "#FBBF24", // Ibadan bus roof & hood yellow
          amber: "#D97706",
          red: "#991B1B",    // Ibadan bus body deep terracotta maroon
          crimson: "#7F1D1D",
        },
      },
    },
  },
  plugins: [],
};