import type { DocumentKey, DocumentState } from './useRegistration'

export interface TrackerStep {
  title: string
  detail: string
  state: 'done' | 'current' | 'upcoming'
}

export interface VendorAccount {
  storeName: string
  ownerFirstName: string
  /** ISO time the application was submitted. */
  submittedAt: string
  logoUrl: string
  status: 'needs-action' | 'in-review' | 'not-approved' | 'suspended' | 'live'
  /** Why the store was not approved or was suspended. */
  reason: string
  /** Orders linked to a suspension, if any. */
  flaggedOrderCount: number
  documents: Record<Exclude<DocumentKey, 'permit'>, DocumentState>
  /** Go-live checklist shown once the store is approved. */
  setup: {
    menuItemCount: number
    menuReviewed: boolean
    openingHours: string
    deliverySet: boolean
    alertsConnected: boolean
  }
}

const checked = (): DocumentState => ({ status: 'uploaded', fileName: '', sizeLabel: '', progress: 100, message: '' })

/**
 * The signed-in vendor's account and review status.
 * Stubbed with sample data until the API exists.
 */
export function useVendorAccount() {
  // TODO: connect API: load the signed-in vendor's account.
  const account = useState<VendorAccount>('vendor-account', () => ({
    storeName: 'Kitchenette Nairobi',
    ownerFirstName: 'Adaeze',
    submittedAt: '2026-11-04T07:42:00.000Z',
    logoUrl: '',
    status: 'needs-action',
    reason: '',
    flaggedOrderCount: 3,
    documents: {
      registration: checked(),
      kra: {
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
      menuItemCount: 24,
      menuReviewed: true,
      openingHours: 'Mon–Sun · 10:00 AM – 10:00 PM',
      deliverySet: false,
      alertsConnected: false,
    },
  }))

  /** Called after "Submit application": moves the account into review. */
  function markSubmitted(details: { storeName: string, ownerName: string, logoUrl?: string }) {
    Object.assign(account.value, {
      status: 'in-review',
      storeName: details.storeName || account.value.storeName,
      ownerFirstName: details.ownerName.trim().split(/\s+/)[0] || account.value.ownerFirstName,
      logoUrl: details.logoUrl ?? account.value.logoUrl,
      submittedAt: new Date().toISOString(),
    })
  }

  async function goLive() {
    // TODO: connect API: publish the store.
    await new Promise(resolve => setTimeout(resolve, 800))
    account.value.status = 'live'
    await navigateTo('/dashboard')
  }

  async function logOut() {
    // TODO: connect API: end the session.
    await navigateTo('/login')
  }

  return { account, markSubmitted, goLive, logOut }
}
