/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        primary: {
          50: "#f0f7ff",
          100: "#e0effe",
          200: "#baddfd",
          300: "#83c4fc",
          400: "#44a6f9",
          500: "#0ea5e9",
          600: "#1e3a5f",
          700: "#192f4f",
          800: "#0f172a",
          900: "#0a0f1c",
        },
        success: "#10b981",
        warning: "#f59e0b",
        danger: "#ef4444",
        surface: {
          light: "#f8fafc",
          dark: "#1e293b",
        },
      },
      fontFamily: {
        sans: [
          'Noto Sans SC',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: "0 4px 20px -2px rgba(30, 58, 95, 0.1)",
        "card-hover": "0 8px 30px -4px rgba(30, 58, 95, 0.15)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "fade-in": "fadeIn 0.5s ease-out",
        "slide-up": "slideUp 0.4s ease-out",
        "count-up": "countUp 0.6s ease-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        countUp: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
