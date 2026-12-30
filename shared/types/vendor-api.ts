/** Shapes of the Koko Market vendor API (/api/v1/vendor/**). */

/** Error bodies are RFC 7807 problem documents. */
export interface ApiProblem {
  type?: string
  title?: string
  status?: number
  code?: string
  detail?: string
  requestId?: string
}

export type ShopApiStatus = 'pending_review' | 'setup_pending' | 'live' | 'rejected'

export interface VendorShopSummary {
  id: string
  name: string
  /** pending_review (awaiting a decision), setup_pending (approved, being set up), live or rejected. */
  status: ShopApiStatus | string
  market: string
  applicationId: string | null
  /** e.g. "pending", "approved", "rejected". */
  applicationStatus: string | null
  isApproved: boolean
  capabilities: {
    manageCatalog: boolean
    manageHours: boolean
    orders: boolean
    payouts: boolean
  }
  /** Area name, e.g. "Kilimani". */
  area?: string | null
  landmark?: string | null
  /** Our API path to the image (/api/v1/vendor/onboarding/files/{id}/content); null when not uploaded. */
  shopLogoUrl?: string | null
  shopCoverUrl?: string | null
}

/** A business document on the account. `type` is the upload code, e.g. "vendor:kra_pin_certificate". */
export interface VendorBusinessDocument {
  type: string
  /** Signed storage URL that expires after a few minutes. */
  url: string
}

/** GET /vendor/me, and the reply to login, verify and reset-password. */
export interface VendorProfile {
  vendorId: string
  fullName: string
  email: string
  phone: string
  hasSubmittedOnboarding: boolean
  /** e.g. "not_submitted", "submitted". */
  onboardingStatus: string
  shops: VendorShopSummary[]
  /** Present once onboarding is submitted. */
  brandName?: string | null
  businessDocuments?: VendorBusinessDocument[]
}

export interface RegisterBody {
  email: string
  fullName: string
  /** E.164, e.g. "+254712345678". */
  phone: string
  password: string
  termsAccepted: true
}

export type CategoryStatus = 'LIVE' | 'COMING_SOON' | 'HIDDEN'

export interface OnboardingCategory {
  id: string
  name: string
  status: CategoryStatus | string
}

export interface DocumentRequirement {
  /** Upload type, e.g. "vendor:kra_pin_certificate". */
  code: string
  kind: string
  scope: 'vendor' | 'shop' | string
  label: string
  requiredForApproval: boolean
}

export type PayoutMethodCode = 'mpesa' | 'bank'

/** GET /vendor/onboarding/options?country=KE&market=KE */
export interface OnboardingOptions {
  markets: { code: string, currencyCode: string }[]
  countries: { code: string, name: string }[]
  categories: OnboardingCategory[]
  market: { code: string, currency: string }
  areas: { code: string, name: string }[]
  commission: { deliveryRateBps: number, pickupRateBps: number }
  payoutOptions: { currency: string, method: PayoutMethodCode | string }[]
  payoutFrequencies: string[]
  documentPolicy: {
    country: string
    version: number
    requirements: DocumentRequirement[]
  }
  uploads: {
    documentContentTypes: string[]
    shopImageContentTypes: string[]
    maxFileBytes: number
    maxFiles: number
  }
}

/** Upload types besides the document codes. */
export type ShopImageType = 'shop_logo' | 'shop_cover'

/** POST /vendor/onboarding/files (one file) and GET /vendor/onboarding/files. */
export interface OnboardingFile {
  fileId: string
  type: string
  country: string
  fileName: string
  contentType: string
  size: number
  uploadedAt: string
  expiresAt: string | null
  /** Documents after submit: "pending", "accepted" or "replacement_requested". Null for shop images. */
  reviewStatus?: 'pending' | 'accepted' | 'replacement_requested' | null
  /** Why a replacement was requested. */
  reviewReason?: string | null
  /** The file itself, through the API (e.g. /api/v1/vendor/onboarding/files/{id}/content). */
  url?: string
}

