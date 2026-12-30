import type { ShopApplication, VendorProfile, VendorShopDetails } from '#shared/types/vendor-api'

/** A background refresh in flight, shared by every caller. */
let refreshing: Promise<void> | null = null

/**
 * Who is signed in, from GET /vendor/me. The session itself lives in the API's httpOnly cookies;
 * this only remembers the profile for the current visit.
 */
export function useVendorSession() {
  const me = useState<VendorProfile | null>('vendor-me', () => null)
  /** True once /vendor/me has answered (signed in or not) in this visit. */
  const loaded = useState('vendor-me-loaded', () => false)
  /** When the profile last arrived (ms), so page changes don't ask again straight away. */
  const loadedAt = useState('vendor-me-at', () => 0)
  const application = useState<ShopApplication | null>('vendor-application', () => null)
  /** GET /vendor/shops; null when it couldn't load (the shops then come from /vendor/me). */
  const shops = useState<VendorShopDetails[] | null>('vendor-shops', () => null)
  const api = useApi()
  const { applyProfile, resetAccount } = useVendorAccount()
  const { files, loadFiles, clearFiles } = useOnboardingFiles()

  const isSignedIn = computed(() => Boolean(me.value))

  /** After submit: the shops, the review of the first shop, and the uploaded documents with their review status. */
  async function loadSubmitted(profile: VendorProfile) {
    if (!profile.hasSubmittedOnboarding) return
    await Promise.all([loadShops(), loadApplication(), loadFiles(true)])
  }

  async function loadShops() {
    try {
      shops.value = (await api<{ shops: VendorShopDetails[] }>('/vendor/shops')).shops
    }
    catch {
      shops.value = null
    }
  }

  /** The review of the first shop, until it is approved. */
  async function loadApplication() {
    const shop = me.value?.shops[0]
    if (!shop?.applicationId || shop.isApproved) {
      application.value = null
      return
    }
    try {
      application.value = await api<ShopApplication>(`/vendor/shop-applications/${shop.applicationId}`)
    }
    catch {
      application.value = null
    }
  }

  /** Loads the signed-in vendor once per visit (pass force to ask again). Null when signed out. */
  async function load(force = false) {
    if (loaded.value && !force) return me.value
    try {
      me.value = await api<VendorProfile>('/vendor/me')
    }
    catch {
      me.value = null
    }
    loaded.value = true
    loadedAt.value = Date.now()
    if (me.value) {
      await loadSubmitted(me.value)
      applyProfile(me.value, application.value, files.value, shops.value)
    }
    return me.value
  }

  /** After login, verify or reset: the API already sent the profile. */
  async function setProfile(profile: VendorProfile) {
    me.value = profile
    loaded.value = true
    loadedAt.value = Date.now()
    await loadSubmitted(profile)
    applyProfile(profile, application.value, files.value, shops.value)
  }

  /**
   * Quietly asks the API again (after a page change or when the tab is back), so changes made
   * elsewhere, like an admin approving the shop, show without a reload. The page keeps what it
   * has until the answer arrives; if the request fails it stays as it was.
   * Pass force after a change the vendor just made (e.g. going live) to skip the 5-second wait.
   */
  async function refresh(force = false) {
    if (refreshing) await refreshing
    if (!me.value || (!force && (refreshing || Date.now() - loadedAt.value < 5000))) return
    refreshing = (async () => {
      let profile: VendorProfile
      try {
        profile = await api<VendorProfile>('/vendor/me')
      }
      catch {
        return // Signed out (401) is handled by useApi; anything else keeps the current data.
      }
      me.value = profile
      loadedAt.value = Date.now()
      await loadSubmitted(profile)
      applyProfile(profile, application.value, files.value, shops.value)
    })().finally(() => {
      refreshing = null
    })
    await refreshing
  }

  function clear() {
    me.value = null
    application.value = null
    shops.value = null
    clearFiles()
    loaded.value = true
    resetAccount()
  }

  /** Settings › Password: POST /vendor/auth/change-password. Answers with the profile. */
  async function changePassword(currentPassword: string, newPassword: string) {
    try {
      me.value = await api<VendorProfile>('/vendor/auth/change-password', { method: 'POST', body: { currentPassword, newPassword } })
      return { ok: true as const }
    }
    catch (error) {
      const status = apiStatus(error)
      // 401 here means the current password is wrong, not that the session ended.
      const wrong = status === 400 || status === 401 || status === 422
      return { ok: false as const, message: wrong ? (apiProblem(error).detail || 'Your current password isn\'t right.') : apiErrorMessage(error) }
    }
  }

  /** Log out: the API clears its cookies. */
  async function signOut() {
    try {
      await api('/vendor/auth/sign-out', { method: 'POST' })
    }
    catch {
      // Signed out on this device either way.
    }
    clear()
  }

  /** The API said the session is gone. */
  async function expire() {
    if (!me.value) return
    clear()
    await navigateTo({ path: '/login', query: { reason: 'expired' } })
  }

  return { me, application, isSignedIn, load, refresh, setProfile, changePassword, signOut, expire }
}
