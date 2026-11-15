/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        midnight: {
          950: '#040d1a',
          900: '#07172c',
          800: '#0B2545',
          700: '#133966',
          600: '#1c4d87',
          500: '#2763ab',
          100: '#e5eef9',
          50: '#f2f7fc',
        },
        gold: {
          900: '#5c481e',
          800: '#85692b',
          700: '#9d7c33',
          600: '#B59449',
          500: '#c7a75c',
          400: '#d8bd78',
          300: '#e5d19c',
          200: '#f1e5c4',
          100: '#f9f5e9',
          50: '#fdfcf7',
        },
      },
      fontFamily: {
        serif: ['Cinzel', 'Playfair Display', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'gold-glow': '0 0 25px -5px rgba(181, 148, 73, 0.3)',
        'midnight-deep': '0 20px 40px -15px rgba(11, 37, 69, 0.4)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        }
      }
    },
  },
  plugins: [],
};