export type SubmitPayout
  = | { currency: string, method: 'mpesa', frequency: string, phone: string }
    | { currency: string, method: 'bank', frequency: string, bankName: string, accountName: string, accountNumber: string }

/** POST /vendor/onboarding/submit */
export interface OnboardingSubmission {
  business: { brandName: string, country: string, categoryIds: string[] }
  shop: { market: string, name: string, areaName: string, landmark: string, phone: string }
  termsAccepted: true
  payout: SubmitPayout
}

export interface OnboardingSubmitted {
  vendorId: string
  shopId: string
  applicationId: string
  status: string
}

/** GET /vendor/shop-applications/{applicationId} */
export interface ShopApplication {
  id: string
  shopId: string
  /** e.g. "pending", "approved", "rejected". */
  status: string
  submittedAt: string
  decisionReason: string | null
  decidedAt: string | null
}

/** A menu category (the API calls them sections): GET/POST /vendor/shops/{shopId}/menu/sections. */
export interface MenuSection {
  id: string
  name: string
  /** Hidden categories are left off the shop page. */
  visible: boolean
  position: number
  version: number
  addedBy: 'ADMIN' | 'VENDOR'
  itemCount: number
  /** Not filled in yet; shown as "—". */
  usedAsChoicesIn?: unknown[]
}

/** Prices as decimal strings: the vendor's own, and what customers pay for pickup and delivery. */
export interface MenuPrice {
  vendor: string
  pickup: string
  delivery: string
}

/** A grocery pack size. */
export interface MenuVariant {
  id: string
  label: string
  inStock: boolean
  price: MenuPrice
}

export interface MenuListItem {
  id: string
  version: number
  kind: 'MEAL' | 'GROCERY'
  sectionId: string
  name: string
  description: string | null
  brand: string | null
  prepMinutes: number | null
  /** The On switch. */
  available: boolean
  soldOut: boolean
  /** Up to 3; the first is the cover. */
  photos: { id: string, url: string }[]
  choiceGroupCount: number
  position: number
  price: MenuPrice
  variants: MenuVariant[]
}

/** A choice group as GET /menu/items/{itemId} returns it. */
export interface MenuItemChoiceGroup {
  id: string
  question: string
  source: 'ITEM' | 'CUSTOM'
  sectionId: string | null
  sectionName: string | null
  minSelect: number
  maxSelect: number
  required: boolean
  options: { id: string, itemId: string | null, name: string, price: MenuPrice, available: boolean }[]
}

/**
 * GET /vendor/shops/{shopId}/menu/items/{itemId}, and the answer to PATCH …/availability.
 * Meals also carry one variant with no label; their price is `price`.
 */
export interface MenuItemDetails extends MenuListItem {
  currency: { code: string, minorUnits: number }
  choiceGroups: MenuItemChoiceGroup[]
  usedAsChoicesIn: unknown[]
}

/** Status filter for GET /vendor/shops/{shopId}/menu. */
export type MenuStatusFilter = 'all' | 'on' | 'sold_out'

/** GET /vendor/shops/{shopId}/menu?sectionId&status&q: every category, with the items that match. */
export interface ShopMenuList {
  currency: { code: string, minorUnits: number }
  commission: { pickupPercent: number, deliveryPercent: number }
  /** All items in the shop, whatever the filters. */
  totalItems: number
  sections: {
    id: string
    name: string
    addedBy: 'ADMIN' | 'VENDOR'
    visible: boolean
    /** All items in the category, whatever the filters. */
    itemCount: number
    /** Only the items that match the filters. */
    items: MenuListItem[]
  }[]
}

/** GET /vendor/shops/{shopId}: what the shop may sell and its menu settings. */
export interface ShopContext {
  id: string
  name: string
  status: ShopApiStatus
  menuEditable: boolean
  currency: { code: string, minorUnits: number }
  commission: { pickupPercent: number, deliveryPercent: number }
  storeTypes: { id: string, name: string, catalogKind: string }[]
  allowedItemKinds: MenuListItem['kind'][]
  packagingFee: PackagingFee
}

