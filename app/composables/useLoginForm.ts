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
export function useLoginForm() {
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
      // TODO: connect auth API (e.g. $fetch('/api/auth/login', { method: 'POST', body: values }))
      await new Promise(resolve => setTimeout(resolve, 900))
      // TODO: redirect to the vendor dashboard once it exists.
      return { ok: true }
    }
    catch {
      formError.value = 'We could not log you in. Check your details and try again.'
      return { ok: false }
    }
    finally {
      pending.value = false
    }
  }

  return { values, errors, pending, formError, onBlur, submit }
}
