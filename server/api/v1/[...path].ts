/**
 * Every app API call goes through here: /api/v1/** → {NUXT_API_BASE}/api/v1/**.
 *
 * The vendor API keeps the session in its own httpOnly cookies (koko_vendor_signup during sign-up,
 * koko_vendor_at + koko_vendor_rt after login) and sends no CORS headers for this site, so the
 * browser never calls it directly. Cookies are passed through both ways and re-scoped to this site:
 * no Domain, and Path / instead of /api/v1/vendor, so page requests carry them too and the server
 * render knows who is signed in. The API renews koko_vendor_at by itself from koko_vendor_rt.
 */
const COOKIE_PREFIX = 'koko_vendor_'

export default defineEventHandler((event) => {
  const headers = event.node.req.headers
  // Only our API's cookies leave this server.
  const cookie = String(headers.cookie ?? '')
    .split(';')
    .map((part: string) => part.trim())
    .filter((part: string) => part.startsWith(COOKIE_PREFIX))
    .join('; ')
  if (cookie) headers.cookie = cookie
  else delete headers.cookie
  // Origin passes through unchanged: the API only accepts sign-up and login calls from the
  // vendor frontend origins it allows (this site's URL must be on the API's allowlist).

  return proxyRequest(event, `${kokoApiBase()}${event.path}`, {
    cookieDomainRewrite: { '*': '' },
    cookiePathRewrite: { '*': '/' },
  })
})