/** POST /vendor/shops/{shopId}/menu/photos: one JPEG or PNG up to 5 MiB. The id goes in an item's photoIds. */
export interface MenuPhotoUpload {
  id: string
  url: string
  contentType: string
  size: number
  expiresAt: string
}

/** A choice group on a new meal: items from a category (ITEM) or typed in (CUSTOM). */
export type CreateChoiceGroup = { question: string, minSelect: number, maxSelect: number } & (
  | { source: 'ITEM', sectionId: string, options: { itemId: string }[] }
  | { source: 'CUSTOM', options: { name: string, price: string }[] }
)

/** POST /vendor/shops/{shopId}/menu/items. Prices are decimal strings. */
export type CreateMenuItemBody = {
  sectionId: string
  name: string
  description?: string
  available: boolean
  photoIds?: string[]
} & (
  | { kind: 'MEAL', price: string, prepMinutes: number, choiceGroups?: CreateChoiceGroup[] }
  | { kind: 'GROCERY', brand?: string, variants: { label: string, price: string, inStock: boolean }[] }
)

/** PUT …/menu/items/{itemId}: saved pack sizes, groups and options keep their id; new ones have none. */
export type UpdateChoiceGroup = { id?: string, question: string, minSelect: number, maxSelect: number } & (
  | { source: 'ITEM', sectionId: string, options: { id?: string, itemId: string }[] }
  | { source: 'CUSTOM', options: { id?: string, name: string, price: string }[] }
)

export type UpdateMenuItemBody = {
  sectionId: string
  name: string
  description: string
  available: boolean
  photoIds: string[]
} & (
  | { price: string, prepMinutes: number, choiceGroups: UpdateChoiceGroup[] }
  | { brand: string, variants: { id?: string, label: string, price: string, inStock: boolean }[] }
)

/** GET/PUT /vendor/shops/{shopId}/packaging-fee. Amount is a decimal string. */
export interface PackagingFee {
  configured: boolean
  enabled: boolean
  amount: string
  currency: { code: string, minorUnits: number }
}

/** GET /vendor/shops: one shop with its payout and set-up progress. */
export interface VendorShopDetails {
  id: string
  name: string
  status: ShopApiStatus | string
  applicationId: string | null
  applicationStatus: string | null
  area: string | null
  landmark: string | null
  pin: ShopPin | null
  shopLogoUrl: string | null
  shopCoverUrl: string | null
  menuItemCount: number
  payout: { currency: string, method: PayoutMethodCode | string, frequency: string, maskedAccount: string } | null
  /** Can be picked as "Same as this shop" for a new shop's payout. */
  canReusePayout: boolean
  setup: { doneCount: number, stepCount: number, nextStep: string | null, canGoLive: boolean }
}

/** One step of GET /vendor/shops/{shopId}/overview. */
export interface ShopSetupStep {
  /** menu, hours, staffNumbers, packagingFee, documents, verifyContact. */
  key: string
  state: 'done' | 'todo' | string
  optional: boolean
  progress: { done: number, total: number } | null
  blocksGoLive: boolean
}

/** GET /vendor/shops/{shopId}/overview: the shop's set-up steps and whether it can go live. */
export interface ShopOverview {
  shopId: string
  status: ShopApiStatus | string
  doneCount: number
  stepCount: number
  steps: ShopSetupStep[]
  goLive: { allowed: boolean, blockers: string[] }
}

/** One day in GET/PUT /vendor/shops/{shopId}/hours. Times are "HH:mm" in the shop's time zone. */
export interface ShopDayHours {
  day: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'
  open: boolean
  opensAt: string | null
  closesAt: string | null
}

