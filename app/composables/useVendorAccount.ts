import type { Currency, DocumentKey, DocumentState, PayoutFrequency } from './useRegistration'
import { emptyDocument } from './useRegistration'
import type { OnboardingFile, ShopApiStatus, ShopApplication, VendorProfile, VendorShopDetails } from '#shared/types/vendor-api'

const SHOP_API_STATUSES: ShopApiStatus[] = ['pending_review', 'setup_pending', 'live', 'rejected']

export interface TrackerStep {
  title: string
  detail: string
  state: 'done' | 'current' | 'upcoming'
}

/** Review status of the business. Once approved, each shop has its own status. */
export type AccountStatus = 'needs-action' | 'in-review' | 'approved' | 'not-approved' | 'suspended'

export interface ShopPayout {
  /** "M-Pesa" or the bank name. */
  method: string
  /** "+254 712 ••• 678" or "••• 7731". */
  account: string
  currency: Currency
  frequency: PayoutFrequency
}

export interface VendorShop {
  /** The shop's id (the same as its API id). */
  id: string
  /** The shop's id in the API, once the vendor is signed in. */
  apiId?: string
  name: string
  area: string
  landmark: string
  phone: string
  logoUrl: string
  coverUrl: string
  /** setting-up until approved, set up and put live by the vendor. */
  status: 'setting-up' | 'live'
  /** The shop's status in the API (real shops only): pending_review, setup_pending, live or rejected. */
  apiStatus?: ShopApiStatus
  /** From GET /vendor/shops: set-up progress as the API counts it. */
  progress?: VendorShopDetails['setup']
  /** From GET /vendor/shops: can be picked as "Same as this shop" for a new shop's payout. */
  canReusePayout?: boolean
  /** From GET /vendor/shops; null until known. */
  payout: ShopPayout | null
  setup: {
    menuItemCount: number
    /** WhatsApp numbers that receive this shop's new orders (Order alerts, not connected yet). */
    staffNumbers: string[]
    photosAdded: boolean
  }
}

export interface VendorAccount {
  brandName: string
  ownerName: string
  avatarUrl: string
  /** ISO time the application was submitted. */
  submittedAt: string
  status: AccountStatus
  /** Why the business was not approved or was suspended. */
  reason: string
  documents: Record<DocumentKey, DocumentState>
  documentsUploaded: number
  documentsTotal: number
  shops: VendorShop[]
}

/** A document the API has on file. */
const onFile = (): DocumentState => ({ status: 'uploaded', fileName: '', sizeLabel: '', progress: 100, message: '' })

/** Upload kinds from the API ("vendor:kra_pin_certificate" → "kra_pin_certificate") to the account's document slots. */
const DOCUMENT_KEY_BY_KIND: Record<string, DocumentKey> = {
  business_registration_certificate: 'registration',
  kra_pin_certificate: 'tax',
  owner_id_or_passport: 'id',
  food_handler_or_health_certificate: 'food',
}

/** "vendor:kra_pin_certificate" → "tax"; undefined for shop images and unknown kinds. */
export const documentKeyFor = (type: string): DocumentKey | undefined => DOCUMENT_KEY_BY_KIND[type.split(':').pop() ?? '']

/** Shown when a replacement is requested without a reason. */
export const REPLACEMENT_FALLBACK = 'We need a clearer copy of this document. Please upload it again.'

/** The latest file per document type, leaving out the shop logo and cover. */
export function documentFiles(files: OnboardingFile[]) {
  const latest = new Map<string, OnboardingFile>()
  for (const file of files) {
    if (!documentKeyFor(file.type)) continue
    const seen = latest.get(file.type)
    if (!seen || file.uploadedAt > seen.uploadedAt) latest.set(file.type, file)
  }
  return [...latest.values()]
}

