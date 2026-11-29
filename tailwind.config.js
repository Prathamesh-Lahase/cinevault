export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { bg: '#090909', surface: '#111111', card: '#181818', gold: '#EAB308', mute: '#A1A1AA' },
      fontFamily: { sans: ['Outfit', 'system-ui', 'sans-serif'] },
      keyframes: { drift: { '0%,100%': { transform: 'translate(0,0)' }, '50%': { transform: 'translate(40px,-30px)' } }, shimmer: { '100%': { transform: 'translateX(100%)' } } },
      animation: { drift: 'drift 18s ease-in-out infinite' }
    }
  },
  plugins: []
}
