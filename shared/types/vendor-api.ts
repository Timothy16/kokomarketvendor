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
