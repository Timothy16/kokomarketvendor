import type { Currency, DocumentKey, DocumentState, PayoutFrequency } from './useRegistration'
import { emptyDocument } from './useRegistration'
import type { OnboardingFile, ShopApiStatus, ShopApplication, VendorProfile } from '#shared/types/vendor-api'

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
  /** App id. Sample shops keep their sample id so the sample menu and orders still show. */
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
  /** Open right now, from the shop's opening hours. */
  open: boolean
  /** Paused by the vendor: an ISO time, 'manual' (until turned back on) or null. */
  pausedUntil: string | null
  payout: ShopPayout
  setup: {
    menuItemCount: number
    openingHours: string
    /** WhatsApp numbers that receive this shop's new orders (up to 2). */
    staffNumbers: string[]
    /** Packaging fee in KSh; null until set. */
    packagingFee: number | null
    photosAdded: boolean
  }
  /** Today's figures. TODO: load from the orders API. */
  today: {
    orders: number
    /** Orders on the same weekday last week, for "+5 vs last Friday". */
    ordersLastWeek: number
    sales: number
    delivery: number
    pickup: number
    /** Average seconds to accept an order. */
    avgAcceptSeconds: number
    paidOut: number
    /** For daily/weekly/monthly payouts: "Pays at 9 PM". */
    paysAt: string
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
  /** Orders linked to a suspension, if any. */
  flaggedOrderCount: number
  documents: Record<DocumentKey, DocumentState>
  documentsUploaded: number
  documentsTotal: number
  contactsVerified: boolean
  /** New orders waiting to be accepted (sidebar badge). */
  newOrderCount: number
  shops: VendorShop[]
}

const checked = (): DocumentState => ({ status: 'uploaded', fileName: '', sizeLabel: '', progress: 100, message: '' })
/** A document the API has on file (it returns no file name). */
const onFile = checked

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

// Sample images; the team adds them to public/images/demo. Logos fall back to initials, covers to a green tile.
export const DEMO_IMAGES = {
  logo: '/images/demo/kitchenette-logo.png',
  avatar: '/images/demo/avatar-adaeze.jpg',
  coverKilimani: '/images/demo/cover-kilimani.jpg',
  coverWestlands: '/images/demo/cover-westlands.jpg',
}

const emptyToday = (): VendorShop['today'] => ({
  orders: 0, ordersLastWeek: 0, sales: 0, delivery: 0, pickup: 0, avgAcceptSeconds: 0, paidOut: 0, paysAt: '',
})

function kilimani(): VendorShop {
  return {
    id: 'kilimani',
    name: 'Kitchenette Kilimani',
    area: 'Kilimani',
    landmark: 'Opposite Yaya Centre, Argwings Kodhek Rd',
    phone: '712345678',
    logoUrl: DEMO_IMAGES.logo,
    coverUrl: DEMO_IMAGES.coverKilimani,
    status: 'live',
    open: true,
    pausedUntil: null,
    payout: { method: 'M-Pesa', account: '+254 712 ••• 678', currency: 'KES', frequency: 'instant' },
    setup: {
      menuItemCount: 32,
      openingHours: 'Mon–Sun · 10:00 AM – 10:00 PM',
      staffNumbers: ['+254 712 345 678', '+254 733 551 902'],
      packagingFee: 100,
      photosAdded: true,
    },
    today: {
      orders: 14,
      ordersLastWeek: 9,
      sales: 32400,
      delivery: 11,
      pickup: 3,
      avgAcceptSeconds: 48,
      paidOut: 27600,
      paysAt: '',
    },
  }
}

