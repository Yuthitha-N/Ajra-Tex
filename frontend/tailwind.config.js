/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          DEFAULT: '#000000',
          navy: '#001f3f',
          card: '#001a35',
        },
        accent: {
          cyan: '#00ffff',
          blue: '#007bff',
          emerald: '#10b981',
        }
      },
      backgroundImage: {
        'gradient-dark': 'linear-gradient(to bottom, #000000, #001f3f)',
      }
    },
  },
  plugins: [],
}
