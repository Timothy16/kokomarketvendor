/**
 * Who can open what.
 * - Login, Register (step 1) and Forgot password: signed-out only.
 * - Verify: anyone (the API checks the sign-up cookie). Verifying signs the vendor in.
 * - Business → Review: signed in, not submitted yet.
 * - Everything else: signed in. Not submitted yet → back into sign-up.
 */
const isSignedOutPage = (path: string) => path === '/login' || path === '/register' || path.startsWith('/forgot-password')

export default defineNuxtRouteMiddleware(async (to) => {
  if (to.path.startsWith('/legal')) return

  const me = await useVendorSession().load()
  const home = me?.hasSubmittedOnboarding ? '/dashboard' : '/register/business'

  if (isSignedOutPage(to.path)) {
    if (me) return navigateTo(home, { replace: true })
    return
  }
  if (to.path === '/register/verify') {
    if (me) return navigateTo(home, { replace: true })
    return
  }
  if (to.path.startsWith('/register/')) {
    if (!me) return navigateTo({ path: '/login', query: { redirect: to.fullPath } }, { replace: true })
    if (me.hasSubmittedOnboarding) return navigateTo('/dashboard', { replace: true })
    return
  }
  if (!me) {
    const query = to.path === '/' ? {} : { redirect: to.fullPath }
    return navigateTo({ path: '/login', query }, { replace: true })
  }
  if (!me.hasSubmittedOnboarding) return navigateTo('/register/business', { replace: true })
  if (to.path === '/') return navigateTo('/dashboard', { replace: true })
})
