interface PasswordResetState {
  identifier: string
  /** Masked phone the code was sent to, from the API. */
  maskedPhone: string
  code: string
}

/** Forgot-password flow state, shared by the /forgot-password pages. */
export function usePasswordReset() {
  const state = useState<PasswordResetState>('password-reset', () => ({ identifier: '', maskedPhone: '', code: '' }))

  async function requestCode(identifier: string) {
    // TODO: connect API: send a reset code by SMS and email; it returns the masked phone.
    await new Promise(resolve => setTimeout(resolve, 700))
    state.value.identifier = identifier
    state.value.maskedPhone = '+254 712 ••• 678'
  }

  async function verifyCode(code: string) {
    // TODO: connect API: verify the reset code.
    await new Promise(resolve => setTimeout(resolve, 600))
    state.value.code = code
    return true
  }

  async function setNewPassword(_password: string) {
    // TODO: connect API: set the new password using state.identifier + state.code.
    await new Promise(resolve => setTimeout(resolve, 700))
    state.value = { identifier: '', maskedPhone: '', code: '' }
  }

  return { state, requestCode, verifyCode, setNewPassword }
}
