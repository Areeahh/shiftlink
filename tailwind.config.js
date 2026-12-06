/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './lib/**/*.{js,jsx}',
    '!./node_modules/**',
    '!./.next/**',
  ],
  theme: {
    extend: {
      colors: {
        // Text colors (soft navy, easy on the eyes)
        ink: { DEFAULT: '#1f2547', soft: '#5b6385', faint: '#8d94b3' },
        // Page background tints (all LIGHT)
        sky: { page: '#f6f8ff' },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Georgia', "'Times New Roman'", 'serif'],
      },
      boxShadow: {
        soft: '0 10px 40px -12px rgba(79, 70, 229, 0.18)',
        card: '0 4px 24px -6px rgba(31, 37, 71, 0.10)',
        glow: '0 12px 32px -8px rgba(99, 102, 241, 0.55)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        blob: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '50%': { transform: 'translate(20px, -30px) scale(1.08)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' },
        },
      },
      animation: {
        float: 'float 5s ease-in-out infinite',
        'float-slow': 'float 7s ease-in-out infinite',
        blob: 'blob 12s ease-in-out infinite',
        shimmer: 'shimmer 6s linear infinite',
      },
    },
  },
  plugins: [],
};
