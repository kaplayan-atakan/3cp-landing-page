/** @type {import('tailwindcss').Config} */

/** Binds a Tailwind colour to an RGB-channel CSS variable, preserving /opacity modifiers. */
const token = (name) => `rgb(var(${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      // Every colour resolves through src/styles/tokens.css. Components never
      // carry raw hex — see `3cp-brand-system` skill (§7 token mimarisi).
      colors: {
        // Pearl Aqua — YÜZEY rengi. `text-brand` bilerek YOK: aqua krem
        // üstünde 1.50:1 verir. Mürekkep için content-primary kullanılır.
        brand: token('--color-background-brand-bold'),
        'brand-hovered': token('--color-background-brand-hovered'),
        'brand-subtle': token('--color-background-brand-subtle'),
        // Koyu bloklarda (LED bandı, entegrasyon paneli) aqua meşru bir
        // mürekkeptir — navy üstünde 9.03:1.
        'brand-on-dark': token('--color-aqua'),

        // Blushed Brick — noktasal dikkat. Sayfada 2-3 yer.
        accent: token('--color-background-accent-bold'),
        'accent-hovered': token('--color-background-accent-hovered'),
        'accent-subtle': token('--color-background-accent-subtle'),
        'accent-fg': token('--color-text-accent'),

        // Buton mürekkepleri — hangi zeminin üstüne geldiği ADIYLA belli.
        // `on-brand` daima indigo: aqua üstünde beyaz 1.58:1 ile yasaktır.
        'on-accent': token('--button-primary-fg'), // krem / brick üstünde 4.68:1
        'on-brand': token('--button-secondary-fg'), // indigo / aqua üstünde 7.69:1

        // Tema-bağımsız sabitler: kasıtlı koyu bantlarda iki temada da aynı.
        'cream-fixed': token('--color-cream'),
        'indigo-fixed': token('--color-indigo'),

        // Merge-extends the default neutral palette. Artık nötr gri değil,
        // indigo tintleri — krem zeminde gri kirli durur.
        neutral: {
          50: token('--color-neutral-50'),
          100: token('--color-neutral-100'),
          200: token('--color-neutral-200'),
          400: token('--color-neutral-400'),
          600: token('--color-neutral-600'),
          800: token('--color-neutral-800'),
          900: token('--color-neutral-900'),
        },

        success: token('--color-background-success'),
        'success-fg': token('--color-text-success'),
        warning: token('--color-background-warning'),
        'warning-fg': token('--color-text-warning'),
        danger: token('--color-background-danger'),
        'danger-fg': token('--color-text-danger'),
        information: token('--color-background-information'),
        'information-fg': token('--color-text-information'),

        // Yüzey merdiveni: #FFF8F0 TEPEDİR. Kartlar yükselir, sayfa çekilir.
        'surface-page': token('--color-background-page'), // L1 — sayfa zemini
        'surface-default': token('--color-background-default'), // L2 — kart
        'surface-sunken': token('--color-background-sunken'), // L0 — çukur
        'surface-raised': token('--color-background-raised'),
        'surface-overlay': token('--color-background-overlay'),

        'content-primary': token('--color-text-primary'),
        'content-secondary': token('--color-text-secondary'),
        'content-subtle': token('--color-text-subtle'),
        'content-inverse': token('--color-text-inverse'),
        'edge-default': token('--color-border-default'),
        'edge-subtle': token('--color-border-subtle'),
        blanket: token('--color-blanket'),

        // Kasıtlı koyu bloklar — iki temada da sabit.
        'surface-dark': token('--color-surface-dark-fixed'),
        'footer-deep': token('--color-deep-navy'),
        'led-bg': token('--color-led-bg'),
      },
      fontFamily: {
        // Display GENİŞ kurulur (font-variation-settings ile) — krem zemin +
        // yüksek kontrastlı serif, bugünün en yoğun AI-tasarım kümesi.
        // `serif` anahtarı KASITLI OLARAK KALDIRILDI: grotesk'e işaret eden
        // bir "serif" adı sessiz bir yalandır. Bkz. 3cp-brand-system §4.
        display: ['"Archivo Variable"', 'Archivo', 'system-ui', 'sans-serif'],
        sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', 'ui-monospace', 'monospace'],
      },
      transitionTimingFunction: {
        smooth: 'var(--motion-easing-standard)',
        'out-quart': 'var(--motion-ease-out-quart)',
        'out-quint': 'var(--motion-ease-out-quint)',
        'out-expo': 'var(--motion-ease-out-expo)',
      },
      transitionDuration: {
        DEFAULT: 'var(--motion-duration-slow)',
        instant: 'var(--motion-duration-instant)',
        fast: 'var(--motion-duration-fast)',
        medium: 'var(--motion-duration-medium)',
        slow: 'var(--motion-duration-slow)',
      },
      boxShadow: {
        raised: 'var(--elevation-raised)',
        overlay: 'var(--elevation-overlay)',
        pill: 'var(--elevation-pill)',
        glow: 'var(--elevation-glow)',
      },
      maxWidth: {
        container: '1440px',
      },
      // Drives src/components/magicui/marquee.tsx. --gap and --duration are set
      // by the component; the keyframes only consume them.
      keyframes: {
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(calc(-100% - var(--gap)))' },
        },
        'marquee-vertical': {
          from: { transform: 'translateY(0)' },
          to: { transform: 'translateY(calc(-100% - var(--gap)))' },
        },
        heroDrift: {
          '0%': { transform: 'translate3d(0,0,0) scale(1)' },
          '100%': { transform: 'translate3d(0,-1.5%,0) scale(1.04)' },
        },
      },
      animation: {
        marquee: 'marquee var(--duration) linear infinite',
        'marquee-vertical': 'marquee-vertical var(--duration) linear infinite',
      },
    },
  },
  plugins: [],
};
