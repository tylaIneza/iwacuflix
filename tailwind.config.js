/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: { red: '#E50914', dark: '#080A0E', surface: '#11151C', card: '#191D25', elevated: '#191D25', border: '#262B35', gold: '#F5AE19', gold2: '#D99A13', muted: '#A8ADB7' },
      },
      animation: {
        'fade-up':    'fadeInUp 0.45s ease both',
        'glow-pulse': 'glowPulse 2s ease-in-out infinite',
        shimmer:      'shimmer 1.4s infinite',
        spin:         'spin 0.8s linear infinite',
      },
      backgroundSize: { '700': '700px 100%' },
    },
  },
  plugins: [],
};
