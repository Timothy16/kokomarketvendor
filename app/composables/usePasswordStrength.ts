export type StrengthLevel = 0 | 1 | 2 | 3 | 4

export interface PasswordStrength {
  /** 0 = empty, 1 = Weak, 2 = Fair, 3 = Good, 4 = Strong */
  level: StrengthLevel
  label: '' | 'Weak' | 'Fair' | 'Good' | 'Strong'
}

const LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong'] as const

/** Lowest strength a new password may have. */
export const MIN_PASSWORD_LEVEL: StrengthLevel = 2

/** New passwords must be at least this long. */
export const MIN_PASSWORD_LENGTH = 12

/** Shown under every new-password field. */
export const PASSWORD_HINT = `Use ${MIN_PASSWORD_LENGTH} or more characters, with a mix of letters and numbers.`

export function scorePassword(password: string): PasswordStrength {
  if (!password) return { level: 0, label: '' }
  if (password.length < MIN_PASSWORD_LENGTH) return { level: 1, label: 'Weak' }

  let variety = 0
  if (/[a-z]/.test(password)) variety++
  if (/[A-Z]/.test(password)) variety++
  if (/\d/.test(password)) variety++
  if (/[^A-Za-z0-9]/.test(password)) variety++

  let level: StrengthLevel = variety >= 3 ? 3 : 2
  if (variety >= 3 && password.length >= 14) level = 4
  if (variety === 1) level = password.length >= 16 ? 2 : 1

  return { level, label: LABELS[level] }
}

export function usePasswordStrength(password: Ref<string>) {
  return computed(() => scorePassword(password.value))
}
