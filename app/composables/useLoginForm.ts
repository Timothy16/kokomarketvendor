import type { VendorProfile } from '#shared/types/vendor-api'

export interface LoginFields {
  identifier: string
  password: string
}

type FieldName = keyof LoginFields
type FieldErrors = Partial<Record<FieldName, string>>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^\+?[\d\s()-]{9,20}$/

function validateField(name: FieldName, values: LoginFields): string {
  const value = values[name].trim()
  if (name === 'identifier') {
    if (!value) return 'Enter your email or phone number.'
    const isEmail = value.includes('@')
    if (isEmail ? !EMAIL_RE.test(value) : !PHONE_RE.test(value)) {
      return 'Enter a valid email address or phone number.'
    }
    return ''
  }
  if (!values.password) return 'Enter your password.'
  return ''
}

/**
 * Login form state, validation and submission.
 * Validates on submit, then on blur once the user has tried to submit.
 */
/** The API takes an email, or a phone number as +2547…. */
function toIdentifier(value: string) {
  const v = value.trim()
  if (v.includes('@')) return v.toLowerCase()
  return isKenyanMobile(v) ? kenyanMobileE164(v) : v.replace(/[\s()-]/g, '')
}

/** Only same-site paths, so ?redirect= can't send the vendor elsewhere. */
const safeRedirect = (value: unknown) =>
  typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : ''

export function useLoginForm() {
  const api = useApi()
  const session = useVendorSession()
  const route = useRoute()
  const values = reactive<LoginFields>({ identifier: '', password: '' })
  const errors = reactive<FieldErrors>({})
  const submitted = ref(false)
  const pending = ref(false)
  const formError = ref('')

  function validate(name: FieldName) {
    const message = validateField(name, values)
    errors[name] = message || undefined
    return !message
  }

  function onBlur(name: FieldName) {
    if (submitted.value) validate(name)
  }

  // Keep inline errors in sync while the user fixes them after a submit.
  watch(values, () => {
    if (!submitted.value) return
    for (const name of Object.keys(errors) as FieldName[]) {
      if (errors[name]) validate(name)
    }
  })

  async function submit(): Promise<{ ok: boolean, firstInvalid?: FieldName }> {
    if (pending.value) return { ok: false }
    submitted.value = true
    formError.value = ''

    const fields: FieldName[] = ['identifier', 'password']
    const invalid = fields.filter(name => !validate(name))
    if (invalid.length) return { ok: false, firstInvalid: invalid[0] }

    pending.value = true
    try {
      const profile = await api<VendorProfile>('/vendor/auth/login', {
        method: 'POST',
        body: { identifier: toIdentifier(values.identifier), password: values.password },
      })
      await session.setProfile(profile)
      const redirect = safeRedirect(route.query.redirect)
      const next = profile.hasSubmittedOnboarding
        ? (redirect && !redirect.startsWith('/register') ? redirect : '/dashboard')
        : (redirect.startsWith('/register/') ? redirect : '/register/business')
      await navigateTo(next, { replace: true })
      return { ok: true }
    }
    catch (error) {
      const status = apiStatus(error)
      formError.value = status === 400 || status === 401
        ? 'Your email/phone or password is wrong. Check them and try again.'
        : apiErrorMessage(error)
      return { ok: false }
    }
    finally {
      pending.value = false
    }
  }

  return { values, errors, pending, formError, onBlur, submit }
}
