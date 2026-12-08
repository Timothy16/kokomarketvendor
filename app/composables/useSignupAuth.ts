import type { RegisterBody, VendorProfile } from '#shared/types/vendor-api'

/**
 * Sign-up account calls. POST /vendor/auth/register sets the koko_vendor_signup cookie
 * that identifies the vendor on the next steps (verify, options, files, submit).
 */
export function useSignupAuth() {
  const api = useApi()
  const session = useVendorSession()

  /** Creates the account and emails a code. Returns field errors or a form message. */
  async function register(body: RegisterBody): Promise<{ ok: true } | { ok: false, field?: 'email' | 'phone' | 'password', message: string }> {
    try {
      await api<{ channel: string }>('/vendor/auth/register', { method: 'POST', body })
      return { ok: true }
    }
    catch (error) {
      const status = apiStatus(error)
      const { detail = '', code = '' } = apiProblem(error)
      if (status === 409) {
        const field = /phone/i.test(`${detail} ${code}`) ? 'phone' : 'email'
        return { ok: false, field, message: `This ${field === 'phone' ? 'phone number' : 'email'} is already registered. Log in instead.` }
      }
      if (status === 400 || status === 422) {
        if (/password/i.test(`${detail} ${code}`)) return { ok: false, field: 'password', message: detail || 'Choose a stronger password.' }
        return { ok: false, message: detail || 'Check your details and try again.' }
      }
      return { ok: false, message: apiErrorMessage(error) }
    }
  }

  /** true when the code is right, or a message to show under the code boxes. */
  async function verify(code: string): Promise<true | string> {
    try {
      const profile = await api<VendorProfile>('/vendor/auth/verify', { method: 'POST', body: { code } })
      await session.setProfile(profile)
      return true
    }
    catch (error) {
      const status = apiStatus(error)
      if (status === 400 || status === 401 || status === 422) return 'That code is not right or has expired. Check the email, or resend the code.'
      return apiErrorMessage(error)
    }
  }

  /** Sends a new code. Returns a message when it fails. */
  async function resend(): Promise<string | undefined> {
    try {
      await api('/vendor/auth/resend-code', { method: 'POST' })
    }
    catch (error) {
      return apiStatus(error) === 401 ? SIGNUP_ENDED : apiErrorMessage(error)
    }
  }

  return { register, verify, resend }
}