/** A shop with nothing known yet; the API fills it in. */
function emptyShop(id: string): VendorShop {
  return {
    id,
    name: '',
    area: '',
    landmark: '',
    phone: '',
    logoUrl: '',
    coverUrl: '',
    status: 'setting-up',
    payout: null,
    setup: { menuItemCount: 0, staffNumbers: [], photosAdded: false },
  }
}

/** Signed out, or before GET /vendor/me answers. */
function emptyAccount(): VendorAccount {
  return {
    brandName: '',
    ownerName: '',
    avatarUrl: '',
    submittedAt: '',
    status: 'in-review',
    reason: '',
    documents: { registration: emptyDocument(), tax: emptyDocument(), id: emptyDocument(), food: emptyDocument() },
    documentsUploaded: 0,
    documentsTotal: 4,
    shops: [],
  }
}

/** First name plus last initial: "Funmi O." */
export const shortName = (fullName: string) => {
  const [first = '', ...rest] = fullName.trim().split(/\s+/)
  const last = rest.at(-1)
  return last ? `${first} ${last[0]!.toUpperCase()}.` : first
}
export const firstName = (fullName: string) => fullName.trim().split(/\s+/)[0] ?? ''

/** A payout from GET /vendor/shops, as the app shows it. */
function toShopPayout(p: NonNullable<VendorShopDetails['payout']>): ShopPayout {
  return {
    method: p.method === 'mpesa' ? 'M-Pesa' : 'Bank',
    account: p.maskedAccount,
    currency: p.currency as Currency,
    frequency: p.frequency as PayoutFrequency,
  }
}

/** Short label for a shop's payout: "M-Pesa · +254 712 ••• 678". */
export const payoutAccountLabel = (payout: ShopPayout) => `${payout.method} · ${payout.account}`

