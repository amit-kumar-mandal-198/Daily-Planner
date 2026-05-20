/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        void: '#05050f',
        emberVoid: '#0a0705',
        emberEmpty: '#1a1208',
        emberMissed: '#2a2d35',
        emberLow: '#7c2d00',
        emberMid: '#e85d04',
        emberHigh: '#ffba08',
        cyan: {
          400: '#00e5ff',
        },
        amber: {
          400: '#ffb347',
        },
        sage: {
          50: '#f4f7f4',
          100: '#e3ebe3',
          200: '#c7d9c7',
          300: '#9fbfa0',
          400: '#76a078',
          500: '#558257',
          600: '#406642',
          700: '#355137',
          800: '#2c422e',
          900: '#253727',
        },
        rose: {
          50: '#fdf6f7',
          100: '#fae9ec',
          200: '#f4d1d8',
          300: '#eeb0bc',
          400: '#e38396',
          500: '#d55e76',
          600: '#bf435c',
          700: '#a13148',
          800: '#862b3e',
          900: '#712737',
        },
        peach: {
          50: '#fef7f2',
          100: '#fcece0',
          200: '#f7d6c1',
          300: '#f1b899',
          400: '#ea9168',
          500: '#e16d3f',
          600: '#d1532f',
          700: '#ae4027',
          800: '#8c3523',
          900: '#722e20',
        },
        ivory: '#fffff0',
        forest: '#1b4d3e',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'serif'],
        sans: ['Inter', 'sans-serif'],
        orbitron: ['Orbitron', 'sans-serif'],
        cinzel: ['Cinzel', 'serif'],
        dmmono: ['"DM Mono"', 'monospace'],
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-15px)' },
        },
        drift: {
          '0%': { backgroundPosition: '0px 0px' },
          '100%': { backgroundPosition: '100px 100px' },
        },
        flicker: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.9', transform: 'scale(0.98)' },
          '25%': { opacity: '0.95', transform: 'scale(1.02)' },
          '75%': { opacity: '0.85', transform: 'scale(0.97)' },
        },
        emberFloat: {
          '0%': { transform: 'translateY(0) scale(1)', opacity: '0' },
          '20%': { opacity: '1' },
          '80%': { opacity: '0.8' },
          '100%': { transform: 'translateY(-100px) scale(0.5)', opacity: '0' },
        },
        rippleGlow: {
          '0%': { boxShadow: '0 0 0 0 rgba(255, 186, 8, 0.4)' },
          '70%': { boxShadow: '0 0 0 10px rgba(255, 186, 8, 0)' },
          '100%': { boxShadow: '0 0 0 0 rgba(255, 186, 8, 0)' },
        }
      },
      animation: {
        float: 'float 4s ease-in-out infinite',
        drift: 'drift 20s linear infinite',
        flicker: 'flicker 3s infinite alternate',
        emberFloat: 'emberFloat 4s ease-in infinite',
        rippleGlow: 'rippleGlow 1.5s infinite',
      }
    },
  },
  plugins: [],
}