/** GET /vendor/shops/{shopId}/hours; also the answer to PUT hours, pause, resume and prep-time. */
export interface ShopHours {
  configured: boolean
  timeZone: string
  days: ShopDayHours[]
  defaultPrepMinutes: number
  availability: {
    state: 'open' | 'closed' | 'paused' | string
    nextChangeAt: string | null
    nextState: string | null
  }
}

export type PauseDuration = '30_minutes' | '1_hour' | '2_hours' | 'rest_of_today' | 'until_resumed'

/** What PUT /vendor/shops/{shopId}/pickup-delivery takes. Money is a decimal string or null. */
export interface PickupDeliveryBody {
  deliveryEnabled: boolean
  pickupEnabled: boolean
  pickupInstructions: string | null
  minimumOrder: string | null
}

/** GET/PUT /vendor/shops/{shopId}/pickup-delivery. The fee and area are set by Koko Market. */
export interface ShopPickupDelivery extends PickupDeliveryBody {
  currency: { code: string, minorUnits: number }
  deliveryFee: {
    type: 'per_km' | 'flat' | string
    fee: string | null
    startingFee: string | null
    perKm: string | null
    minimumFee: string | null
  }
  deliveryArea: { maxDistanceKm: string | null, center: unknown }
}

/** GET /vendor/shops/{shopId}/payout and PUT …/payout/frequency. */
export interface ShopPayoutDetails {
  currency: string
  method: PayoutMethodCode | string
  frequency: string
  maskedAccount: string
}

/** What PUT /vendor/shops/{shopId}/profile takes. */
export interface ShopProfileBody {
  name: string
  landmark: string
  shopPhone: string | null
  about: string | null
  cuisineTags: string[]
}

/** GET/PUT /vendor/shops/{shopId}/profile. */
export interface ShopProfile extends ShopProfileBody {
  area: string | null
  cuisineTagOptions: { code: string, label: string }[]
}

export interface ShopPin {
  latitude: number
  longitude: number
}

/** POST /vendor/shops */
export interface CreateShopBody {
  name: string
  areaName: string
  landmark: string
  phone: string
  pin?: ShopPin
  /** From POST /vendor/new-shop/files (logo and cover). */
  fileIds: string[]
  payout: { sameAsShopId: string } | { account: SubmitPayout }
}

/** Today's figures for one shop, or for all shops together. */
export interface TodayFigures {
  orders: { total: number, delivery: number, pickup: number, sameDayLastWeek: number }
  acceptance: { averageSeconds: number | null, acceptedOrders: number, limitSeconds: number }
}
interface TodaySales { currency: { code: string, minorUnits: number }, amount: string, completedOrders: number }

/** GET /vendor/shops/{shopId}/orders/today (and one row of GET /vendor/orders/today). */
export interface ShopToday extends TodayFigures {
  shopId: string
  name: string
  currency: { code: string, minorUnits: number }
  dayStartedAt: string
  sales: { amount: string, completedOrders: number }
}

/** GET /vendor/orders/today: a row per shop and the All shops totals (sales per currency). */
export interface AllShopsToday {
  shops: ShopToday[]
  allShops: TodayFigures & { sales: TodaySales[] }
}

// ---------- Orders ----------

/** "with_rider" orders sit in the Ready column; history has "done" and "cancelled". */
export type OrderState = 'new' | 'preparing' | 'ready' | 'with_rider' | 'done' | 'cancelled'
/** Buttons the order may show, e.g. "accept", "decline", "ready", "collect". */
export type OrderAction = string
/** An option as the list sends it (a name, or the full option). */
export type OrderListOption = string | { group?: string, name: string, price?: string }

