/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        civic: {
          50: '#eef4ff',
          100: '#dfe9fe',
          200: '#c7d8fd',
          300: '#a3bdfb',
          400: '#7a9af7',
          500: '#5578f0',
          600: '#3956e3',
          700: '#2f43c9',
          800: '#2b39a2',
          900: '#293580',
          950: '#1c2350',
        },
      },
      boxShadow: {
        soft: '0 1px 2px 0 rgb(0 0 0 / 0.04), 0 1px 3px 0 rgb(0 0 0 / 0.06)',
        card: '0 2px 8px -2px rgb(0 0 0 / 0.08), 0 1px 2px -1px rgb(0 0 0 / 0.04)',
      },
      keyframes: {
        'count-up': {
          '0%': { opacity: 0, transform: 'translateY(6px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
      animation: {
        'count-up': 'count-up 0.5s ease-out',
      },
    },
  },
  plugins: [],
}
