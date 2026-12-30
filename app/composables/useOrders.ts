import type { OrderDetails, OrderListOption, OrdersBoard, OrdersHistoryPage, OrderSummary } from '#shared/types/vendor-api'
import type { OrderRef } from './useOrderDialogs'

/** The live board, an open order and the new-order check refresh this often. */
export const BOARD_POLL_MS = 10_000
export const NEW_COUNT_POLL_MS = 15_000

type OrderType = OrderSummary['type']
type Outcome = Pick<OrderSummary, 'state' | 'type' | 'closeReason' | 'declineReason'>

// ---------- Text ----------

/** "7:40 PM" in Nairobi. */
export const orderClock = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-US', { timeZone: NAIROBI_TIME_ZONE, hour: 'numeric', minute: '2-digit' })

/** "7:40" (no AM/PM), for the small tags. */
export const orderClockShort = (iso: string) => orderClock(iso).replace(/\s?[AP]M$/, '')

export const typeLabel = (type: OrderType) => (type === 'pickup' ? 'Pickup' : 'Delivery')

/** "item_sold_out" → "Item sold out". */
export function humanize(code: string) {
  const text = code.replace(/[_:]+/g, ' ').trim()
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export const optionName = (option: OrderListOption) => (typeof option === 'string' ? option : option.name)

/** "3× JB Fries · 1kg". */
export const itemLine = (item: { quantity: number, name: string, size: string | null }) =>
  `${item.quantity}× ${item.name}${item.size ? ` · ${item.size}` : ''}`

const DECLINE_TEXT: Record<string, string> = { item_sold_out: 'Item sold out', too_busy: 'Too busy', closing_soon: 'Closing soon' }
export const declineReasonText = (reason: string | null) => (reason ? DECLINE_TEXT[reason] ?? humanize(reason) : '')

/** Status tag for an order: where it is now, or how it ended. */
export function orderOutcome(o: Outcome): { label: string, tone: 'success' | 'danger' | 'neutral' | 'warning' | 'info', detail: string } {
  switch (o.state) {
    case 'done': return { label: o.type === 'pickup' ? 'Collected' : 'Delivered', tone: 'success', detail: '' }
    case 'new': return { label: 'New', tone: 'danger', detail: '' }
    case 'preparing': return { label: 'Preparing', tone: 'warning', detail: '' }
    case 'ready': return { label: 'Ready', tone: 'info', detail: '' }
    case 'with_rider': return { label: 'With rider', tone: 'info', detail: '' }
  }
  if (o.closeReason === 'shop_declined') return { label: 'Declined', tone: 'danger', detail: declineReasonText(o.declineReason) }
  if (o.closeReason === 'shop_no_answer') return { label: 'Missed', tone: 'danger', detail: 'Not answered in time' }
  if (o.closeReason === 'customer_cancelled') return { label: 'Cancelled by customer', tone: 'neutral', detail: '' }
  return { label: 'Cancelled', tone: 'neutral', detail: o.closeReason ? humanize(o.closeReason) : '' }
}

/** Button text for an action the API allows on an order. */
export function actionLabel(action: string, type: OrderType) {
  switch (action) {
    case 'accept': return 'Accept'
    case 'decline': return 'Decline'
    case 'ready': return type === 'pickup' ? 'Ready for pickup' : 'Food is ready'
    case 'collect': return 'Mark collected'
    default: return humanize(action)
  }
}

const TIMELINE: Record<string, string> = {
  placed: 'Order placed',
  accepted: 'Accepted',
  declined: 'Declined',
  ready: 'Ready',
  collected: 'Collected',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}
export const timelineText = (type: string) => TIMELINE[type] ?? humanize(type)

// ---------- Time ----------

/** The API's clock minus this browser's, so countdowns match the server. */
const useClockOffset = () => useState('orders-clock-offset', () => 0)

/** Ticking clock (server time) shared by countdowns. */
export function useOrdersNow() {
  const offset = useClockOffset()
  const now = useState('orders-now', () => Date.now())
  let timer: ReturnType<typeof setInterval> | undefined
  onMounted(() => {
    const tick = () => (now.value = Date.now() + offset.value)
    tick()
    timer = setInterval(tick, 1000)
  })
  onBeforeUnmount(() => clearInterval(timer))
  return now
}

/** Time left to accept: "4:32", or "1:04:32" past an hour (stops at 0:00; the API decides what happens then). */
export function acceptLeft(acceptBy: string | null, now: number) {
  const ms = acceptBy ? Math.max(0, new Date(acceptBy).getTime() - now) : 0
  const s = Math.ceil(ms / 1000)
  const h = Math.floor(s / 3600)
  const mm = Math.floor((s % 3600) / 60)
  const ss = String(s % 60).padStart(2, '0')
  return { ms, label: h ? `${h}:${String(mm).padStart(2, '0')}:${ss}` : `${mm}:${ss}` }
}

// ---------- Helpers ----------

/** Runs `run` every `ms` while the tab is visible, and straight away when the vendor comes back to it. */
export function usePoll(run: () => unknown, ms: number) {
  let timer: ReturnType<typeof setInterval> | undefined
  const visible = () => document.visibilityState === 'visible'
  const onVisibility = () => visible() && run()
  onMounted(() => {
    timer = setInterval(() => visible() && run(), ms)
    document.addEventListener('visibilitychange', onVisibility)
  })
  onBeforeUnmount(() => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', onVisibility)
  })
}

