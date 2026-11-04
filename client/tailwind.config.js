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
          50: '#f0f1f5',
          100: '#d0d3de',
          200: '#a1a7bd',
          300: '#727b9c',
          400: '#545e80',
          500: '#3d4663',
          600: '#2d3450',
          700: '#1e2438',
          800: '#161b2e',
          900: '#0f1322',
          950: '#090c16',
        },
        accent: {
          DEFAULT: '#6366f1',
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
        },
      },
    },
  },
  plugins: [],
};
