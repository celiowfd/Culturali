/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'SF Pro Display', 'Segoe UI', 'sans-serif'],
      },
      borderRadius: {
        card: '20px',
        modal: '24px',
        btn: '13px',
        pill: '999px',
        nav: '28px',
        input: '12px',
      },
      colors: {
        navy: '#0E1B2B',
        gold: '#C9A65B',
        ivory: '#F7F3E9',
        canvas: '#051321',
        elevated: '#091E32',
        ink: '#F4F8FB',
        muted: '#9AADC0',
        cyan: '#33D8EE',
        violet: '#B792FF',
        mint: '#38DEB2',
        coral: '#FF778F',
      },
    },
  },
  plugins: [],
};
