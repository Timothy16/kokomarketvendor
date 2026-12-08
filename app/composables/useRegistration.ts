import { MIN_PASSWORD_LEVEL, scorePassword } from './usePasswordStrength'

export type Country = 'Kenya' | 'Nigeria'
export type DocumentKey = 'registration' | 'tax' | 'id' | 'food'
export type DocumentStatus = 'empty' | 'uploading' | 'uploaded' | 'rejected'
export type Currency = 'KES' | 'NGN'
export type KesMethod = 'mpesa' | 'bank'
export type PayoutFrequency = 'instant' | 'daily' | 'weekly' | 'monthly'

export interface DocumentState {
  status: DocumentStatus
  fileName: string
  sizeLabel: string
  progress: number
  message: string
}

export interface ImageUpload {
  fileName: string
  /** Local preview; empty after a page refresh (the file is already on the server). */
  previewUrl: string
}

export interface BankAccount {
  bank: string
  accountNumber: string
  accountName: string
}

export interface MapPoint {
  lng: number
  lat: number
}

export interface RegistrationState {
  account: {
    ownerName: string
    phone: string
    email: string
    /** Never saved in the browser. */
    password: string
    acceptedTerms: boolean
    emailVerified: boolean
  }
  business: {
    brandName: string
    /** Country name from the options API ("Kenya"). */
    country: Country
    /** Category ids from the options API. */
    categoryIds: string[]
  }
  /** Upload state per document code (documentPolicy.requirements[].code). Rebuilt from the API. */
  documents: Record<string, DocumentState>
  shop: {
    name: string
    /** True once the vendor types their own shop name, so we stop suggesting one. */
    nameEdited: boolean
    areaName: string
    landmark: string
    phone: string
    logo: ImageUpload | null
    cover: ImageUpload | null
  }
  payout: {
    currency: Currency
    /** For KES: M-Pesa or a Kenyan bank. NGN always pays to a Nigerian bank. */
    kesMethod: KesMethod
    mpesaPhone: string
    kenyanBank: BankAccount
    nigerianBank: BankAccount
    frequency: PayoutFrequency
  }
  confirmed: boolean
}

export const REGISTER_STEPS = [
  { key: 'account', label: 'Account', to: '/register' },
  { key: 'verify', label: 'Verify', to: '/register/verify' },
  { key: 'business', label: 'Business', to: '/register/business' },
  { key: 'shop', label: 'Shop', to: '/register/shop' },
  { key: 'payout', label: 'Payout', to: '/register/payout' },
  { key: 'review', label: 'Review', to: '/register/review' },
] as const

export type RegisterStepKey = (typeof REGISTER_STEPS)[number]['key']

export const COUNTRIES: readonly Country[] = ['Kenya', 'Nigeria']

export const NAIROBI_AREAS = [
  'CBD', 'Embakasi', 'Karen', 'Kasarani', 'Kileleshwa', 'Kilimani', 'Langata', 'Lavington',
  'Parklands', 'Roysambu', 'Ruaka', 'South B', 'South C', 'Upper Hill', 'Westlands',
] as const

export const KENYAN_BANKS = [
  'Absa Bank Kenya', 'Co-operative Bank', 'Diamond Trust Bank', 'Equity Bank', 'Family Bank',
  'I&M Bank', 'KCB Bank', 'NCBA Bank', 'Stanbic Bank', 'Standard Chartered',
] as const

export const NIGERIAN_BANKS = [
  'Access Bank', 'First Bank', 'Fidelity Bank', 'FCMB', 'GTBank', 'Kuda', 'Moniepoint',
  'Opay', 'Stanbic IBTC', 'Sterling Bank', 'UBA', 'Union Bank', 'Wema Bank', 'Zenith Bank',
] as const

export const CURRENCIES: readonly { code: Currency, name: string, country: Country }[] = [
  { code: 'KES', name: 'Kenyan shilling', country: 'Kenya' },
  { code: 'NGN', name: 'Naira', country: 'Nigeria' },
]

export const PAYOUT_FREQUENCIES: readonly { value: PayoutFrequency, title: string, description: string, tag?: string }[] = [
  { value: 'instant', title: 'Instant', description: 'After each delivered order', tag: 'No fee for now' },
  { value: 'daily', title: 'Daily', description: 'Every evening, for that day\'s orders' },
  { value: 'weekly', title: 'Weekly', description: 'Every Monday' },
  { value: 'monthly', title: 'Monthly', description: 'On the 1st of each month' },
]

/** Brand images supplied by the team; BaseBrandMark falls back to initials until they exist. */
export const BRAND_LOGOS: Record<string, string> = {
  'M-Pesa': '/images/brands/mpesa.svg',
  'Equity Bank': '/images/brands/equity.svg',
}

export interface DocumentDefinition {
  key: DocumentKey
  title: string
  hint: string
}