/** The search box, trimmed and sent once typing pauses. */
function useDebounced(source: Ref<string>, ms = 350) {
  const value = ref(source.value.trim())
  let timer: ReturnType<typeof setTimeout> | undefined
  watch(source, (next) => {
    clearTimeout(timer)
    timer = setTimeout(() => (value.value = next.trim()), ms)
  })
  onBeforeUnmount(() => clearTimeout(timer))
  return value
}

export interface OrdersScope {
  /** 'all', or the selected shop's API id. */
  key: string
  all: boolean
  /** Base path of the order endpoints; '' when there's nothing to load. */
  path: string
}

/** Which orders the pages show: the selected shop's, or every shop's with All shops. */
export function useOrdersScope() {
  const { selectedShop } = useVendorAccount()
  return computed<OrdersScope>(() => {
    if (!selectedShop.value) return { key: 'all', all: true, path: '/vendor/orders' }
    const id = selectedShop.value.apiId ?? ''
    return { key: id, all: false, path: id ? `/vendor/shops/${id}/orders` : '' }
  })
}

/** How to open an order from a list. One-shop lists don't repeat the shop; all-shops lists do. */
export const orderRef = (scope: OrdersScope, o: OrderSummary): OrderRef => ({
  id: o.id,
  shopId: o.shopId ?? (scope.all ? '' : scope.key),
  shopName: scope.all ? o.shopName ?? '' : '',
})

/** Opens an order from the board or History in the order panel. */
export function useOpenOrder() {
  const scope = useOrdersScope()
  const { panel } = useOrderDialogs()
  return (o: OrderSummary) => (panel.value = orderRef(scope.value, o))
}

// ---------- Live board ----------

/**
 * The live board (GET /vendor/shops/{id}/orders, or GET /vendor/orders with All shops), refreshed every 10 seconds while the page is open.
 * Answers from an older request (a previous filter or shop) are dropped.
 */
export function useOrderBoard() {
  const api = useApi()
  const offset = useClockOffset()
  const scope = useOrdersScope()
  const { type, query } = useOrderFilters()
  const search = useDebounced(query)
  const { notice, count } = useNewOrders()

  const board = ref<OrdersBoard | null>(null)
  const failed = ref(false)
  const busy = ref(false)
  let request = 0

  async function load() {
    const s = scope.value
    if (!s.path) return
    const mine = ++request
    busy.value = true
    const unfiltered = type.value === 'All' && !search.value
    try {
      const data = await api<OrdersBoard>(s.path, {
        query: { type: type.value.toLowerCase(), search: search.value || undefined },
      })
      if (mine !== request) return
      board.value = data
      failed.value = false
      offset.value = Date.parse(data.serverTime) - Date.now() || 0
      // Only the full board knows every new order (a filtered one would hide some).
      if (unfiltered) {
        count.value = data.counts.new
        notice(s, data.columns.new)
      }
    }
    catch {
      if (mine === request) failed.value = true
    }
    finally {
      if (mine === request) busy.value = false
    }
  }

  watch(() => scope.value.key, () => {
    board.value = null
    failed.value = false
    load()
  })
  watch([type, search], () => load())
  // An order action changed something: show it now.
  watch(useOrderActions().version, () => load())
  onMounted(load)
  usePoll(() => !busy.value && load(), BOARD_POLL_MS)

  return {
    board,
    loading: computed(() => !board.value && !failed.value),
    failed: computed(() => !board.value && failed.value),
    /** A refresh failed; the last board is still showing. */
    stale: computed(() => Boolean(board.value) && failed.value),
    refresh: load,
  }
}

// ---------- History ----------

export type HistoryOutcome = 'all' | 'completed' | 'cancelled'

/** History filters on top of the shared type and search (kept while moving between pages). */
export function useHistoryFilters() {
  const outcome = useState<HistoryOutcome>('orders-history-outcome', () => 'all')
  const from = useState('orders-history-from', () => '')
  const to = useState('orders-history-to', () => '')
  const dateError = computed(() => (from.value && to.value && from.value > to.value ? 'The start date is after the end date.' : ''))
  return { outcome, from, to, dateError }
}

