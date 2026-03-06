import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'fantasy-dark': '#0d0d1a',
        'fantasy-darker': '#080812',
        'fantasy-purple': '#7c3aed',
        'fantasy-gold': '#d97706',
        'fantasy-silver': '#94a3b8',

        // Ice World
        'ice-deep': '#0a1628',
        'ice-mid': '#1e40af',
        'ice-light': '#93c5fd',
        'ice-crystal': '#bfdbfe',

        // Fire World
        'fire-deep': '#1c0a00',
        'fire-mid': '#c2410c',
        'fire-light': '#fb923c',
        'fire-ember': '#fde68a',

        // Jungle World
        'jungle-deep': '#071a07',
        'jungle-mid': '#15803d',
        'jungle-light': '#4ade80',
        'jungle-vine': '#bbf7d0',
      },

      fontFamily: {
        fantasy: ['Cinzel', 'serif'],
        inter: ['Inter', 'system-ui', 'sans-serif'],
      },

      backgroundImage: {
        'gradient-ice': 'linear-gradient(135deg, #0a1628 0%, #0c1f4a 50%, #0a1628 100%)',
        'gradient-fire': 'linear-gradient(135deg, #1c0a00 0%, #3d1000 50%, #1c0a00 100%)',
        'gradient-jungle': 'linear-gradient(135deg, #071a07 0%, #0d2d0d 50%, #071a07 100%)',
        'gradient-fantasy': 'linear-gradient(135deg, #0d0d1a 0%, #1a0a2e 50%, #0d0d1a 100%)',
        'shimmer': 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%)',
      },

      boxShadow: {
        'ice-glow': '0 0 30px rgba(147, 197, 253, 0.5)',
        'fire-glow': '0 0 30px rgba(251, 146, 60, 0.5)',
        'jungle-glow': '0 0 30px rgba(74, 222, 128, 0.5)',
        'purple-glow': '0 0 30px rgba(124, 58, 237, 0.5)',
        'gold-glow': '0 0 30px rgba(217, 119, 6, 0.5)',
        'inner-glow': 'inset 0 0 20px rgba(255,255,255,0.05)',
      },

      animation: {
        float: 'float 3s ease-in-out infinite',
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
        sparkle: 'sparkle 1.5s ease-in-out infinite',
        shimmer: 'shimmer 2s linear infinite',
        'slide-up': 'slide-up 0.4s ease-out',
        'scale-in': 'scale-in 0.3s ease-out',
        'ice-shimmer': 'ice-shimmer 3s linear infinite',
        'fire-flicker': 'fire-flicker 0.8s ease-in-out infinite',
        'jungle-sway': 'jungle-sway 2s ease-in-out infinite',
        'spin-slow': 'spin 3s linear infinite',
      },

      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        'glow-pulse': {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
        sparkle: {
          '0%, 100%': { opacity: '0', transform: 'scale(0)' },
          '50%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.9)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'ice-shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'fire-flicker': {
          '0%, 100%': { opacity: '0.9' },
          '25%': { opacity: '1' },
          '50%': { opacity: '0.8' },
          '75%': { opacity: '0.95' },
        },
        'jungle-sway': {
          '0%, 100%': { transform: 'rotate(-2deg)' },
          '50%': { transform: 'rotate(2deg)' },
        },
      },

      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },

      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}

export default config
