/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        industrial: {
          900: '#0a0a0a', // Deepest black
          800: '#121212', // Background
          700: '#1e1e1e', // Card bg
          600: '#2d2d2d', // Border
          500: '#404040', // Muted text
          400: '#737373', // Body text
          300: '#a3a3a3', // Headings
          100: '#ffffff', // White
        },
        accent: {
          orange: '#ff4d00', // Safety Orange
          blue: '#0066cc', // Industrial Blue
        }
      },
      animation: {
        'spotlight': 'spotlight 2s ease .75s 1 forwards',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        spotlight: {
          '0%': { opacity: 0, transform: 'translate(-72%, -62%) scale(0.5)' },
          '100%': { opacity: 1, transform: 'translate(-50%,-40%) scale(1)' },
        },
        shimmer: {
          from: { backgroundPosition: '0 0' },
          to: { backgroundPosition: '-200% 0' },
        },
      },
    },
  },
  plugins: [],
};
