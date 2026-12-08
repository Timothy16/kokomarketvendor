interface PasswordResetState {
  email: string
  code: string
}

/** Wrong or expired reset code (the API only checks it together with the new password). */
export const RESET_CODE_PROBLEM = 'That code is wrong or has expired.'

/**
 * Forgot-password flow, shared by the /forgot-password pages:
 * email → POST /vendor/auth/forgot-password; code → kept here;
 * new password → POST /vendor/auth/reset-password with email, code and password.
 */
export function usePasswordReset() {
  const state = useState<PasswordResetState>('password-reset', () => ({ email: '', code: '' }))
  const api = useApi()

  /** Emails a reset code. Returns a message when it fails. */
  async function requestCode(email: string): Promise<string | undefined> {
    try {
      await api('/vendor/auth/forgot-password', { method: 'POST', body: { email } })
      state.value = { email, code: '' }
    }
    catch (error) {
      return apiErrorMessage(error)
    }
  }

  /** The API checks the code with the new password, so here it's only kept. */
  async function verifyCode(code: string) {
    state.value.code = code
    return true
  }

  async function setNewPassword(password: string): Promise<{ ok: true } | { ok: false, codeProblem: boolean, message: string }> {
    try {
      await api('/vendor/auth/reset-password', {
        method: 'POST',
        body: { email: state.value.email, code: state.value.code, password },
      })
      state.value = { email: '', code: '' }
      // The reset signs the vendor in; they log in again with the new password instead (design).
      await api('/vendor/auth/sign-out', { method: 'POST' }).catch(() => {})
      return { ok: true }
    }
    catch (error) {
      const status = apiStatus(error)
      const { detail = '', code = '' } = apiProblem(error)
      if (status === 401) return { ok: false, codeProblem: true, message: RESET_CODE_PROBLEM }
      if (status === 400 || status === 422) {
        if (/\bcode\b|otp/i.test(`${detail} ${code}`)) return { ok: false, codeProblem: true, message: RESET_CODE_PROBLEM }
        return { ok: false, codeProblem: false, message: detail || 'This password can\'t be used. Try a longer one with letters, numbers and a symbol.' }
      }
      return { ok: false, codeProblem: false, message: apiErrorMessage(error) }
    }
  }

  return { state, requestCode, verifyCode, setNewPassword }
}
