/** @type {import('tailwindcss').Config} */
export default {
    content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
    theme: {
      extend: {
        colors: {
          bg:    "#0b0f17",
          panel: "#121826",
          muted: "#8b99b2",
          text:  "#e6eefc",
          brand: "#6ea8fe",
          accent:"#22d3ee",
          danger:"#ff7070",
          ok:    "#22c55e",
          card:  "#0f1625",
        },
      },
    },
    plugins: [],
  }
  