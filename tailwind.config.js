/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#1E3A8A',
          deep: '#172033',
          50: '#EEF2FF',
          100: '#E0E7FF',
          200: '#C7D2FE',
          700: '#1E3A8A',
          800: '#1E3572',
          900: '#14215A',
        },
        teal: {
          50: '#F0FDFA',
          100: '#CCFBF1',
          200: '#99F6E4',
          300: '#5EEAD4',
          400: '#2DD4BF',
          500: '#14B8A6',
          600: '#0D9488',
          700: '#0F766E',
          800: '#115E59',
          900: '#134E4A',
        },
        slate2: {
          DEFAULT: '#F1F5F9',
        },
        body: '#172033',
        subtle: '#64748B',
        line: '#E2E8F0',
        success: '#15803D',
        warning: '#B45309',
        error: '#DC2626',
      },
      fontFamily: {
        display: ['Manrope', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        serif: ['"DM Serif Display"', 'serif'],
      },
      fontSize: {
        'hero': ['clamp(2.4rem, 5.5vw, 4.25rem)', { lineHeight: '1.08', letterSpacing: '-0.02em' }],
        'h2': ['clamp(1.85rem, 3.5vw, 2.75rem)', { lineHeight: '1.15', letterSpacing: '-0.02em' }],
        'h3': ['clamp(1.3rem, 2vw, 1.6rem)', { lineHeight: '1.25' }],
      },
      spacing: {
        section: 'clamp(4rem, 9vw, 7.5rem)',
        'section-sm': 'clamp(2.5rem, 5vw, 4rem)',
      },
      borderRadius: {
        card: '1.25rem',
        btn: '0.75rem',
      },
      boxShadow: {
        soft: '0 4px 24px -6px rgba(23, 32, 51, 0.08)',
        lift: '0 16px 40px -12px rgba(23, 32, 51, 0.16)',
        card: '0 1px 2px rgba(23,32,51,0.04), 0 8px 28px -8px rgba(23,32,51,0.10)',
      },
      maxWidth: {
        shell: '75rem',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.6s ease both',
        'float-slow': 'float-slow 6s ease-in-out infinite',
        'pulse-soft': 'pulse-soft 2s ease-in-out infinite',
        marquee: 'marquee 30s linear infinite',
      },
    },
  },
  plugins: [],
};
