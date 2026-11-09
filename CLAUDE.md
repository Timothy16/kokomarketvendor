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
- Auth: brand panel 560 (`bg-g-900` + photo) + form column 560. Registration (6-step stepper)
  uses a 624 column (`max-w-auth-form`).
- Vendor app: `layouts/vendor.vue`. Sidebar from `lg`, 80px bottom nav + "More" sheet below it.
- Status pages: centered 720 column. KPI row: 4–5 equal columns, gap 16.
- Elevation: flat by default (1px `border-line`). Shadows only for floating things.

## Icons
Line icons, 24 grid, stroke 1.9, round caps/joins, no fills.
Sizes: 20 in nav, 16–18 in buttons, 13–15 inline.

## Copy
Money as "KSh 2,400". Mark unbuilt features with the amber "Coming soon" tag.
