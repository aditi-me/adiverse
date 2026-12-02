/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        coralGreen: {
          50: '#f0f7f5',
          100: '#dceee9',
          200: '#bcddd4',
          300: '#91c4b7',
          400: '#64a595',
          500: '#458878',
          600: '#346d60',
          700: '#2a574d',
          800: '#23463e',
          900: '#1d3b34',
          950: '#142a25',
          DEFAULT: '#0a3149',
        },
        banner: '#0a3149',
        paper: '#fbfbf8',
        ink: '#0b0b0c',
        accent: '#2261e9',
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'retro': '4px 4px 0px #0b0b0c',
        'retro-sm': '2px 2px 0px #0b0b0c',
      },
    },
  },
  plugins: [],
}