function westlands(): VendorShop {
  return {
    id: 'westlands',
    name: 'Kitchenette Westlands',
    area: 'Westlands',
    landmark: 'Behind Sarit Centre, Lower Kabete Rd',
    phone: '722104330',
    logoUrl: DEMO_IMAGES.logo,
    coverUrl: DEMO_IMAGES.coverWestlands,
    status: 'setting-up',
    open: false,
    pausedUntil: null,
    payout: { method: 'Equity Bank', account: '••• 7731', currency: 'KES', frequency: 'daily' },
    setup: {
      menuItemCount: 0,
      openingHours: 'Mon–Sat · 9:00 AM – 9:00 PM',
      staffNumbers: [],
      packagingFee: null,
      photosAdded: true,
    },
    today: { ...emptyToday(), paysAt: 'Pays at 9 PM' },
  }
}

/** Sample account: approved, one live shop and one being set up. */
function approvedSample(): VendorAccount {
  return {
    brandName: 'Kitchenette',
    ownerName: 'Adaeze Okafor',
    avatarUrl: DEMO_IMAGES.avatar,
    submittedAt: '2026-11-04T07:42:00.000Z',
    status: 'approved',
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
    documentsUploaded: 4,
    documentsTotal: 4,
    contactsVerified: true,
    newOrderCount: 1,
    shops: [kilimani(), westlands()],
  }
}

/** Sample account: just submitted, one shop, nothing set up. Matches the registration flow's end state. */
function inReviewSample(): VendorAccount {
  const shop = kilimani()
  Object.assign(shop, { status: 'setting-up', open: false, logoUrl: '', coverUrl: '', today: emptyToday() })
  shop.setup = { menuItemCount: 0, openingHours: '', staffNumbers: [], packagingFee: null, photosAdded: true }
  return {
    ...approvedSample(),
    avatarUrl: '',
    status: 'in-review',
    documentsUploaded: 1,
    newOrderCount: 0,
    shops: [shop],
  }
}

/** First name plus last initial: "Adaeze O." */
export const shortName = (fullName: string) => {
  const [first = '', ...rest] = fullName.trim().split(/\s+/)
  const last = rest.at(-1)
  return last ? `${first} ${last[0]!.toUpperCase()}.` : first
}
export const firstName = (fullName: string) => fullName.trim().split(/\s+/)[0] ?? ''

/** Short label for a shop's payout: "M-Pesa · +254 712 ••• 678". */
export const payoutAccountLabel = (payout: ShopPayout) => `${payout.method} · ${payout.account}`

/**
 * The signed-in vendor's account, its shops and review status.
 * Stubbed with sample data until the API exists.
 */
