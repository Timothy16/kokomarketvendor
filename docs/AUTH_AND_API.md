# Auth and API routes — how Koko Market Admin does it

A guide for an agent implementing the same login + API setup in another Nuxt 4 project.
Every file named here exists in this repo; read it for the full code.

## The idea in one paragraph

The Koko Market API logs admins in and issues tokens (access token: 1 hour; refresh token: single use).
The **browser never sees a token**. Nuxt's server keeps them inside an encrypted NextAuth cookie
(`@sidebase/nuxt-auth` with the `authjs` provider). The browser calls this app at `/api/v1/**`; a
Nuxt server route reads the token from the cookie and forwards the request to the real API with
`Authorization: Bearer …`. So there is no CORS, no token in localStorage, and one place for refreshes.

```
Browser ──/api/auth/*──▶ Nuxt (NextAuth) ──POST /api/v1/admin/auth/login|refresh|logout──▶ Koko API
Browser ──/api/v1/*────▶ Nuxt proxy (adds Bearer from cookie) ─────────────────────────────▶ Koko API
```

## Packages

```json
"@sidebase/nuxt-auth": "~1.4.0",
"next-auth": "~4.21.1",
"nuxt": "^4.6.4"
```

## Environment (`.env`, never commit it — see `.env.example`)

| Variable | What | Example |
|---|---|---|
| `NUXT_AUTH_SECRET` | Signs/encrypts the session cookie. Long random string, different per environment. | `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"` |
| `AUTH_ORIGIN` | **Full URL of this app's auth routes, including `/api/auth`.** Required in production. | `http://localhost:3000/api/auth` |
| `NUXT_API_BASE` | Koko Market API, server only, no trailing slash. | `https://kokomarket-api-dev.onrender.com` |

Pitfall: `AUTH_ORIGIN=http://localhost:3000` (without `/api/auth`) breaks login with
"Recursion detected at /session". When running a production build on another port, set
`PORT` and an `AUTH_ORIGIN` with that port, e.g.
`PORT=3100 AUTH_ORIGIN=http://localhost:3100/api/auth node --env-file=.env .output/server/index.mjs`.

## Files

| File | Job |
|---|---|
| `nuxt.config.ts` | `auth` block + `runtimeConfig.apiBase` / `authSecret` |
| `server/utils/kokoApi.ts` | `kokoApiBase()` — API URL from config, fails clearly if unset |
| `server/api/auth/[...].ts` | NextAuth handler: login, token refresh, logout |
| `server/api/v1/[...path].ts` | The proxy: every app API call goes through here |
| `server/api/admin/invitation-acceptances.post.ts` | Set-password from an invite link (no session yet) |
| `shared/types/next-auth.d.ts` | Types for what the cookie holds vs what the browser sees |
| `shared/types/admin-api.ts` | `AdminAuthResponse`, `AdminProfile`, `LogInError`, all API shapes |
| `app/composables/useApi.ts` | `useApi()` — the only way pages/composables call the API; `apiErrorMessage()` |
| `app/composables/useAdminSession.ts` | `user`, `can()`, `hasModule()`, `isManager`, `logIn()`, `logOut()` |
| `app/plugins/session-watch.client.ts` | Logs out when the server says the refresh failed |
| `app/middleware/access.global.ts` | Expired session → `/login?reason=expired`; pages the admin can't open → their start page |

## 1. nuxt.config.ts

```ts
modules: [..., '@sidebase/nuxt-auth'],
runtimeConfig: {
  apiBase: '',    // NUXT_API_BASE (server only)
  authSecret: '', // NUXT_AUTH_SECRET
},
auth: {
  originEnvKey: 'AUTH_ORIGIN',
  baseURL: '/api/auth',
  provider: { type: 'authjs', trustHost: false, addDefaultCallbackUrl: true },
  globalAppMiddleware: true, // every page needs login unless definePageMeta({ auth: false })
  sessionRefresh: { enablePeriodically: 5 * 60 * 1000, enableOnWindowFocus: true },
},
```

Public pages (login, set password) use `definePageMeta({ auth: false, layout: 'auth' })`.

## 2. The auth handler — `server/api/auth/[...].ts`

- **Credentials provider** → `POST {API}/api/v1/admin/auth/login` with `{ email, password }`.
  Response (`AdminAuthResponse`): `{ session: { access_token, refresh_token, expires_at (unix s), … }, admin: AdminProfile }`.
