import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        mono: ['DM Mono', 'monospace'],
      },
      colors: {
        accent: {
          DEFAULT: '#4f7cff',
          hover: '#6b93ff',
          dim: '#1a2a5e',
        },
        surface: {
          1: '#0a0a0b',
          2: '#111113',
          3: '#18181b',
          4: '#1f1f23',
          5: '#27272c',
        },
        border: {
          DEFAULT: '#2a2a30',
          strong: '#38383f',
        },
      },
      borderRadius: {
        DEFAULT: '6px',
        lg: '10px',
        xl: '14px',
      },
      animation: {
        'fade-in': 'fadeIn .2s ease',
        'slide-in': 'slideIn .2s cubic-bezier(.4,0,.2,1)',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(4px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          from: { transform: 'translateX(40px)', opacity: '0' },
          to: { transform: 'translateX(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}

export default config