export function useVendorAccount() {
  // Sample data, with the signed-in vendor's name, shops and review status laid over it (applyProfile).
  const account = useState<VendorAccount>('vendor-account', approvedSample)
  const nuxtApp = useNuxtApp()

  /** 'all' or a shop id. Only approved accounts with several shops can pick "All shops". */
  const selectedShopId = useState<string>('vendor-selected-shop', () => 'all')

  const isApproved = computed(() => account.value.status === 'approved')
  const shops = computed(() => account.value.shops)
  /** The shop the pre-approval screens are about. */
  const firstShop = computed(() => account.value.shops[0]!)
  const selectedShop = computed(() =>
    selectedShopId.value === 'all' ? null : shops.value.find(s => s.id === selectedShopId.value) ?? null,
  )
  /** Shops the current view covers: the selected one, or all of them. */
  const shopsInView = computed(() => (selectedShop.value ? [selectedShop.value] : shops.value))

  function selectShop(id: string) {
    selectedShopId.value = id
  }

  /** Adds a shop after approval. It starts empty and is reviewed before it can go live. */
  function addShop(shop: Pick<VendorShop, 'name' | 'area' | 'landmark' | 'phone' | 'logoUrl' | 'coverUrl' | 'payout'>) {
    // TODO: connect API: create the shop.
    const base = shop.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'shop'
    let id = base
    for (let n = 2; shops.value.some(s => s.id === id); n++) id = `${base}-${n}`
    account.value.shops.push({
      ...shop,
      id,
      status: 'setting-up',
      open: false,
      pausedUntil: null,
      setup: { menuItemCount: 0, openingHours: '', staffNumbers: [], packagingFee: null, photosAdded: Boolean(shop.logoUrl && shop.coverUrl) },
      today: emptyToday(),
    })
    return id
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
   * "Shop open" switch in the top bar: opens or pauses the live shops in view.
   * On screen only. TODO: connect API (pausing a shop overrides its opening hours).
   */
  function setShopsOpen(open: boolean) {
    shopsInView.value.filter(s => s.status === 'live').forEach((s) => {
      s.open = open
      s.pausedUntil = open ? null : 'manual'
    })
  }

  /** "Pause the shop" on the Hours tab: minutes, 'today' (rest of today) or 'manual'. On screen only. */
  function pauseShop(id: string, length: number | 'today' | 'manual') {
    const shop = shops.value.find(s => s.id === id)
    if (!shop) return
    // TODO: connect API: pause the shop (and resume it automatically when the time is up).
    shop.open = false
    if (length === 'manual') {
      shop.pausedUntil = 'manual'
    }
    else if (length === 'today') {
      const end = new Date()
      end.setHours(23, 59, 0, 0)
      shop.pausedUntil = end.toISOString()
    }
    else {
      shop.pausedUntil = new Date(Date.now() + length * 60_000).toISOString()
    }
  }

  function resumeShop(id: string) {
    const shop = shops.value.find(s => s.id === id)
    if (!shop) return
    shop.open = true
    shop.pausedUntil = null
  }

  async function goLive(id: string) {
    // TODO: connect API: publish the shop.
    await new Promise(resolve => setTimeout(resolve, 800))
    const shop = shops.value.find(s => s.id === id)
    if (shop) shop.status = 'live'
  }

  /**
   * The signed-in vendor from GET /vendor/me: real owner name, shop names and review status,
   * plus the uploaded documents (GET /vendor/onboarding/files). A document with a replacement
   * requested puts the account in "needs-action".
   * Everything else (menu, orders, numbers, set-up) stays sample data until those APIs exist.
   */
  function applyProfile(me: VendorProfile, application: ShopApplication | null, files: OnboardingFile[] = []) {
    const first = me.shops[0]
    const approved = Boolean(first?.isApproved)
    const next = approved ? approvedSample() : inReviewSample()
    next.ownerName = me.fullName
    next.brandName = me.brandName?.trim() || first?.name || me.fullName
    next.avatarUrl = ''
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
      next.submittedAt = application?.submittedAt ?? next.submittedAt
    }
    if (me.shops.length) {
      next.shops = me.shops.map((shop, i) => {
        const base = next.shops[i] ?? { ...(approved ? kilimani() : next.shops[0]!), id: `shop-${i + 1}` }
        const logoUrl = shop.shopLogoUrl ?? ''
        const coverUrl = shop.shopCoverUrl ?? ''
        const apiStatus = SHOP_API_STATUSES.find(s => s === shop.status)
        return {
          ...base,
          name: shop.name,
          apiId: shop.id,
          apiStatus,
          status: apiStatus === 'live' ? 'live' : 'setting-up',
          area: shop.area?.trim() ?? '',
          landmark: shop.landmark?.trim() ?? '',
          logoUrl,
          coverUrl,
          setup: { ...base.setup, photosAdded: Boolean(logoUrl && coverUrl) },
        }
      })
    }
    account.value = next
    selectedShopId.value = 'all'
  }

  /** Back to the sample account (after log out). */
  function resetSample() {
    account.value = approvedSample()
    selectedShopId.value = 'all'
  }

  async function logOut() {
    await nuxtApp.runWithContext(() => useVendorSession().signOut())
    await navigateTo('/login')
  }

  /** Dev only: switch the sample account between "not approved yet" and "approved". */
  function setPreviewState(state: 'in-review' | 'approved') {
    account.value = state === 'approved' ? approvedSample() : inReviewSample()
    selectedShopId.value = 'all'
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
    resetSample,
    addShop,
    updateShop,
    setShopsOpen,
    pauseShop,
    resumeShop,
    goLive,
    logOut,
    setPreviewState,
  }
}
