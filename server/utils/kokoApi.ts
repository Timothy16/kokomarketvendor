/** The Koko Market API base URL (NUXT_API_BASE), without a trailing slash. */
export function kokoApiBase() {
  const { apiBase } = useRuntimeConfig()
  if (!apiBase) {
    throw createError({ statusCode: 500, statusMessage: 'NUXT_API_BASE is not set. Add it to .env.' })
  }
  return apiBase.replace(/\/+$/, '')
}
