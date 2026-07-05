/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Ink navy — sidebar / nav chrome
        ink: {
          50: '#f2f3f7',
          100: '#e4e6ef',
          200: '#c1c5d9',
          300: '#9ea4c2',
          400: '#5a6295',
          500: '#252c56',
          600: '#1c2247',
          700: '#161a2e',
          800: '#11142a',
          900: '#0c0e1e',
        },
        // Warm paper canvas — board background
        paper: {
          50: '#fdfcfa',
          100: '#f6f4ef',
          200: '#efebe1',
          300: '#e3ddcd',
          400: '#cfc5aa',
        },
        // Signature amber accent
        amber: {
          50: '#fdf6e8',
          100: '#faecc8',
          300: '#f0c975',
          400: '#e8a33d',
          500: '#d68d24',
          600: '#b3711a',
        },
        // Coral — urgent priority / destructive
        coral: {
          50: '#fdedec',
          100: '#fad4d1',
          400: '#e85d5d',
          500: '#d94444',
          600: '#b33333',
        },
        // Sage — success / done state
        sage: {
          50: '#eef5ec',
          100: '#d7e8d1',
          400: '#6fa85e',
          500: '#568c47',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(17, 20, 42, 0.06), 0 2px 8px rgba(17, 20, 42, 0.06)',
        'card-hover': '0 4px 12px rgba(17, 20, 42, 0.10), 0 2px 4px rgba(17, 20, 42, 0.08)',
        pop: '0 12px 40px rgba(17, 20, 42, 0.18)',
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.25rem',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: 0, transform: 'translateY(4px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        'slide-in-right': {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        'scale-in': {
          '0%': { opacity: 0, transform: 'scale(0.96)' },
          '100%': { opacity: 1, transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.18s ease-out',
        'slide-in-right': 'slide-in-right 0.22s cubic-bezier(0.32, 0.72, 0, 1)',
        'scale-in': 'scale-in 0.15s ease-out',
      },
    },
  },
  plugins: [],
};
