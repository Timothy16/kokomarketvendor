// Koko Market design tokens, taken from the Figma design system frame
// (node 2505:19925). For @nuxtjs/tailwindcss (Tailwind v3 config).
import type { Config } from 'tailwindcss'
import defaultTheme from 'tailwindcss/defaultTheme'
import plugin from 'tailwindcss/plugin'

export default <Partial<Config>>{
  theme: {
    extend: {
      fontFamily: {
        sans: ['Geist', ...defaultTheme.fontFamily.sans],
      },

      colors: {
        // Brand: one green family
        primary: '#54B96D', // solid primary buttons ONLY
        disabled: '#C9D4CF',
        g: {
          25: '#F6FCF8',  // selected cards
          50: '#EDF9F2',  // active nav, chips, light button
          100: '#D8F5E4', // borders on tints
          300: '#7BE8AE', // accent on dark (mint)
          500: '#12A868', // focus, progress, icons
          700: '#0A5C40', // links, active text
          800: '#053B2B', // admin cards on dark
          900: '#03291E', // admin sidebar, auth panel
        },

        // Neutrals (slight green cast)
        ink: '#0D1F17',         // headings, values
        soft: '#5E6E67',        // body, labels
        faint: '#9AA9A2',       // hints, disabled text
        placeholder: '#A7B5AE',
        field: '#D9E5DF',       // input + ghost button borders
        line: '#E5EEE9',        // card borders, dividers
        chip: '#F1F5F3',        // neutral chips, icon tiles
        'table-head': '#F7FAF8',
        app: '#F6F9F7',         // main content background
        surface: '#FFFFFF',

        // On dark (admin sidebar / auth panel)
        'nav-text': '#B9D9CA',
        'group-label': '#5E8F7A',
        'muted-dark': '#9CC4B2',

        // Status: always use text + bg as a pair
        success: { DEFAULT: '#0E8A55', bg: '#E3F6EC' },
        warning: { DEFAULT: '#B87A0A', bg: '#FFF6E8', solid: '#F5A623' },
        danger:  { DEFAULT: '#B4262B', bg: '#FDECEC', solid: '#E5484D' },
        info:    { DEFAULT: '#2F6FE4', bg: '#EAF1FD' },
        neutral: { DEFAULT: '#5E6E67', bg: '#F1F5F3' },
        duplicate: { DEFAULT: '#6B4BC4', bg: '#F3E8FD' },
        gold:    { DEFAULT: '#7A5507', bg: '#FFF1C2' }, // Super admin tag only

        // Table row tints / countdown
        'row-problem': '#FFF8F8',
        'row-highlight': '#FFFBF3',
        'countdown-alert': '#FFF5F5',

        // Payment methods & channels: small badges ONLY, never general UI
        pay: {
          kokosend: '#12A868',
          points: '#F5B400',
          mpesa: '#0BA04A',
          card: '#2F6FE4',
          naira: '#008751',
          usdt: '#26A17B',
          usdc: '#2775CA',
          whatsapp: '#25D366',
          sms: '#2F6FE4',
          email: '#5E6E67',
        },
      },

      // Type scale: [size, { lineHeight?, letterSpacing?, fontWeight }]
      fontSize: {
        display: ['44px', { letterSpacing: '-0.04em', fontWeight: '800' }],   // auth brand panel
        h1: ['34px', { letterSpacing: '-0.035em', fontWeight: '800' }],       // auth & form titles
        kpi: ['30px', { letterSpacing: '-0.035em', fontWeight: '800' }],      // stat cards
        h2: ['26px', { letterSpacing: '-0.03em', fontWeight: '800' }],        // modals, status pages
        'page-title': ['22px', { letterSpacing: '-0.03em', fontWeight: '800' }], // top bar
        h3: ['16px', { fontWeight: '700' }],                                  // panel & card titles
        body: ['15px', { lineHeight: '1.5', fontWeight: '400' }],             // intros
        table: ['13.5px', { fontWeight: '400' }],                             // cells, lists (400–700)
        label: ['13px', { fontWeight: '600' }],                               // form labels
        caption: ['12.5px', { fontWeight: '400' }],                           // helper text
        'table-head': ['12px', { letterSpacing: '0.03em', fontWeight: '700' }], // + uppercase
        overline: ['11px', { letterSpacing: '0.08em', fontWeight: '700' }],   // + uppercase
        badge: ['11px', { fontWeight: '700' }],                               // status pills
      },

      // Spacing: Tailwind's default 4px scale already matches (1 = 4px).
      spacing: {
        sidebar: '248px',        // vendor (white, right border)
        'sidebar-admin': '256px',// admin (#03291E)
        topbar: '76px',
        drawer: '520px',
        'auth-panel': '560px',
        'auth-form': '624px',    // registration form column (6-step stepper)
        status: '720px',
      },

      borderRadius: {
        badge: '6px',   // status pills
        row: '9px',     // row actions (34 high)
        sm: '10px',     // row buttons, tiles, card actions (38 high)
        'nav-admin': '11px',
        input: '12px',  // fields, 42px buttons, vendor nav items
        btn: '14px',    // 56px primary
        order: '15px',  // order card
        card: '18px',   // panels, tables, KPI
        panel: '20px',
        modal: '26px',
        full: '99px',   // chips, toggles
      },

      boxShadow: {
        focus: '0 0 0 4px rgba(18,168,104,0.10)',          // with 1.5px g-500 border
        auth: '0 24px 60px -30px rgba(3,41,30,0.35)',       // level 1
        'auth-card': '0 12px 40px -14px rgba(3,41,30,0.35)', // login frame card (Figma 2404:236)
        drawer: '-20px 0 50px -20px rgba(3,41,30,0.35)',    // level 2
        'new-order': '0 0 0 2px #E5484D, 0 0 0 6px #FDECEC',
      },

      backgroundColor: {
        overlay: 'rgba(3,41,30,0.50)', // behind modals
      },

      // Motion: entrance animations for the auth brand panel.
      // Always use with `motion-safe:` so reduced-motion users get the static page.
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)', // entrances, reveals
        spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)', // small overshoot: tiles, toasts
      },
      keyframes: {
        'rise-in': {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'line-up': {
          from: { transform: 'translateY(110%)' },
          to: { transform: 'translateY(0)' },
        },
        'pop-in': {
          from: { opacity: '0', transform: 'scale(0.6)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'toast-in': {
          from: { opacity: '0', transform: 'translateY(28px) scale(0.96)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        sheen: {
          from: { backgroundPosition: '100% 0' },
          to: { backgroundPosition: '0% 0' },
        },
        'ping-once': {
          from: { opacity: '0.7', transform: 'scale(1)' },
          to: { opacity: '0', transform: 'scale(3)' },
        },
      },
      animation: {
        'rise-in': 'rise-in 700ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'line-up': 'line-up 900ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'pop-in': 'pop-in 500ms cubic-bezier(0.34, 1.56, 0.64, 1) both',
        'toast-in': 'toast-in 800ms cubic-bezier(0.34, 1.56, 0.64, 1) both',
        sheen: 'sheen 1400ms cubic-bezier(0.4, 0, 0.2, 1) both',
        'ping-once': 'ping-once 900ms cubic-bezier(0, 0, 0.2, 1) both',
      },
      // Stagger steps of 80ms: `anim-delay-3` = 240ms.
      animationDelay: Object.fromEntries(
        Array.from({ length: 16 }, (_, i) => [String(i), `${i * 80}ms`]),
      ),
    },
  },
  plugins: [
    plugin(({ matchUtilities, theme }) => {
      matchUtilities(
        { 'anim-delay': value => ({ animationDelay: value }) },
        { values: theme('animationDelay') },
      )
    }),
  ],
}
