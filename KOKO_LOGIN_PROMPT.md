# Build: Koko Market vendor login page (Nuxt 4 + Tailwind)

You are a senior Nuxt frontend engineer. Build a production-quality, pixel-accurate
implementation of the Figma frame below, fully responsive down to 360px wide.
Work through the phases in order. Do not skip the verification phase.

Figma frame (login page): https://www.figma.com/design/0DVX80EC1fi5eRa9Z0DyLC/KOKO-Market--Copy-?node-id=2404-236
Figma design system:      https://www.figma.com/design/YOUApWg5w82bb0LdbHMSZY/KOKO-Market--Copy-?node-id=2505-19925

---

## Phase 1 — Project setup

If this folder does not already contain a Nuxt 4 project, create one here:

```bash
npx nuxi@latest init . --packageManager npm
npx nuxi module add tailwindcss
npx nuxi module add fonts
npx nuxi module add image
npx nuxi module add eslint
```

Then:
1. Check which Tailwind major version was installed (`npm ls tailwindcss`).
   - Tailwind v3: use the `tailwind.config.ts` below exactly as written, in the project root.
   - Tailwind v4: do NOT create the config file. Translate every token below 1:1 into an
     `@theme` block in `app/assets/css/main.css` with identical names and values
     (e.g. `--color-g-900`, `--text-h1`, `--radius-btn`, `--shadow-focus`), so the same
     utility classes (`bg-g-900`, `text-h1`, `rounded-btn`) work.
2. Configure @nuxt/fonts to load **Geist** (400, 500, 600, 700, 800) from Google.
3. Set `app.head` defaults in nuxt.config.ts: `lang="en"`, viewport, theme-color `#03291E`.
4. Create `CLAUDE.md` in the project root with the content below, exactly.

### File: tailwind.config.ts

```ts
// Koko Market design tokens, taken from the Figma design system frame
// (node 2505:19925). For @nuxtjs/tailwindcss (Tailwind v3 config).
import type { Config } from 'tailwindcss'
import defaultTheme from 'tailwindcss/defaultTheme'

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
        drawer: '-20px 0 50px -20px rgba(3,41,30,0.35)',    // level 2
        'new-order': '0 0 0 2px #E5484D, 0 0 0 6px #FDECEC',
      },

      backgroundColor: {
        overlay: 'rgba(3,41,30,0.50)', // behind modals
      },
    },
  },
}
```

### File: CLAUDE.md

