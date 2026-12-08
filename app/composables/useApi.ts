import type { NitroFetchOptions } from 'nitropack'
import { appendResponseHeader } from 'h3'
import type { ApiProblem } from '#shared/types/vendor-api'

type ApiOptions = NitroFetchOptions<string> & { headers?: Record<string, string> }

/** Paths that answer 401 as part of their normal job (wrong password, no sign-up yet). */
const AUTH_PATHS = /^\/vendor\/(auth\/|me$|onboarding\/)/

/**
 * The only way the app calls the Koko Market API. Paths are written without /api/v1.
 *
 *   const api = useApi()
 *   const me = await api<VendorProfile>('/vendor/me')
 *
 * Calls go to this app's own /api/v1 proxy (server/api/v1), which forwards the session cookies.
 * During the server render the browser's cookies are passed on, and any cookies the API renews
 * are copied onto the page response so the browser keeps them.
 */
export function useApi() {
  const event = useRequestEvent()
  const headers = useRequestHeaders(['cookie'])
  const nuxtApp = useNuxtApp()

  return async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
    const url = `/api/v1${path}`
    if (import.meta.server) {
      const response = await $fetch.raw<T>(url, { ...options, headers: { ...headers, ...options.headers } } as never)
      if (event) {
        for (const cookie of response.headers.getSetCookie()) appendResponseHeader(event, 'set-cookie', cookie)
      }
      return response._data as T
    }
    try {
      // Same-origin already sends cookies; 'include' keeps them if the API is ever called cross-site.
      return await $fetch<T>(url, { credentials: 'include', ...options } as never)
    }
    catch (error) {
      // A signed-in vendor whose session ran out: back to Login with "Your session ended".
      if (apiStatus(error) === 401 && !AUTH_PATHS.test(path)) {
        await nuxtApp.runWithContext(() => useVendorSession().expire())
      }
      throw error
    }
  }
}

export function apiStatus(error: unknown): number | undefined {
  const e = error as { statusCode?: number, status?: number, response?: { status?: number } } | null
  return e?.statusCode ?? e?.status ?? e?.response?.status
}

export function apiProblem(error: unknown): ApiProblem {
  const data = (error as { data?: unknown } | null)?.data
  return data && typeof data === 'object' ? data as ApiProblem : {}
}

/** A plain message for any failed call. Feature composables map their own codes first. */
export function apiErrorMessage(error: unknown): string {
  const status = apiStatus(error)
  if (!status || status >= 500) return 'We couldn\'t reach Koko Market. Check your connection and try again.'
  if (status === 401) return 'Your session ended. Please log in again.'
  // Vendor auth answers 403 when this site isn't one of the API's allowed origins (a set-up problem).
  if (status === 403) return 'Koko Market turned this request down. Try again later, or contact support if it keeps happening.'
  if (status === 404) return 'We couldn\'t find that.'
  if (status === 429) return 'Too many tries. Wait a minute and try again.'
  const { detail } = apiProblem(error)
  if (detail) return detail
  return 'Something went wrong. Please try again.'
}
