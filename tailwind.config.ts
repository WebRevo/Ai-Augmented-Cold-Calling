import type { Config } from 'tailwindcss'

/**
 * CallAug design tokens — lifted verbatim from CLAUDE.md §5 and the
 * designs/*.dc.html files. Do not round values or swap fonts.
 */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    // Exact spacing scale (px): 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96
    extend: {
      colors: {
        canvas: '#EBE6D8',
        surface: '#F7F4EC',
        ink: {
          DEFAULT: '#171410',
          muted: '#6B6353',
          faint: '#8A8372',
          // deeper body-copy inks used in the designs
          deep: '#2A251B',
          soft: '#4A4436',
        },
        hairline: '#D8D1C0',
        skeleton: {
          base: '#E3DCCB',
          hi: '#F1ECDE',
        },
        signal: {
          DEFAULT: '#F0400F',
          press: '#C6320B',
          tint: '#FBE0D5',
          'tint-ink': '#B0300A',
        },
        positive: {
          DEFAULT: '#1C7A52',
          tint: '#E1EEE5',
        },
        neutral: {
          DEFAULT: '#B8791A',
          tint: '#F4E9D3',
        },
        negative: {
          DEFAULT: '#C4123F',
          tint: '#FBE6E6',
        },
        ondark: {
          text: '#EBE6D8',
          muted: '#B4AD9C',
          hairline: '#35301F',
          // additional on-dark subcopy shade used across the designs
          subtle: '#C9C2B1',
        },
        // control fills
        disabled: {
          bg: '#DED8C8',
          text: '#A69E8C',
        },
        rowhover: '#EFE9DB',
      },
      fontFamily: {
        display: ['Archivo', 'system-ui', 'sans-serif'],
        body: ['Archivo', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
      },
      spacing: {
        1: '4px',
        2: '8px',
        3: '12px',
        4: '16px',
        6: '24px',
        8: '32px',
        12: '48px',
        16: '64px',
        24: '96px',
      },
      borderRadius: {
        none: '0',
        chip: '3px',
        control: '4px',
        DEFAULT: '4px',
      },
      borderWidth: {
        hair: '1.5px',
      },
      maxWidth: {
        shell: '1240px',
      },
      boxShadow: {
        // hard offset shadows — flat, no blur
        hard: '8px 8px 0 #171410',
        'hard-sm': '5px 5px 0 #171410',
        'hard-lg': '10px 10px 0 #171410',
        'hard-xl': '12px 12px 0 #171410',
        'hard-signal': '8px 8px 0 #F0400F',
        'focus-input': '3px 3px 0 #F0400F',
        toast: '5px 5px 0 rgba(23,20,16,.35)',
      },
      transitionTimingFunction: {
        signal: 'cubic-bezier(.2,.8,.2,1)',
      },
      keyframes: {
        floatIn: {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to: { opacity: '1', transform: 'none' },
        },
        riseWide: {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to: { opacity: '1', transform: 'none' },
        },
        popIn: {
          '0%': { opacity: '0', transform: 'scale(.85)' },
          '55%': { transform: 'scale(1.05)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-380px 0' },
          '100%': { backgroundPosition: '380px 0' },
        },
        ripple: {
          '0%,100%': { boxShadow: '0 0 0 0 rgba(28,122,82,.45)' },
          '50%': { boxShadow: '0 0 0 6px rgba(28,122,82,0)' },
        },
        blink: {
          '0%,100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
        growX: {
          from: { transform: 'scaleX(.18)' },
          to: { transform: 'scaleX(1)' },
        },
        growY: {
          from: { transform: 'scaleY(.2)' },
          to: { transform: 'scaleY(1)' },
        },
        floaty: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-11px)' },
        },
        sweep: {
          '0%': { transform: 'translateX(-120%)' },
          '100%': { transform: 'translateX(320%)' },
        },
        slideIn: {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' },
        },
        toastIn: {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to: { opacity: '1', transform: 'none' },
        },
        menuIn: {
          from: { opacity: '0', transform: 'translateY(-6px)' },
          to: { opacity: '1', transform: 'none' },
        },
      },
      animation: {
        floatIn: 'floatIn .7s ease both',
        riseWide: 'riseWide .7s cubic-bezier(.2,.8,.2,1) both',
        popIn: 'popIn .55s cubic-bezier(.2,.8,.2,1) both',
        shimmer: 'shimmer 1.4s ease infinite',
        ripple: 'ripple 1.1s ease-out infinite',
        blink: 'blink 1s step-end infinite',
        marquee: 'marquee 32s linear infinite',
        growX: 'growX 2.6s ease-in-out infinite alternate',
        growY: 'growY 2.4s ease-in-out infinite alternate',
        floaty: 'floaty 6s ease-in-out infinite',
        sweep: 'sweep 5s ease-in-out infinite',
        slideIn: 'slideIn .25s cubic-bezier(.2,.8,.2,1) both',
        toastIn: 'toastIn .3s cubic-bezier(.2,.8,.2,1) both',
        menuIn: 'menuIn .18s ease both',
      },
    },
  },
  plugins: [],
} satisfies Config