```md
# Koko Market web apps

Nuxt 4 + @nuxtjs/tailwindcss + TypeScript. Two apps share one design system:
Koko Market for Business (vendor) and Koko Market Admin.

## Code standards (senior Nuxt)
- Nuxt 4 `app/` directory: app/pages, app/layouts, app/components, app/composables,
  app/assets. `<script setup lang="ts">` everywhere, typed props/emits with defineProps<T>().
- Small, reusable, auto-imported components (`Base*` for primitives, `Auth*` for auth UI).
  No business logic in pages; put it in composables (useXxx).
- Accessibility is not optional: real <label for>, autocomplete attributes, visible
  focus states, aria on icon-only buttons, sufficient contrast, keyboard navigable.
- Mobile-first Tailwind classes; desktop styles added with sm:/md:/lg:/xl:.
- No inline styles, no arbitrary hex values, no `!important`. Arbitrary px values only
  when no token exists and the Figma value requires it.
- Images through @nuxt/image (<NuxtImg>), icons as SVG Vue components in
  app/components/icons with `currentColor` strokes.
- Run `npx nuxi typecheck` and `npm run lint` before declaring a task done.

## Design source of truth
- Design system (Figma): https://www.figma.com/design/YOUApWg5w82bb0LdbHMSZY/KOKO-Market--Copy-?node-id=2505-19925
- All tokens live in `tailwind.config.ts`. Use token classes (`bg-g-900`, `text-ink`,
  `rounded-btn`, `text-h1`, `shadow-focus`...). Never hard-code hex values or px
  sizes that already exist as tokens. If a value is missing, add it to the config first.
- When implementing a Figma frame: call get_design_context + get_screenshot on the
  frame, map every value to an existing token, then screenshot the running page at
  1440x1024 and compare against Figma before finishing.

## Font
Geist only (weights 400/500/600/700/800), loaded via @nuxt/fonts.
Headings use tight negative tracking (built into the fontSize tokens).
`text-table-head` and `text-overline` must also get `uppercase`.

## Color rules
- `bg-primary` (#54B96D) is for primary buttons ONLY. One primary button per area.
- `g-500` = focus, progress, icons. `g-700` = links and active text.
- `g-900` = admin sidebar and auth brand panel. `g-300` = accent on dark.
- Status = text colour on its tinted bg, always as a pair (`text-success bg-success-bg`).
  Never use the solid status colour as a large fill.
- Red only for problems, failures and destructive actions.
- `pay-*` colours only for small payment/channel badges, never general UI.
- Gold tag only for the owner's "Super admin" tag.
- No gradients on buttons.
- Vendor app sidebar is white (248px, right border). Dark sidebar is admin-only (256px).

## Components (sizes from the design system)
- Primary button: h-14 (56), `rounded-btn`, `bg-primary`, white text.
- Secondary button: h-14, 1.5px `border-field`, `rounded-btn`.
- Light button: `bg-g-50` `text-g-700`. Destructive: `bg-danger-solid` white text.
- Disabled button: `bg-disabled`.
- Small button: h-[42px] `rounded-input`. Card actions: h-[38px] `rounded-sm`.
  Row actions: h-[34px] `rounded-row`. Icon button: 38 round.
- Inputs: h 48–54, `rounded-input`, 1px `border-field`, placeholder `text-placeholder`.
  Focus: 1.5px `border-g-500` + `shadow-focus`. Label `text-label text-ink`, 7px above field.
  Form field gap 16.
- Status pill: `rounded-badge text-badge`, h 22, px 9.
- KPI card: `rounded-card`, padding 18×20, 1px `border-line`, no shadow.
- Order card: `rounded-order`; new order adds `shadow-new-order`.
- Panel: `rounded-panel`, padding 20×22.
- Table: `rounded-card`, head h 46 `bg-table-head`, rows 56–70, amounts right-aligned.
- Modal: 560–640 wide, `rounded-modal`, padding 32, `bg-overlay` behind.
- Drawer: 520 wide from right, `shadow-drawer`, header / body / sticky footer.
- Vendor nav item: h 44, `rounded-input`, active `bg-g-50 text-g-700`.
- Admin nav item: h 42, `rounded-nav-admin`, active `bg-g-700 text-white`.

## Layout
- Desktop frames are 1440×1024. Vendor phone frames 390×844 (bottom nav 80).
- Top bar 76 high, white, bottom border, 32 side padding.
- Content padding 28 top / 32 sides on `bg-app`. Card gap 16–20.
- Auth: brand panel 560 (`bg-g-900` + photo) + form column 560.
- Status pages: centered 720 column. KPI row: 4–5 equal columns, gap 16.
- Elevation: flat by default (1px `border-line`). Shadows only for floating things.

## Icons
Line icons, 24 grid, stroke 1.9, round caps/joins, no fills.
Sizes: 20 in nav, 16–18 in buttons, 13–15 inline.

## Copy
Money as "KSh 2,400". Mark unbuilt features with the amber "Coming soon" tag.
```

---

## Phase 2 — Read the design (before writing any UI code)

1. Call `get_design_context` and `get_screenshot` on node `2404:236` of the login file.
2. Call `get_metadata` and `get_design_context` on node `2505:19925` of the design-system
   file and cross-check that every colour, size and radius in the login frame maps to a
   token in tailwind.config.ts. If something does not map, list it and tell me before
   inventing a value.
3. Use `download_assets` to export:
   - the background photo of the left panel ONLY (no text baked in) → `public/images/auth-vendor.jpg`
     (optimise it; target under 300 KB)
   - the logo mark, the eye icon, the lock icon, the three feature icons and the
     WhatsApp icon → SVG Vue components in `app/components/icons/`.
4. Write down (in your reply, briefly) the exact values you found for: the left panel's
   gradient overlay, the auth card radius/shadow, the input border colour in the frame,
   and font sizes/weights of every text element. Use these, not guesses.

If the left panel's text turns out to be flattened into the image, rebuild all of it as
real markup over a photo-only background. Never ship text as part of an image.

---

## Phase 3 — Build

