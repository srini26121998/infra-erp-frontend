/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        'xs':   ['12px', { lineHeight: '16px', letterSpacing: '0.01em' }],
        'sm':   ['13px', { lineHeight: '18px', letterSpacing: '0.01em' }],
        'base': ['14px', { lineHeight: '20px', letterSpacing: '0' }],
        'md':   ['15px', { lineHeight: '22px', letterSpacing: '0' }],
        'lg':   ['16px', { lineHeight: '24px', letterSpacing: '-0.005em' }],
        'xl':   ['18px', { lineHeight: '26px', letterSpacing: '-0.01em' }],
        '2xl':  ['22px', { lineHeight: '30px', letterSpacing: '-0.015em' }],
        '3xl':  ['28px', { lineHeight: '34px', letterSpacing: '-0.02em' }],
        '4xl':  ['34px', { lineHeight: '40px', letterSpacing: '-0.02em' }],
        '5xl':  ['40px', { lineHeight: '48px', letterSpacing: '-0.025em' }],
      },
      colors: {
        /* ── Primary: Teal-Green (matches Flup accent) ─────────── */
        primary: {
          50:  '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
          950: '#022c22',
        },
        /* ── Surface: True Gray (Flup uses gray-based neutrals) ── */
        surface: {
          50:  '#f9fafb',
          100: '#f3f4f6',
          200: '#e5e7eb',
          300: '#d1d5db',
          400: '#9ca3af',
          500: '#6b7280',
          600: '#4b5563',
          700: '#374151',
          800: '#1f2937',
          900: '#111827',
          950: '#030712',
        },
        /* ── Semantic colors ──────────────────────────────────── */
        success: {
          50:  '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
        },
        warning: {
          50:  '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
        },
        danger: {
          50:  '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
        },
      },
      borderRadius: {
        /* ── Flup uses 12px for cards, 8px for smaller elements ─ */
        'sm':  '6px',
        'DEFAULT': '8px',
        'md':  '10px',
        'lg':  '12px',
        'xl':  '14px',
        '2xl': '16px',
        '3xl': '20px',
        'full': '9999px',
      },
      boxShadow: {
        /* ── Very subtle Flup-style shadows ─────────────────── */
        'xs':    '0 1px 2px rgba(0,0,0,0.04)',
        'soft':  '0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.04)',
        'card':  '0 2px 6px rgba(0,0,0,0.05), 0 0 0 1px rgba(0,0,0,0.04)',
        'hover': '0 4px 14px rgba(0,0,0,0.08)',
        'modal': '0 20px 60px rgba(0,0,0,0.14)',
        'none':  'none',
      },
      spacing: {
        '4.5': '18px',
        '13':  '52px',
        '15':  '60px',
        '18':  '72px',
      },
      transitionDuration: {
        '150': '150ms',
        '200': '200ms',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
}