/** Every document is optional at sign-up. Names follow the country the business is registered in. */
export const DOCUMENTS_BY_COUNTRY: Record<Country, readonly DocumentDefinition[]> = {
  Kenya: [
    { key: 'registration', title: 'Business registration certificate', hint: 'Certificate of registration or incorporation' },
    { key: 'tax', title: 'KRA PIN certificate', hint: 'If you have one' },
    { key: 'id', title: 'Owner\'s ID or passport', hint: 'Front side, all 4 corners showing' },
    { key: 'food', title: 'Food handler or health certificate', hint: 'For shops serving cooked food' },
  ],
  Nigeria: [
    { key: 'registration', title: 'CAC certificate', hint: 'Certificate of registration from the CAC' },
    { key: 'tax', title: 'TIN certificate', hint: 'If you have one' },
    { key: 'id', title: 'Owner\'s ID or passport', hint: 'Front side, all 4 corners showing' },
    { key: 'food', title: 'Food handler or health certificate', hint: 'For shops serving cooked food' },
  ],
}

/** Help text under each document, by the API's document kind. */
export const DOCUMENT_HINTS: Record<string, string> = {
  business_registration_certificate: 'Certificate of registration or incorporation',
  kra_pin_certificate: 'If you have one',
  owner_id_or_passport: 'Front side, all 4 corners showing',
  food_handler_or_health_certificate: 'For shops serving cooked food',
}

export const emptyDocument = (): DocumentState => ({ status: 'empty', fileName: '', sizeLabel: '', progress: 0, message: '' })
const emptyBank = (): BankAccount => ({ bank: '', accountNumber: '', accountName: '' })

function initialState(): RegistrationState {
  return {
    account: {
      ownerName: '',
      phone: '',
      email: '',
      password: '',
      acceptedTerms: false,
      emailVerified: false,
    },
    business: { brandName: '', country: 'Kenya', categoryIds: [] },
    documents: {},
    shop: {
      name: '',
      nameEdited: false,
      areaName: '',
      landmark: '',
      phone: '',
      logo: null,
      cover: null,
    },
    payout: {
      currency: 'KES',
      kesMethod: 'mpesa',
      mpesaPhone: '',
      kenyanBank: emptyBank(),
      nigerianBank: emptyBank(),
      frequency: 'daily',
    },
    confirmed: false,
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const isEmail = (value: string) => EMAIL_RE.test(value.trim())
export const digitsOnly = (value: string) => value.replace(/\D/g, '')
/** Kenyan mobile numbers: 9 digits after +254, starting with 7 or 1. */
export const isKenyanMobile = (value: string) => /^[17]\d{8}$/.test(digitsOnly(value).replace(/^0/, ''))
export const formatKenyanMobile = (value: string) => {
  const d = digitsOnly(value).replace(/^0/, '')
  return `+254 ${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`.trim()
}
/** "+254712345678", as the API wants phone numbers. */
export const kenyanMobileE164 = (value: string) => `+254${digitsOnly(value).replace(/^(254|0)/, '')}`
export const maskKenyanMobile = (value: string) => {
  const d = digitsOnly(value).replace(/^0/, '')
  return `+254 ${d.slice(0, 3)} ••• ${d.slice(6)}`
}
/** "••• 4521": the last 4 digits of an account number. */
export const maskAccountNumber = (value: string) => `••• ${digitsOnly(value).slice(-4)}`

/** Validation rules for a bank account. Nigerian accounts use 10-digit NUBAN numbers. */
export function validateBankAccount(account: BankAccount, country: Country): Record<string, string> {
  const errors: Record<string, string> = {}
  const digits = digitsOnly(account.accountNumber)
  if (!account.bank) errors.bank = 'Choose your bank.'
  if (country === 'Nigeria') {
    if (!/^\d{10}$/.test(digits)) errors.accountNumber = 'Enter the 10-digit account number.'
  }
  else if (!/^\d{8,16}$/.test(digits)) {
    errors.accountNumber = 'Enter a valid account number.'
  }
  if (account.accountName.trim().length < 3) errors.accountName = 'Enter the account name.'
  return errors
}

type Errors = Record<string, string>

const STORAGE_KEY = 'koko-registration'

/**
 * Registration wizard state shared by all /register pages.
 * Kept in this browser tab (sessionStorage, never the password) so a refresh keeps the answers;
 * see plugins/registration-storage.client.ts. Cleared after "Submit for review".
 */
export function useRegistration() {
  const state = useState<RegistrationState>('registration', initialState)

  function validateAccount(): Errors {
    const a = state.value.account
    const errors: Errors = {}
    if (!a.ownerName.trim()) errors.ownerName = 'Enter the owner\'s full name.'
    if (!a.phone.trim()) errors.phone = 'Enter a phone number.'
    else if (!isKenyanMobile(a.phone)) errors.phone = 'Enter a Kenyan mobile number, like 712 345 678.'
    if (!a.email.trim()) errors.email = 'Enter an email address.'
    else if (!isEmail(a.email)) errors.email = 'Enter a valid email address.'
    if (!a.password) errors.password = 'Create a password.'
    else if (scorePassword(a.password).level < MIN_PASSWORD_LEVEL) {
      errors.password = 'Use at least 8 characters with a mix of letters and numbers.'
    }
    if (!a.acceptedTerms) errors.acceptedTerms = 'Please agree to the seller terms and privacy policy.'
    return errors
  }

  function validateBusiness(): Errors {
    const b = state.value.business
    const errors: Errors = {}
    if (!b.brandName.trim()) errors.brandName = 'Enter your brand name.'
    if (!b.country) errors.country = 'Choose the country your business is registered in.'
    if (!b.categoryIds.length) errors.categories = 'Pick at least one thing you sell.'
    return errors
  }

  function validateDocuments(codes: string[]): Errors {
    const errors: Errors = {}
    for (const code of codes) {
      if (state.value.documents[code]?.status === 'uploading') {
        errors[code] = 'Still uploading. Please wait a moment.'
      }
    }
    return errors
  }

  function validateShop(): Errors {
    const s = state.value.shop
    const errors: Errors = {}
    if (!s.name.trim()) errors.name = 'Enter a name for this shop.'
    if (!s.areaName) errors.areaName = 'Choose the area.'
    if (!s.landmark.trim()) errors.landmark = 'Add a landmark so riders can find you.'
    if (!s.phone.trim()) errors.phone = 'Enter the shop\'s phone number.'
    else if (!isKenyanMobile(s.phone)) errors.phone = 'Enter a Kenyan mobile number, like 722 104 330.'
    return errors
  }

  function validatePayout(): Errors {
    const p = state.value.payout
    const errors: Errors = {}
    if (p.currency === 'NGN') {
      if (Object.keys(validateBankAccount(p.nigerianBank, 'Nigeria')).length) {
        errors.payTo = 'Add the Nigerian bank account we should pay into.'
      }
    }
    else if (p.kesMethod === 'mpesa') {
      if (!isKenyanMobile(p.mpesaPhone)) errors.payTo = 'Add the M-Pesa number we should pay into.'
    }
    else if (Object.keys(validateBankAccount(p.kenyanBank, 'Kenya')).length) {
      errors.payTo = 'Add the bank account we should pay into.'
    }
    if (!p.frequency) errors.frequency = 'Choose how often you want to be paid.'
    return errors
  }

  /** What survives a refresh: everything but the password and live upload progress. */
  function toStored() {
    const { account, shop, ...rest } = state.value
    const image = (i: ImageUpload | null) => (i ? { fileName: i.fileName, previewUrl: '' } : null)
    return {
      ...rest,
      documents: {},
      account: { ...account, password: '' },
      shop: { ...shop, logo: image(shop.logo), cover: image(shop.cover) },
    }
  }

  function save() {
    if (import.meta.client) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(toStored()))
  }

  function restore() {
    if (!import.meta.client) return
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<RegistrationState> | null
      if (!saved) return
      const base = initialState()
      state.value = {
        ...base,
        ...saved,
        account: { ...base.account, ...saved.account, password: state.value.account.password },
        business: { ...base.business, ...saved.business },
        documents: state.value.documents,
        shop: { ...base.shop, ...saved.shop },
        payout: { ...base.payout, ...saved.payout },
      }
    }
    catch {
      sessionStorage.removeItem(STORAGE_KEY)
    }
  }

  function reset() {
    state.value = initialState()
    if (import.meta.client) sessionStorage.removeItem(STORAGE_KEY)
  }

  return {
    state,
    validateAccount,
    validateBusiness,
    validateDocuments,
    validateShop,
    validatePayout,
    save,
    restore,
    reset,
  }
}

