/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        // LifeOS Smoky Black & Electric Cyan Design System
        dark: {
          50: '#FFFFFF',
          100: '#E8EAEB',
          200: '#C5C6C7',
          300: '#A1A5A8',
          400: '#7B838B',
          500: '#3D4856',
          600: '#2A3441',
          700: '#1F2833',
          800: '#141920',
          900: '#0E1117',
          950: '#0B0C10',
        },
        accent: {
          DEFAULT: '#66FCF1',
          50: '#f0fffe',
          100: '#d4fffb',
          200: '#a8fdf7',
          300: '#7cfdf4',
          400: '#66FCF1',
          500: '#66FCF1',
          600: '#45A29E',
          700: '#327b78',
          800: '#1F2833',
          900: '#0B0C10',
        },
        gray: {
          50: '#FFFFFF',
          100: '#F2F3F4',
          200: '#C5C6C7',
          300: '#AEB2B5',
          400: '#8F969C',
          500: '#6C757D',
          600: '#3D4856',
          700: '#2A3441',
          800: '#1F2833',
          900: '#0E1117',
          950: '#0B0C10',
        },
      },
      boxShadow: {
        cyan: '0 0 20px rgba(102, 252, 241, 0.14)',
        'cyan-sm': '0 0 12px rgba(102, 252, 241, 0.12)',
      },
    },
  },
  plugins: [],
};
