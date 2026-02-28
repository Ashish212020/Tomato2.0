/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        zomato: {
          red: '#E23744',
          gray: '#696969',
          lightGray: '#F8F8F8',
          dark: '#1C1C1C'
        }
      }
    },
  },
  plugins: [],
}