/** Finished orders, newest first (GET …/orders/history), 25 at a time with "Load more". */
export function useOrderHistory() {
  const api = useApi()
  const scope = useOrdersScope()
  const { type, query } = useOrderFilters()
  const search = useDebounced(query)
  const { outcome, from, to, dateError } = useHistoryFilters()

  const orders = ref<OrderSummary[]>([])
  const cursor = ref<string | null>(null)
  const status = ref<'loading' | 'error' | 'ready'>('loading')
  const moreStatus = ref<'idle' | 'loading' | 'error'>('idle')
  let request = 0

  const filters = () => ({
    type: type.value.toLowerCase(),
    search: search.value || undefined,
    outcome: outcome.value,
    from: from.value || undefined,
    to: to.value || undefined,
    limit: 25,
  })

  /** First page for the current filters. A filter change drops the cursor and starts again. */
  async function load() {
    const path = scope.value.path
    const mine = ++request
    moreStatus.value = 'idle'
    if (!path || dateError.value) {
      orders.value = []
      cursor.value = null
      status.value = 'ready'
      return
    }
    status.value = 'loading'
    try {
      const page = await api<OrdersHistoryPage>(`${path}/history`, { query: filters() })
      if (mine !== request) return
      orders.value = page.orders
      cursor.value = page.nextCursor
      status.value = 'ready'
    }
    catch {
      if (mine === request) status.value = 'error'
    }
  }

  async function loadMore() {
    const path = scope.value.path
    if (!path || !cursor.value || moreStatus.value === 'loading' || status.value !== 'ready') return
    const mine = request
    moreStatus.value = 'loading'
    try {
      const page = await api<OrdersHistoryPage>(`${path}/history`, { query: { ...filters(), after: cursor.value } })
      if (mine !== request) return
      const have = new Set(orders.value.map(o => o.id))
      orders.value = [...orders.value, ...page.orders.filter(o => !have.has(o.id))]
      cursor.value = page.nextCursor
      moreStatus.value = 'idle'
    }
    catch {
      if (mine === request) moreStatus.value = 'error'
    }
  }

  const scopeKey = computed(() => scope.value.key)
  watch(scopeKey, () => (orders.value = []))
  watch([scopeKey, type, search, outcome, from, to], () => load())
  onMounted(load)

  return { orders, hasMore: computed(() => Boolean(cursor.value)), status, moreStatus, load, loadMore }
}

// ---------- One order ----------

/**
 * One order (GET /vendor/shops/{shopId}/orders/{id}), refreshed every 10 seconds while `active`
 * (the dialog is open; it keeps the last order on screen while it animates closed).
 */
export function useOrderDetails(order: Ref<OrderRef | null>, active: Ref<boolean>) {
  const api = useApi()
  const offset = useClockOffset()
  const details = ref<OrderDetails | null>(null)
  const error = ref<'' | 'failed' | 'missing'>('')
  const busy = ref(false)
  let request = 0

  async function load() {
    const o = order.value
    if (!o?.shopId) return
    const mine = ++request
    busy.value = true
    try {
      const data = await api<OrderDetails>(`/vendor/shops/${o.shopId}/orders/${o.id}`)
      if (mine !== request) return
      details.value = data
      error.value = ''
      offset.value = Date.parse(data.serverTime) - Date.now() || 0
    }
    catch (e) {
      if (mine === request) error.value = apiStatus(e) === 404 ? 'missing' : 'failed'
    }
    finally {
      if (mine === request) busy.value = false
    }
  }

  watch(() => order.value && `${order.value.shopId}/${order.value.id}`, () => {
    request++
    details.value = null
    error.value = ''
    busy.value = false
    load()
  }, { immediate: true })
  // Opening the same order again shows it fresh.
  watch(active, isActive => isActive && !busy.value && load())
  // An action answered with this order: show it straight away, then reload (also after a failed action).
  const { lastResult, version } = useOrderActions()
  watch(lastResult, (result) => {
    if (!result || result.id !== order.value?.id) return
    request++
    details.value = result
    error.value = ''
    busy.value = false
  })
  watch(version, () => active.value && load())
  usePoll(() => active.value && !busy.value && load(), BOARD_POLL_MS)

  return {
    details,
    loading: computed(() => !details.value && !error.value),
    /** Couldn't load (and nothing to show). */
    error: computed(() => (details.value ? '' : error.value)),
    refresh: load,
  }
}

// ---------- New orders: badge and pop-up ----------

/**
 * New orders waiting for an answer (the selected shop's, or every shop's): the menu badge, and which
 * ones arrived since the vendor opened the app (they pop up with a sound). The first look only notes
 * what's there.
 */
export function useNewOrders() {
  /** Badge number; null until checked. */
  const count = useState<number | null>('orders-new-count', () => null)
  /** New-order ids already seen, per scope ('all' or a shop id). */
  const seen = useState<Record<string, string[]>>('orders-new-seen', () => ({}))
  /** The latest arrival, for the pop-up. */
  const arrival = useState<{ key: string, order: OrderRef, at: number } | null>('orders-arrival', () => null)

  function notice(scope: OrdersScope, newOrders: OrderSummary[]) {
    const known = seen.value[scope.key]
    const ids = newOrders.map(o => o.id)
    seen.value = { ...seen.value, [scope.key]: [...new Set([...(known ?? []), ...ids])] }
    if (!known) return
    const fresh = newOrders.filter(o => !known.includes(o.id)).sort((a, b) => b.placedAt.localeCompare(a.placedAt))
    if (fresh.length) arrival.value = { key: scope.key, order: orderRef(scope, fresh[0]!), at: Date.now() }
  }

  return { count, seen, arrival, notice }
}
