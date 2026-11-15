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
          950: '#FBFBFD',
          900: '#FFFFFF',
          800: '#F5F5F7',
          700: '#E8E8ED',
          600: '#D2D2D7',
          500: '#86868B',
          100: '#1D1D1F',
          50: '#6E6E73',
        },
        gold: {
          900: '#004F9E',
          800: '#005BB8',
          700: '#0066CC',
          600: '#0071E3',
          500: '#0077ED',
          400: '#2997FF',
          300: '#5EABFF',
          200: '#9DCAFF',
          100: '#D3E8FF',
          50: '#F0F7FF',
        },
      },
      fontFamily: {
        serif: ['-apple-system', 'BlinkMacSystemFont', 'SF Pro Display', 'Inter', 'sans-serif'],
        sans: ['-apple-system', 'BlinkMacSystemFont', 'SF Pro Text', 'Inter', 'sans-serif'],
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
