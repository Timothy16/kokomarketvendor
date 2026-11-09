import type { DocumentKey, DocumentState } from './useRegistration'

export interface TrackerStep {
  title: string
  detail: string
  state: 'done' | 'current' | 'upcoming'
}

export type AccountStatus = 'needs-action' | 'in-review' | 'approved' | 'not-approved' | 'suspended' | 'live'

export interface VendorAccount {
  brandName: string
  /** The first shop. More shops come later from the Shops page. */
  shopName: string
  ownerName: string
  /** ISO time the application was submitted. */
  submittedAt: string
  logoUrl: string
  status: AccountStatus
  /** Why the store was not approved or was suspended. */
  reason: string
  /** Orders linked to a suspension, if any. */
  flaggedOrderCount: number
  documents: Record<DocumentKey, DocumentState>
  /** Shop set-up tasks shown on the dashboard. */
  setup: {
    menuItemCount: number
    openingHours: string
    /** WhatsApp numbers that receive new orders (up to 2). */
    staffNumbers: string[]
    /** Packaging fee in KSh; null until set. */
    packagingFee: number | null
    documentsUploaded: number
    documentsTotal: number
    photosAdded: boolean
    contactsVerified: boolean
  }
}

const checked = (): DocumentState => ({ status: 'uploaded', fileName: '', sizeLabel: '', progress: 100, message: '' })

/** First name plus last initial: "Adaeze O." */
export const shortName = (fullName: string) => {
  const [first = '', ...rest] = fullName.trim().split(/\s+/)
  const last = rest.at(-1)
  return last ? `${first} ${last[0]!.toUpperCase()}.` : first
}
export const firstName = (fullName: string) => fullName.trim().split(/\s+/)[0] ?? ''

/**
 * The signed-in vendor's account and review status.
 * Stubbed with sample data until the API exists.
 */
export function useVendorAccount() {
  // TODO: connect API: load the signed-in vendor's account.
  const account = useState<VendorAccount>('vendor-account', () => ({
    brandName: 'Kitchenette',
    shopName: 'Kitchenette Kilimani',
    ownerName: 'Adaeze Okafor',
    submittedAt: '2026-11-04T07:42:00.000Z',
    logoUrl: '',
    status: 'in-review',
    reason: '',
    flaggedOrderCount: 3,
    documents: {
      registration: checked(),
      tax: {
        status: 'rejected',
        fileName: 'KRA_PIN.jpg',
        sizeLabel: '',
        progress: 0,
        message: 'The photo is blurry and the PIN can\'t be read. Please upload a clear copy.',
      },
      id: checked(),
      food: checked(),
    },
    setup: {
      menuItemCount: 0,
      openingHours: '',
      staffNumbers: [],
      packagingFee: null,
      documentsUploaded: 1,
      documentsTotal: 4,
      photosAdded: true,
      contactsVerified: true,
    },
  }))

  /** Called after "Submit for review": moves the account into review. */
  function markSubmitted(details: {
    brandName: string
    shopName: string
    ownerName: string
    logoUrl?: string
    photosAdded: boolean
    documentsUploaded: number
  }) {
    const a = account.value
    Object.assign(a, {
      status: 'in-review',
      brandName: details.brandName.trim() || a.brandName,
      shopName: details.shopName.trim() || a.shopName,
      ownerName: details.ownerName.trim() || a.ownerName,
      logoUrl: details.logoUrl ?? '',
      submittedAt: new Date().toISOString(),
    })
    Object.assign(a.setup, {
      menuItemCount: 0,
      openingHours: '',
      staffNumbers: [],
      packagingFee: null,
      documentsUploaded: details.documentsUploaded,
      photosAdded: details.photosAdded,
      contactsVerified: true,
    })
  }

  async function goLive() {
    // TODO: connect API: publish the shop.
    await new Promise(resolve => setTimeout(resolve, 800))
    account.value.status = 'live'
  }

  async function logOut() {
    // TODO: connect API: end the session.
    await navigateTo('/login')
  }

  return { account, markSubmitted, goLive, logOut }
}