/** One order on the live board or in history. Amounts are the shop's own prices. */
export interface OrderSummary {
  id: string
  code: string
  type: 'delivery' | 'pickup'
  state: OrderState
  actions: OrderAction[]
  placedAt: string
  acceptBy: string | null
  readyBy: string | null
  readyAt: string | null
  handedOverAt: string | null
  /** "Testorder01 F." */
  customer: string
  area: string | null
  /** The rider's name. */
  rider: string | null
  items: { quantity: number, name: string, size: string | null, options: OrderListOption[] }[]
  amount: string
  /** Cancelled orders: "shop_declined", "shop_no_answer", "customer_cancelled"… */
  closeReason: string | null
  /** Declined orders: "item_sold_out", "too_busy"… */
  declineReason: string | null
  /** All-shops lists (GET /vendor/orders…) only: whose order it is. */
  shopId?: string
  shopName?: string
}

/** GET /vendor/shops/{shopId}/orders (live board), or GET /vendor/orders for all shops. */
export interface OrdersBoard {
  counts: { new: number, preparing: number, ready: number, doneToday: number }
  columns: { new: OrderSummary[], preparing: OrderSummary[], ready: OrderSummary[], doneToday: OrderSummary[] }
  serverTime: string
}

/** GET /vendor/shops/{shopId}/orders/history, or GET /vendor/orders/history for all shops. */
export interface OrdersHistoryPage {
  orders: OrderSummary[]
  nextCursor: string | null
  serverTime: string
}

/** GET /vendor/shops/{shopId}/orders/{orderId}. */
export interface OrderDetails {
  id: string
  code: string
  type: 'delivery' | 'pickup'
  state: OrderState
  actions: OrderAction[]
  closeReason: string | null
  declineReason: string | null
  placedAt: string
  acceptBy: string | null
  readyBy: string | null
  readyAt: string | null
  handedOverAt: string | null
  readyTime: { suggestedMinutes: number, choices: number[] } | null
  customer: { name: string, phone: string | null }
  area: string | null
  rider: string | { name: string, phone?: string | null } | null
  items: {
    id: string
    name: string
    size: string | null
    quantity: number
    originalQuantity: number
    options: { group: string, name: string, price: string }[]
    note: string | null
    total: string
  }[]
  money: { currency: { code: string, minorUnits: number }, items: string, packaging: string, youReceive: string, status: string }
  timeline: { type: string, at: string, by: string | null, note: string | null }[]
  pickupCodeLockedUntil: string | null
  serverTime: string
}

// ---------- Earnings (amounts in minor units, as strings unless noted) ----------

/** One shop in GET /vendor/earnings. earned/netEarned/paid/deductions cover the date range; pending/available are balances now. */
export interface EarningsShop {
  shopId: string
  name: string
  currency: string
  minorUnits: number
  timeZone: string
  earned: string
  netEarned: string
  paid: string
  pending: string
  available: string
  deductions: string
  daily: { day: string, itemsMinor: string, packagingMinor: string }[]
  frequency: string
  nextPayoutAt: string | null
  maskedAccount: string | null
}

/** GET /vendor/earnings?from&to: every shop, plus totals by currency. */
export interface EarningsSummary {
  asOf: string
  shops: EarningsShop[]
  totals: { currency: string, earned: string, netEarned: string, paid: string, pending: string, available: string, deductions: string }[]
}

/** An order earning, payout or deduction. Payouts have a negative amount. */
export interface EarningsEntry {
  id: string
  shopId: string
  effectiveAt: string
  kind: string
  currency: string
  amountMinor: string
  /** On an order earning: the payout that paid it. */
  payoutId: string | null
  availableAt: string | null
  orderNumber: string | null
  state: string
  lines: { name: string, quantity: number, unitMinor: number }[] | null
  packagingMinor: number | null
  simulated: boolean | null
  day: string
}

/** Entries and payout lists, newest first; pass nextCursor as `after`. */
export interface EarningsEntriesPage {
  entries: EarningsEntry[]
  nextCursor: string | null
}

/** GET /vendor/shops/{shopId}/earnings/payouts/{payoutId}: the payout and the orders it paid. */
export interface PayoutDetails extends EarningsEntriesPage {
  payout: EarningsEntry
}
