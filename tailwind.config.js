/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#eef7f6',
          100: '#d7ecea',
          200: '#b0d9d5',
          300: '#7fbfba',
          400: '#4fa19c',
          500: '#328580',
          600: '#256a68',
          700: '#1f5554',
          800: '#1b4544',
          900: '#173a39',
          950: '#0b2726',
        },
      },
    },
  },
  plugins: [],
}
