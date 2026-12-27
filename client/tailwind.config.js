/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],

  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        heading: ["Manrope", "sans-serif"],
      },

      colors: {
        blue: {
          50: "#EFF3FF",
          100: "#DCE5FF",
          200: "#BDCEFF",
          300: "#91ACFF",
          400: "#6387F5",
          500: "#426BE8",
          600: "#3157D5",
          700: "#2846B4",
          800: "#243D91",
          900: "#14213D",
          950: "#101A30",
        },

        brand: {
          primary: "#3157D5",
          navy: "#14213D",
          teal: "#159A91",
          background: "#F7F9FC",
          muted: "#64748B",
        },
      },

      boxShadow: {
        card: "0 8px 30px rgba(20, 33, 61, 0.045)",
        elevated: "0 20px 60px rgba(20, 33, 61, 0.09)",
        brand: "0 8px 24px rgba(49, 87, 213, 0.20)",
      },

      borderRadius: {
        card: "20px",
        section: "28px",
      },
    },
  },

  plugins: [],
};