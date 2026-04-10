/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        penguBg: "#0B0F1A",
        neonBlue: "#00AEEF"
      },
      boxShadow: {
        neon: "0 0 20px rgba(0, 174, 239, 0.45)",
        glass: "0 8px 40px rgba(6, 20, 44, 0.4)"
      }
    }
  },
  plugins: []
};