### Structure
```
app/
  assets/css/main.css
  layouts/auth.vue                 # split layout: brand panel + form slot
  pages/login.vue                  # uses layout: 'auth'
  components/
    auth/AuthBrandPanel.vue        # photo, overlay, logo, headline, features, order card
    auth/AuthFeatureItem.vue       # icon tile + title + description
    auth/AuthOrderToast.vue        # white WhatsApp "New order" card
    base/BaseInput.vue             # label, v-model, error, hint, slot for trailing icon
    base/BasePasswordInput.vue     # wraps BaseInput, show/hide toggle
    base/BaseButton.vue            # variants: primary | secondary | light | destructive, sizes, loading, disabled, `to` renders NuxtLink
    icons/*.vue
  composables/useLoginForm.ts      # form state, validation, submit (stubbed API)
```

### Desktop (≥1024px): match Figma exactly
- Page background around the card as in the frame; white auth card with the radius and
  shadow from the frame (`shadow-auth` if it matches).
- Left: 560px brand panel (`bg-g-900` + photo + gradient overlay), right: form side with
  a 560px form column, vertically centred, top-right "New to Koko Market? Register your
  store" link.
- Headline uses `text-display`, white, with "Nairobi" in `text-g-300`.
- Inputs: exact height, radius, border and text sizes from the frame. Filled inputs in the
  frame have a green border — reproduce that for the filled state; use `border-field`
  for empty inputs and `border-g-500` + `shadow-focus` for focus.
- Primary "Log in" button: `bg-primary`, 56px high, `rounded-btn`, white text.
- Secondary "Register your store" button: outlined, same height and radius.
- Lock icon + security note centred under the buttons in `text-faint` caption size.

### Tablet (768–1023px)
- Hide the brand panel. Show a compact header above the form: logo + "Koko Market
  FOR BUSINESS". Form column max-width 560px, centred, white background.

### Mobile (<768px, test at 390×844 and 360×740)
- Full-width white screen, no outer card, no shadow, horizontal padding 20px,
  safe-area insets respected (`env(safe-area-inset-*)`).
- Top: logo row on the left, "Register" link on the right.
- Heading scales to `text-page-title` size; subtitle `text-body`.
- Inputs and buttons full width; buttons stay 56px high (touch target ≥ 44px).
- Input text must be at least 16px on mobile so iOS Safari does not zoom on focus,
  then the Figma size from `sm:` upwards.
- Below the form, a short version of the value props: the three feature rows in a
  light `bg-g-25` block — no photo, no order card.
- Use `min-h-dvh`, not `h-screen`. No horizontal scroll at any width.

### Behaviour
- Email-or-phone field: `type="text"`, `autocomplete="username"`, `inputmode="email"`.
- Password: `autocomplete="current-password"`; eye button toggles visibility, has
  `aria-label` "Show password"/"Hide password" and `aria-pressed`.
- Validation on submit (and on blur after first submit): required fields, inline error
  under the field in `text-danger` caption size, error border `border-danger-solid`,
  `aria-invalid` + `aria-describedby`.
- Submit shows a loading state on the button and disables double submission.
  Stub the API call in `useLoginForm` with a clear `// TODO: connect auth API`.
- "Forgot password?" → `/forgot-password`, "Register your store" → `/register`
  (create minimal placeholder pages so links don't 404).
- `useSeoMeta`: title "Log in · Koko Market for Business", description from the subtitle.
- Respect `prefers-reduced-motion` for any transition.

---

## Phase 4 — Verify (mandatory)

1. Run `npm run dev`. Fix all console and terminal warnings.
2. Run `npx nuxi typecheck` and `npm run lint`; fix everything.
3. Use the Chrome browser tool to open the page and take screenshots at:
   1440×1024, 1024×768, 768×1024, 390×844, 360×740.
4. Compare the 1440×1024 screenshot side by side with the Figma screenshot. Check
   spacing, alignment, font sizes and weights, colours, radii, borders, icon sizes and
   copy text, element by element. Fix every difference and re-screenshot until they match.
5. Check the smaller sizes for overflow, clipped text, tap targets and readable sizes.
6. Tab through the page with the keyboard and confirm focus is visible on every control.

When done, give me: the file tree, a list of any values you could not map to a token,
and any place where you had to deviate from the Figma frame and why.
