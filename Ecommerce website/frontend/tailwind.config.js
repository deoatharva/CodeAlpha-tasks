/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // Enables dark mode support
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f4f8',
          100: '#dbe3f0',
          200: '#bdcce2',
          300: '#90aacd',
          400: '#5e82b3',
          500: '#3e6297',
          600: '#2f4c7a',
          700: '#273e63',
          800: '#1b2a45',
          900: '#0b192c', // Deep Navy Blue
          DEFAULT: '#0b192c',
        },
        accent: {
          light: '#38bdf8', // Rain Blue
          DEFAULT: '#0ea5e9',
          dark: '#0369a1',
        },
        silver: {
          50: '#fafafa',
          100: '#f4f4f5',
          200: '#e4e4e7',
          300: '#d4d4d8',
          400: '#a1a1aa',
          500: '#71717a',
          DEFAULT: '#e2e8f0', // Silver Metallic
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'slide-up': 'slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'rain-drizzle': 'rain 0.8s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        rain: {
          '0%': { transform: 'translateY(-10px)', opacity: '0.6' },
          '100%': { transform: 'translateY(100vh)', opacity: '0' },
        }
      },
      boxShadow: {
        'premium': '0 10px 30px -10px rgba(11, 25, 44, 0.15)',
        'premium-hover': '0 20px 40px -15px rgba(11, 25, 44, 0.25)',
        'glass': '0 8px 32px 0 rgba(11, 25, 44, 0.08)',
      }
    },
  },
  plugins: [],
}
