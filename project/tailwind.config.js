/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        mint: {
          50: '#f0fdf9',
          100: '#ccfbef',
          200: '#9df7e3',
          300: '#67efd3',
          400: '#34d4bb',
          500: '#1ab89f',
          600: '#139584',
          700: '#157769',
          800: '#175e55',
          900: '#194d47',
        },
        lavender: {
          50: '#faf9ff',
          100: '#f2efff',
          200: '#e8e2ff',
          300: '#d4c7ff',
          400: '#b9a1ff',
          500: '#9b73ff',
          600: '#8b5cf7',
          700: '#7c3aed',
          800: '#6b21e3',
          900: '#5b21b6',
        },
        peach: {
          50: '#fef7ed',
          100: '#fdedd5',
          200: '#fbd7aa',
          300: '#f8bb74',
          400: '#f59e3c',
          500: '#f2841f',
          600: '#e36b0a',
          700: '#bc530a',
          800: '#964210',
          900: '#793811',
        }
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};