/** The signed-in vendor's account, its shops and review status (GET /vendor/me and GET /vendor/shops). */
export function useVendorAccount() {
  const account = useState<VendorAccount>('vendor-account', emptyAccount)
  const nuxtApp = useNuxtApp()

  /** The picked shop, kept in a cookie so it survives a reload (only the id; the API checks every request). */
  const shopCookie = useCookie<string>('koko_selected_shop', { default: () => 'all', sameSite: 'lax', maxAge: 60 * 60 * 24 * 365 })
  /** 'all' or a shop id. Only approved accounts with several shops can pick "All shops". */
  const selectedShopId = useState<string>('vendor-selected-shop', () => shopCookie.value || 'all')

  const isApproved = computed(() => account.value.status === 'approved')
  const shops = computed(() => account.value.shops)
  /** The shop the pre-approval screens are about (an empty one while signed out). */
  const firstShop = computed(() => account.value.shops[0] ?? emptyShop(''))
  const selectedShop = computed(() =>
    selectedShopId.value === 'all' ? null : shops.value.find(s => s.id === selectedShopId.value) ?? null,
  )
  /** Shops the current view covers: the selected one, or all of them. */
  const shopsInView = computed(() => (selectedShop.value ? [selectedShop.value] : shops.value))

  function selectShop(id: string) {
    selectedShopId.value = id
    shopCookie.value = id
  }

  function updateShop(id: string, changes: Partial<Pick<VendorShop, 'name' | 'area' | 'landmark' | 'phone' | 'logoUrl' | 'coverUrl' | 'payout'>>) {
    // TODO: connect API: save the shop's details.
    const shop = shops.value.find(s => s.id === id)
    if (!shop) return
    Object.assign(shop, changes)
    if (changes.logoUrl !== undefined || changes.coverUrl !== undefined) {
      shop.setup.photosAdded = Boolean(shop.logoUrl && shop.coverUrl)
    }
  }

  /**
   * The signed-in vendor from GET /vendor/me: real owner name, shop names and review status,
   * plus the uploaded documents (GET /vendor/onboarding/files). A document with a replacement
   * requested puts the account in "needs-action".
   */
  function applyProfile(me: VendorProfile, application: ShopApplication | null, files: OnboardingFile[] = [], details: VendorShopDetails[] | null = null) {
    const first = me.shops[0]
    const approved = Boolean(first?.isApproved)
    const next = emptyAccount()
    next.status = approved ? 'approved' : 'in-review'
    next.ownerName = me.fullName
    next.brandName = me.brandName?.trim() || first?.name || me.fullName
    // Documents: the uploaded files and their review status, else what /vendor/me lists. No sample documents.
    const documents = documentFiles(files)
    const byKey = new Map<DocumentKey, OnboardingFile | null>()
    for (const file of documents) byKey.set(documentKeyFor(file.type)!, file)
    if (!documents.length) {
      for (const d of me.businessDocuments ?? []) {
        const key = documentKeyFor(d.type)
        if (key) byKey.set(key, null)
      }
    }
    next.documents = Object.fromEntries((Object.keys(next.documents) as DocumentKey[]).map((key) => {
      if (!byKey.has(key)) return [key, emptyDocument()]
      const file = byKey.get(key)
      if (file?.reviewStatus === 'replacement_requested') {
        return [key, { status: 'rejected', fileName: file.fileName, sizeLabel: '', progress: 0, message: file.reviewReason || REPLACEMENT_FALLBACK }]
      }
      return [key, { ...onFile(), fileName: file?.fileName ?? '' }]
    })) as VendorAccount['documents']
    next.documentsUploaded = Object.values(next.documents).filter(d => d.status === 'uploaded').length
    if (!approved) {
      const status = (application?.status ?? first?.applicationStatus ?? '').toLowerCase()
      const needsDocuments = Object.values(next.documents).some(d => d.status === 'rejected')
      next.status = ['rejected', 'declined', 'not_approved'].includes(status)
        ? 'not-approved'
        : needsDocuments ? 'needs-action' : 'in-review'
      next.reason = application?.decisionReason ?? ''
      next.submittedAt = application?.submittedAt ?? ''
    }
    // Shops from GET /vendor/shops (with payout and progress), else the summary in /vendor/me.
    const list = details ?? me.shops
    next.shops = list.map((shop) => {
      const base = emptyShop(shop.id)
      const logoUrl = shop.shopLogoUrl ?? ''
      const coverUrl = shop.shopCoverUrl ?? ''
      const apiStatus = SHOP_API_STATUSES.find(s => s === shop.status)
      const more = 'setup' in shop
        ? {
            progress: shop.setup,
            canReusePayout: shop.canReusePayout,
            payout: shop.payout ? toShopPayout(shop.payout) : null,
          }
        : {}
      return {
        ...base,
        ...more,
        // The API id, so the remembered shop stays the same shop.
        id: shop.id,
        name: shop.name,
        apiId: shop.id,
        apiStatus,
        status: apiStatus === 'live' ? 'live' : 'setting-up',
        area: shop.area?.trim() ?? '',
        landmark: shop.landmark?.trim() ?? '',
        logoUrl,
        coverUrl,
        setup: {
          ...base.setup,
          menuItemCount: 'menuItemCount' in shop ? shop.menuItemCount : base.setup.menuItemCount,
          photosAdded: Boolean(logoUrl && coverUrl),
        },
      }
    })
    account.value = next
    // Keep the picked shop through every refresh; fall back to All shops if it's gone.
    if (selectedShopId.value !== 'all' && !next.shops.some(s => s.id === selectedShopId.value)) selectShop('all')
  }

  /** Forget the account (after log out). */
  function resetAccount() {
    account.value = emptyAccount()
    selectShop('all')
  }

  async function logOut() {
    await nuxtApp.runWithContext(() => useVendorSession().signOut())
    await navigateTo('/login')
  }

  return {
    account,
    shops,
    firstShop,
    isApproved,
    selectedShopId,
    selectedShop,
    shopsInView,
    selectShop,
    applyProfile,
    resetAccount,
    updateShop,
    logOut,
  }
}
