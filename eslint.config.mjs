// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  // tailwind.config.ts is kept verbatim from the design-system spec
  // (aligned comments, mixed quoting), so relax formatting rules there only.
  files: ['tailwind.config.ts'],
  rules: {
    '@stylistic/quote-props': 'off',
    '@stylistic/no-multi-spaces': 'off',
    '@stylistic/comma-spacing': 'off',
    '@stylistic/key-spacing': 'off',
  },
})
