/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
      },
      colors: {
        forest: {
          50: "#f2fbf5",
          100: "#e1f6e8",
          200: "#c3ecd2",
          300: "#94dcaf",
          400: "#5cc485",
          500: "#34a864",
          600: "#24884f",
          700: "#1f6c41",
          800: "#1c5636",
          900: "#18472e",
          950: "#0c2719",
        },
      },
    },
  },
  plugins: [],
};