/** The account part of payout settings, shared by registration and "Add a shop". */
export type PayoutAccountDraft = Pick<RegistrationState['payout'], 'currency' | 'kesMethod' | 'mpesaPhone' | 'kenyanBank' | 'nigerianBank'>

export const emptyPayoutAccount = (mpesaPhone = ''): PayoutAccountDraft => ({
  currency: 'KES',
  kesMethod: 'mpesa',
  mpesaPhone,
  kenyanBank: emptyBank(),
  nigerianBank: emptyBank(),
})

/** What the "Pay to" card shows, or null when nothing valid is set yet. */
export function describePayTo(p: PayoutAccountDraft, ownerName = '') {
  const bankCard = (b: BankAccount) => (b.bank
    ? { kind: 'bank' as const, method: b.bank, account: maskAccountNumber(b.accountNumber), title: `${b.bank} · ${maskAccountNumber(b.accountNumber)}`, detail: `Account name ${b.accountName.toUpperCase()}` }
    : null)
  if (p.currency === 'NGN') return bankCard(p.nigerianBank)
  if (p.kesMethod === 'bank') return bankCard(p.kenyanBank)
  if (!isKenyanMobile(p.mpesaPhone)) return null
  return {
    kind: 'mpesa' as const,
    method: 'M-Pesa',
    account: maskKenyanMobile(p.mpesaPhone),
    title: `M-Pesa · ${formatKenyanMobile(p.mpesaPhone)}`,
    // TODO: show the name M-Pesa returns for the number once the API exists.
    detail: ownerName.trim() ? `Registered to ${ownerName.trim().toUpperCase()}` : 'Kenyan shillings, straight to your phone',
  }
}
