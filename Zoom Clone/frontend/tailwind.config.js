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
          900: '#070a13', // Deepest background
          800: '#0f172a', // Sidebar/Card background
          700: '#1e293b', // Hover/Active states
          600: '#334155', // Border color
        },
        primary: {
          500: '#3b82f6', // Bright blue
          600: '#2563eb', // Darker blue
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
