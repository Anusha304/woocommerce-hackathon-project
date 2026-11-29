/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        indigo: {
          50: '#f5f2ff',
          100: '#ebe5ff',
          200: '#d7caff',
          300: '#bca7ff',
          400: '#9a7af7',
          500: '#8155e8',
          600: '#7041d6',
          700: '#5d34b5',
          800: '#4a2b8a',
          900: '#3b246c',
          950: '#251447'
        },
        slate: {
          50: '#faf9fc',
          100: '#f2eff8',
          200: '#e8e3f0',
          300: '#d8d1e4',
          400: '#9189a2',
          500: '#706980',
          600: '#575169',
          700: '#423d53',
          800: '#2f2c3e',
          900: '#211d30',
          950: '#151222'
        }
      }
    }
  },
  plugins: []
}
