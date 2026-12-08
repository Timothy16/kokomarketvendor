import type { ShopApplication, VendorProfile } from '#shared/types/vendor-api'

/**
 * Who is signed in, from GET /vendor/me. The session itself lives in the API's httpOnly cookies;
 * this only remembers the profile for the current visit.
 */
export function useVendorSession() {
  const me = useState<VendorProfile | null>('vendor-me', () => null)
  /** True once /vendor/me has answered (signed in or not) in this visit. */
  const loaded = useState('vendor-me-loaded', () => false)
  const application = useState<ShopApplication | null>('vendor-application', () => null)
  const api = useApi()
  const { applyProfile, resetSample } = useVendorAccount()

  const isSignedIn = computed(() => Boolean(me.value))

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
    if (me.value) {
      await loadApplication()
      applyProfile(me.value, application.value)
    }
    return me.value
  }

  /** After login, verify or reset: the API already sent the profile. */
  async function setProfile(profile: VendorProfile) {
    me.value = profile
    loaded.value = true
    if (profile.hasSubmittedOnboarding) await loadApplication()
    applyProfile(profile, application.value)
  }

  function clear() {
    me.value = null
    application.value = null
    loaded.value = true
    resetSample()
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

  return { me, application, isSignedIn, load, setProfile, signOut, expire }
}
