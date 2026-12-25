/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#0b0a09',
        charcoal: '#141210',
        gold: {
          DEFAULT: '#D4AF37',
          light: '#E8CC6B',
          dark: '#A68621',
        },
        ivory: {
          DEFAULT: '#F6F2E9',
          muted: '#C8C1B4',
        },
        terracotta: '#8B2F1D',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      backgroundImage: {
        'gold-gradient':
          'linear-gradient(135deg, #D4AF37 0%, #F0D97D 50%, #A68621 100%)',
      },
    },
  },
  plugins: [],
};