- Errors are mapped to a short code thrown as the message, which reaches the login screen as `result.error`:
  400/401 → `wrong-details`, 403 → `not-admin`, anything else → `unavailable`.
- **`jwt` callback** stores `{ admin, accessToken, refreshToken, expiresAt }` in the cookie at login.
  On later calls, if the token expires within **10 minutes**, it calls
  `POST /admin/auth/refresh` with `{ refresh_token }` and stores the new tokens + profile.
  On failure it sets `token.error = 'RefreshAccessTokenError'` (it does not throw).
- **Refreshes are shared**: each refresh returns a new refresh token and the old one stops working,
  so parallel requests must not refresh twice. A `Map<refreshToken, Promise>` keeps the in-flight
  (and, for 60 s, the finished) refresh so every request gets the same new tokens.
- **`session` callback** returns only `{ expires, admin, error }` — the tokens never reach the browser.
- `session: { strategy: 'jwt', maxAge: 60 * 60 }` — matches the 1-hour tokens.
- **`events.signOut`** calls `POST /admin/auth/logout` with the Bearer token (errors ignored).
- `CredentialsProvider.default(...)` needs `// @ts-expect-error` (sidebase SSR quirk).

`shared/types/next-auth.d.ts` augments `User`, `Session` (`admin?`, `error?`) and `JWT`
(`admin?`, `accessToken?`, `refreshToken?`, `expiresAt?`, `error?`).

## 3. The proxy — `server/api/v1/[...path].ts`

```ts
import { getToken } from '#auth'

export default defineEventHandler(async (event) => {
  const { authSecret } = useRuntimeConfig(event)
  const token = await getToken({ event, secret: authSecret })
  if (!token?.accessToken || token.error || !token.expiresAt || token.expiresAt * 1000 <= Date.now()) {
    throw createError({ statusCode: 401, statusMessage: 'Session expired' })
  }
  delete event.node.req.headers.cookie // our cookie stays here
  return proxyRequest(event, `${kokoApiBase()}${event.path}`, {
    headers: { Authorization: `Bearer ${token.accessToken}` },
  })
})
```

`event.path` already starts with `/api/v1/...` and keeps the query string, so `/api/v1/admin/users?x=1`
maps 1:1 to `{NUXT_API_BASE}/api/v1/admin/users?x=1`. Method, body and status pass through unchanged.

## 4. Calling the API from the app — `useApi()`

```ts
const api = useApi()
const users = await api<AdminUsersPage>('/admin/users')               // GET /api/v1/admin/users
await api('/admin/shop-applications/ID/decisions', { method: 'POST', body: { action: 'approve' } })
const pdf = await api<Blob>('/admin/…/preview', { responseType: 'blob' })
```

- Paths are written **without** `/api/v1`; `useApi` adds it.
- Uses `useRequestFetch()` so the session cookie is forwarded during the server render.
- On **401** (browser only): calls `getSession()` (which runs the refresh in the jwt callback), and if
  the session is still good, repeats the call once; otherwise `logOut('expired')`.
- **403 never logs out** — show `apiErrorMessage(error)`:
  403 → "You don't have permission to do this.", 404 → "We couldn't find that…",
  network/5xx → "We couldn't reach Koko Market. Try again in a minute.", else "Something went wrong."
- Feature-specific errors (409 clash, 422 not allowed) are mapped in the feature composable
  (e.g. `REVIEW_ERRORS` in `useShops.ts`); validation messages come from `error.data.detail`.

Rule: pages never call `$fetch` directly; a `useXxx()` composable wraps the endpoint and returns data,
`pending`, `error`, `refresh` and action functions that return `{ ok: true, data } | { ok: false, message }`.

### Loading data (pattern used across the app)

```ts
const page = useAsyncData(key, () => api<T>('/admin/…'), { lazy: true, getCachedData: serverData })
```

- `lazy: true` — page opens at once and shows a skeleton (loading states are always skeletons).
- When the layout's top bar needs the data (title), the page's route middleware calls
  `preloadOnServer(key, api => load(api, id))` so the server renders it first; `serverData` reuses that
  payload during hydration and fetches fresh on later visits (`app/composables/useShops.ts:140`).
- Live/polled data uses `server: false` to avoid hydration mismatches.
- After a write: `await page.refresh()`; on a 409 also refresh, then show the message.

