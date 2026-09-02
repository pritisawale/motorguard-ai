/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        base: {
          DEFAULT: '#0A0E17',
          950: '#060911',
          900: '#0A0E17',
        },
        surface: {
          DEFAULT: '#111827',
          light: '#161F2E',
          lighter: '#1B263A',
        },
        border: {
          DEFAULT: '#212D42',
          light: '#2A394F',
        },
        accent: {
          cyan: '#22D3EE',
          blue: '#3B82F6',
        },
        ink: {
          primary: '#E8EDF5',
          secondary: '#8A97AC',
          muted: '#5B6980',
        },
        status: {
          healthy: '#34D399',
          warning: '#FBBF24',
          critical: '#F87171',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      backgroundImage: {
        'grid-pattern': 'linear-gradient(rgba(34, 211, 238, 0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(34, 211, 238, 0.06) 1px, transparent 1px)',
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(34, 211, 238, 0.15), 0 8px 30px rgba(0, 0, 0, 0.4)',
        card: '0 1px 0 rgba(255,255,255,0.02) inset, 0 8px 24px rgba(0,0,0,0.25)',
      },
      keyframes: {
        pulseDot: {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.35 },
        },
        traceMove: {
          '0%': { strokeDashoffset: '0' },
          '100%': { strokeDashoffset: '-1000' },
        },
        fadeUp: {
          '0%': { opacity: 0, transform: 'translateY(8px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
      animation: {
        'pulse-dot': 'pulseDot 2s ease-in-out infinite',
        'trace': 'traceMove 18s linear infinite',
        'fade-up': 'fadeUp 0.5s ease-out both',
      },
    },
  },
  plugins: [],
}
