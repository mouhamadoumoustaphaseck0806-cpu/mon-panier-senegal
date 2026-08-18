/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        senegal: {
          green: {
            DEFAULT: "#00853F",
            50: "#f0fdf4",
            100: "#dcfce7",
            200: "#bbf7d0",
            500: "#00853F",
            600: "#007035",
            700: "#005a2b",
            800: "#004722",
            900: "#00381b",
          },
          yellow: {
            DEFAULT: "#FDEF42",
            50: "#fefce8",
            100: "#fef9c3",
            400: "#FDEF42",
            500: "#eab308",
            600: "#ca8a04",
          },
          red: {
            DEFAULT: "#E31B23",
            50: "#fef2f2",
            100: "#fee2e2",
            500: "#E31B23",
            600: "#c7161d",
            700: "#991b1b",
          },
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
      },
    },
  },
  plugins: [],
};