## 5. The signed-in admin — `useAdminSession()`

- `user` — `AdminProfile` subset from the session (`id, email, phone, firstName, lastName, roleKey, permissions, moduleKeys`),
  `null` if signed out or `session.error` is set.
- `can('orders.manage')` — permission check; `hasModule('orders')` — module check;
  `isManager` — `super_admin` or `operations_manager`.
- `logIn(email, password)` → `signIn('credentials', { …, redirect: false })`, returns `{ user, error }` with
  `error` ∈ `wrong-details | not-admin | unavailable`.
- `logOut(reason?)` → `signOut({ callbackUrl: '/login' or '/login?reason=expired' })`.

Hide or disable actions with `can()`; the API still enforces it (403).

## 6. Session ending

- `app/plugins/session-watch.client.ts`: watches `useAuth().data.error`; on
  `RefreshAccessTokenError` → `logOut('expired')`.
- `app/middleware/access.global.ts` (runs next to the module's own auth middleware):
  - signed-in admin opening `/login` → their start page (`homePathFor`)
  - session with an error → `/login?reason=expired` (login shows "Your session ended")
  - a page outside the admin's modules → start page + toast "You don't have access to that page."

## 7. Set password from an invite — `server/api/admin/invitation-acceptances.post.ts`

The invited person has no session, so this does **not** go through `/api/v1`. The page sends
`POST /api/admin/invitation-acceptances` with `{ password }` and the invite link's token as
`Authorization: Bearer <token>`; the route validates both and forwards to
`{API}/api/v1/admin/invitation-acceptances`, mapping errors to `{ statusCode, statusMessage }`.

## API endpoints used so far (all under `{NUXT_API_BASE}/api/v1`)

| Area | Endpoint |
|---|---|
| Auth | `POST /admin/auth/login`, `POST /admin/auth/refresh`, `POST /admin/auth/logout`, `POST /admin/invitation-acceptances` |
| Shops | `GET /admin/shops`, `GET /admin/shop-applications`, `GET /admin/shop-applications/{id}`, `GET …/documents/{documentId}/preview` (blob), `POST …/documents/{documentId}/reviews` (`{action:'accept'}` or `{action:'request_replacement', reason}`), `POST /admin/shop-applications/{id}/decisions` (`{action:'approve'}` or `{action:'reject', reason}`) |
| Shop detail | `GET /admin/shops/{id}`, `GET /admin/vendors/{vendorId}` |
| Live orders | `GET /admin/live-orders` (`tab, shop, area, limit, cursor`), `GET /admin/live-orders/{orderId}`, `POST /admin/live-orders/{orderId}/call-logs` |
| Admins | `/admin/users`, `/admin/users/{id}/…`, `/admin/permission-bundles`, `/admin/invitations`, `/admin/invitations/{id}/…` (`useAdminUsers.ts`) |
| Activity log | `GET /admin/activity-log` |
| Marketplace settings | `/admin/marketplace/categories`, `/admin/marketplace/rules`, `/admin/marketplace/points`, `/admin/marketplace/delivery-pricing`, `/admin/marketplace/commission/shops/{shopId}` (GET + PUT; see `useMarket*.ts`, `usePointsSettings.ts`, `useDeliveryPricing.ts`) |

Response and body shapes are in `shared/types/admin-api.ts`. Lists are cursor-paged: `{ items, nextCursor }`.

## Checklist for a new project

1. Install the packages; add the `auth` + `runtimeConfig` blocks to `nuxt.config.ts`.
2. Copy `server/utils/kokoApi.ts`, `server/api/auth/[...].ts`, `server/api/v1/[...path].ts`,
   `shared/types/next-auth.d.ts`, and the auth types from `shared/types/admin-api.ts`.
3. Copy `useApi.ts`, `useAdminSession.ts`, `session-watch.client.ts`; adapt `access.global.ts` to your nav.
4. Create `.env` from `.env.example` (`.env` in `.gitignore`).
5. Login page: `definePageMeta({ auth: false })`, call `logIn()`, show the error code as a message,
   show "Your session ended" when `?reason=expired`.
6. Test: log in, reload a page (server render keeps you signed in), wait past expiry or delete the cookie
   (→ `/login?reason=expired`), log out (API logout is called), a 403 shows a message without logging out.
