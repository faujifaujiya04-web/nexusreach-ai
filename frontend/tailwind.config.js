/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkBg: "#030014",
        darkCard: "rgba(10, 3, 38, 0.45)",
        glowPurple: "#a855f7",
        glowCyan: "#06b6d4",
        borderPurple: "rgba(168, 85, 247, 0.15)",
        borderCyan: "rgba(6, 182, 212, 0.15)",
      },
      fontFamily: {
        sans: ["Outfit", "Inter", "sans-serif"],
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
