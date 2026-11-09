import { MIN_PASSWORD_LEVEL, scorePassword } from './usePasswordStrength'

export type StoreType = 'restaurant' | 'groceries' | 'liquor'
export type DocumentKey = 'registration' | 'kra' | 'id' | 'food' | 'permit'
export type DocumentStatus = 'empty' | 'uploading' | 'uploaded' | 'rejected'

export interface DocumentState {
  status: DocumentStatus
  fileName: string
  sizeLabel: string
  progress: number
  message: string
}

export interface ImageUpload {
  fileName: string
  previewUrl: string
}

export interface RegistrationState {
  account: {
    ownerName: string
    phone: string
    email: string
    password: string
    acceptedTerms: boolean
    phoneVerified: boolean
  }
  business: {
    type: StoreType | ''
    name: string
    area: string
    address: string
    logo: ImageUpload | null
    cover: ImageUpload | null
  }
  documents: Record<DocumentKey, DocumentState>
  payout: {
    mpesaPhone: string
    bank: string
    accountNumber: string
    accountName: string
    bankIsMain: boolean
  }
  confirmed: boolean
}

export const REGISTER_STEPS = [
  { key: 'account', label: 'Account', to: '/register' },
  { key: 'business', label: 'Business', to: '/register/business' },
  { key: 'documents', label: 'Documents', to: '/register/documents' },
  { key: 'payout', label: 'Payout', to: '/register/payout' },
  { key: 'review', label: 'Review', to: '/register/review' },
] as const

export type RegisterStepKey = (typeof REGISTER_STEPS)[number]['key']

export const NAIROBI_AREAS = [
  'CBD', 'Embakasi', 'Karen', 'Kasarani', 'Kileleshwa', 'Kilimani', 'Langata', 'Lavington',
  'Parklands', 'Roysambu', 'Ruaka', 'South B', 'South C', 'Upper Hill', 'Westlands',
] as const

export const KENYAN_BANKS = [
  'Absa Bank Kenya', 'Co-operative Bank', 'Diamond Trust Bank', 'Equity Bank', 'Family Bank',
  'I&M Bank', 'KCB Bank', 'NCBA Bank', 'Stanbic Bank', 'Standard Chartered',
] as const

/** Brand images supplied by the team; BaseBrandMark falls back to initials until they exist. */
export const BRAND_LOGOS: Record<string, string> = {
  'M-Pesa': '/images/brands/mpesa.svg',
  'Equity Bank': '/images/brands/equity.svg',
}

export interface DocumentDefinition {
  key: DocumentKey
  title: string
  hint: string
  required: (type: StoreType | '') => boolean
}

export const DOCUMENTS: readonly DocumentDefinition[] = [
  { key: 'registration', title: 'Business registration certificate', hint: 'Certificate of registration or incorporation', required: () => true },
  { key: 'kra', title: 'KRA PIN certificate', hint: 'For the business or the owner', required: () => true },
  { key: 'id', title: 'Owner\'s ID or passport', hint: 'Front side, all 4 corners showing', required: () => true },
  { key: 'food', title: 'Food handler or health certificate', hint: 'For restaurants serving cooked food', required: type => type !== 'groceries' },
  { key: 'permit', title: 'Single business permit', hint: 'From Nairobi County, if you have it', required: () => false },
]

const emptyDocument = (): DocumentState => ({ status: 'empty', fileName: '', sizeLabel: '', progress: 0, message: '' })

function initialState(): RegistrationState {
  return {
    account: { ownerName: '', phone: '', email: '', password: '', acceptedTerms: false, phoneVerified: false },
    business: { type: 'restaurant', name: '', area: '', address: '', logo: null, cover: null },
    documents: {
      registration: emptyDocument(),
      kra: emptyDocument(),
      id: emptyDocument(),
      food: emptyDocument(),
      permit: emptyDocument(),
    },
    payout: { mpesaPhone: '', bank: '', accountNumber: '', accountName: '', bankIsMain: false },
    confirmed: false,
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const digitsOnly = (value: string) => value.replace(/\D/g, '')
/** Kenyan mobile numbers: 9 digits after +254, starting with 7 or 1. */
export const isKenyanMobile = (value: string) => /^[17]\d{8}$/.test(digitsOnly(value).replace(/^0/, ''))
export const formatKenyanMobile = (value: string) => {
  const d = digitsOnly(value).replace(/^0/, '')
  return `+254 ${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`.trim()
}
export const maskKenyanMobile = (value: string) => {
  const d = digitsOnly(value).replace(/^0/, '')
  return `+254 ${d.slice(0, 3)} ••• ${d.slice(6)}`
}

type Errors = Record<string, string>

/**
 * Registration wizard state shared by all /register pages.
 * Lives in Nuxt state, so it survives navigation between steps (not a page reload).
 */
export function useRegistration() {
  const state = useState<RegistrationState>('registration', initialState)

  const isDocumentRequired = (key: DocumentKey) =>
    DOCUMENTS.find(d => d.key === key)!.required(state.value.business.type)

  const requiredDocuments = computed(() => DOCUMENTS.filter(d => d.required(state.value.business.type)))
  const uploadedRequiredCount = computed(() =>
    requiredDocuments.value.filter(d => state.value.documents[d.key].status === 'uploaded').length,
  )

  function validateAccount(): Errors {
    const a = state.value.account
    const errors: Errors = {}
    if (!a.ownerName.trim()) errors.ownerName = 'Enter the owner\'s full name.'
    if (!a.phone.trim()) errors.phone = 'Enter a phone number.'
    else if (!isKenyanMobile(a.phone)) errors.phone = 'Enter a Kenyan mobile number, like 712 345 678.'
    if (!a.email.trim()) errors.email = 'Enter an email address.'
    else if (!EMAIL_RE.test(a.email.trim())) errors.email = 'Enter a valid email address.'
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
    if (!b.type) errors.type = 'Choose what you sell.'
    if (!b.name.trim()) errors.name = 'Enter your business name.'
    if (!b.area) errors.area = 'Choose your area.'
    if (!b.address.trim()) errors.address = 'Enter your street address.'
    return errors
  }

  function validateDocuments(): Errors {
    const errors: Errors = {}
    for (const doc of requiredDocuments.value) {
      const status = state.value.documents[doc.key].status
      if (status === 'uploading') errors[doc.key] = 'Still uploading. Please wait a moment.'
      else if (status !== 'uploaded') errors[doc.key] = 'This document is required.'
    }
    return errors
  }

  function validatePayout(): Errors {
    const p = state.value.payout
    const errors: Errors = {}
    if (!isKenyanMobile(p.mpesaPhone || state.value.account.phone)) {
      errors.mpesaPhone = 'Enter the M-Pesa number you want to be paid on.'
    }
    const anyBankField = p.bank || p.accountNumber || p.accountName
    if (anyBankField) {
      if (!p.bank) errors.bank = 'Choose your bank.'
      if (!/^\d{8,16}$/.test(digitsOnly(p.accountNumber))) errors.accountNumber = 'Enter a valid account number.'
      if (!p.accountName.trim()) errors.accountName = 'Enter the account name.'
    }
    return errors
  }

  function reset() {
    state.value = initialState()
  }

  return {
    state,
    isDocumentRequired,
    requiredDocuments,
    uploadedRequiredCount,
    validateAccount,
    validateBusiness,
    validateDocuments,
    validatePayout,
    reset,
  }
}
