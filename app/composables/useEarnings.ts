import type { EarningsEntriesPage, EarningsEntry, EarningsShop, EarningsSummary, PayoutDetails } from '#shared/types/vendor-api'

/** Koko Market's share on top of the vendor's price, paid by the customer. */
export const KOKO_RATE = { Delivery: 0.1, Pickup: 0.05 } as const

const DAY_MS = 24 * 60 * 60 * 1000

/** "2026-12-30" in Nairobi time. */
const dayKey = (date: Date) => date.toLocaleDateString('en-CA', { timeZone: NAIROBI_TIME_ZONE })
/** A "YYYY-MM-DD" day moved by n days. */
function addDays(day: string, n: number) {
  const d = new Date(`${day}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}
/** "1 Dec" / "Mon 1 Dec" for a "YYYY-MM-DD" day. */
const dayText = (day: string, weekday = false) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short', ...(weekday ? { weekday: 'short' } : {}) }).replace(',', '')

/** "Today, 8:41 PM" / "Yesterday, 9:18 PM" / "4 Nov, 9:18 PM" in Nairobi time. */
export function formatPayoutTime(iso: string) {
  const date = new Date(iso)
  const time = date.toLocaleTimeString('en-US', { timeZone: NAIROBI_TIME_ZONE, hour: 'numeric', minute: '2-digit' })
  const today = new Date()
  if (dayKey(date) === dayKey(today)) return `Today, ${time}`
  if (dayKey(date) === dayKey(new Date(today.getTime() - DAY_MS))) return `Yesterday, ${time}`
  return `${date.toLocaleDateString('en-GB', { timeZone: NAIROBI_TIME_ZONE, day: 'numeric', month: 'short' })}, ${time}`
}

// ---------- Date range (shared by the Earnings and Payouts tabs) ----------

export type RangePreset = '7d' | '14d' | 'month' | 'last-month' | 'custom'
export const RANGE_PRESETS: { value: Exclude<RangePreset, 'custom'>, label: string }[] = [
  { value: '7d', label: 'Last 7 days' },
  { value: '14d', label: 'Last 14 days' },
  { value: 'month', label: 'This month' },
  { value: 'last-month', label: 'Last month' },
]
export const MAX_RANGE_DAYS = 90

const daysIn = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS) + 1

/** Why a custom range can't be used, or ''. */
export function rangeError(from: string, to: string) {
  if (!from || !to) return 'Pick a start and an end date.'
  if (from > to) return 'The start date is after the end date.'
  if (to > dayKey(new Date())) return 'The end date can\'t be in the future.'
  if (daysIn(from, to) > MAX_RANGE_DAYS) return `Pick up to ${MAX_RANGE_DAYS} days.`
  return ''
}

/** The dates the Earnings pages show (inclusive, Nairobi days). Default: the last 14 days, like the API. */
export function useEarningsRange() {
  const preset = useState<RangePreset>('earnings-range', () => '14d')
  const custom = useState('earnings-range-custom', () => ({ from: '', to: '' }))

  const range = computed(() => {
    const today = dayKey(new Date())
    switch (preset.value) {
      case '7d': return { from: addDays(today, -6), to: today }
      case 'month': return { from: `${today.slice(0, 7)}-01`, to: today }
      case 'last-month': {
        const lastDay = addDays(`${today.slice(0, 7)}-01`, -1)
        return { from: `${lastDay.slice(0, 7)}-01`, to: lastDay }
      }
      case 'custom': return { ...custom.value }
      default: return { from: addDays(today, -13), to: today }
    }
  })

  /** "Last 14 days", or "1 Dec – 23 Dec" for a custom range. */
  const label = computed(() =>
    RANGE_PRESETS.find(p => p.value === preset.value)?.label
    ?? (range.value.from === range.value.to ? dayText(range.value.from) : `${dayText(range.value.from)} – ${dayText(range.value.to)}`))

  function pick(next: RangePreset, dates?: { from: string, to: string }) {
    if (next === 'custom' && dates) custom.value = { ...dates }
    preset.value = next
  }

  return { preset, range, label, pick, today: computed(() => dayKey(new Date())) }
}

// ---------- Helpers ----------

/** "Paid" for paid_out; any other state in plain words, amber. */
export function payoutStatus(state: string): { label: string, tone: 'success' | 'warning' } {
  if (state === 'paid_out') return { label: 'Paid', tone: 'success' }
  const text = state.replace(/_/g, ' ')
  return { label: text.charAt(0).toUpperCase() + text.slice(1), tone: 'warning' }
}

/** "+254 711 ••• 444" → M-Pesa · 444; "Access Bank ••• 334" → Access Bank · 334. */
export function payoutAccount(masked: string | null) {
  if (!masked) return null
  const mpesa = masked.trim().startsWith('+')
  const tail = masked.replace(/\D/g, '').slice(-3)
  const name = mpesa ? 'M-Pesa' : masked.replace(/[•\d\s]+$/, '').trim() || 'Bank'
  return { mpesa, name, short: `${name} · ${tail}`, full: masked }
}

const FREQUENCY = { instant: 'Instant', daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' } as Record<string, string>
export const frequencyLabel = (frequency: string) => FREQUENCY[frequency] ?? frequency

/** The note under the payouts list for one shop's schedule. */
export function scheduleNote(shop: EarningsShop) {
  const at = shop.nextPayoutAt
    ? new Date(shop.nextPayoutAt).toLocaleTimeString('en-US', { timeZone: NAIROBI_TIME_ZONE, hour: 'numeric', minute: '2-digit' })
    : ''
  switch (shop.frequency) {
    case 'instant': return 'Instant: each order is paid once it\'s delivered or collected.'
    case 'daily': return `Daily: what you earn is paid${at ? ` at ${at}` : ' each night'}.`
    case 'weekly': return 'Weekly: what you earn is paid once a week.'
    case 'monthly': return 'Monthly: what you earn is paid once a month.'
    default: return `${frequencyLabel(shop.frequency)} payouts.`
  }
}

const sum = (values: (string | number | null | undefined)[]) => values.reduce<number>((n, v) => n + (Number(v) || 0), 0)

// ---------- Summary (GET /vendor/earnings) ----------

type Figure = 'earned' | 'netEarned' | 'paid' | 'pending' | 'available' | 'deductions'

/**
 * Cards and chart for the selected shop, or every shop with All shops. One call (GET /vendor/earnings
 * for the date range) serves both: a shop's own row, or the totals by currency.
 */
export function useEarningsSummary() {
  const api = useApi()
  const { selectedShop } = useVendorAccount()
  const { range } = useEarningsRange()

  const { data, status, refresh } = useAsyncData(
    () => `earnings-${range.value.from}-${range.value.to}`,
    () => api<EarningsSummary>('/vendor/earnings', { query: range.value }),
    { server: false, lazy: true },
  )

  /** The selected shop's row (null with All shops). */
  const shop = computed(() => {
    const id = selectedShop.value?.apiId
    return id ? data.value?.shops.find(s => s.shopId === id) ?? null : null
  })
  /** Shops counted: the selected one, or all. */
  const counted = computed(() => {
    if (!data.value) return []
    if (!selectedShop.value) return data.value.shops
    return shop.value ? [shop.value] : []
  })

  /** Each currency's figures (one entry in practice). A shop with no earnings yet shows zeros. */
  const figures = computed(() => {
    if (!data.value) return null
    if (selectedShop.value) {
      const s = shop.value
      return [s ?? { currency: 'KES', minorUnits: 2, earned: '0', netEarned: '0', paid: '0', pending: '0', available: '0', deductions: '0' }]
    }
    if (!data.value.totals.length) return [{ currency: 'KES', minorUnits: 2, earned: '0', netEarned: '0', paid: '0', pending: '0', available: '0', deductions: '0' }]
    return data.value.totals.map(t => ({ ...t, minorUnits: data.value!.shops.find(s => s.currency === t.currency)?.minorUnits ?? 2 }))
  })

  /** "KSh 1,010" (or "KSh 1,010 · NGN 5,000" across currencies). */
  const money = (figure: Figure) => figures.value?.map(f => formatMinor(f[figure], f.currency, f.minorUnits)).join(' · ') ?? '—'
  const deducted = computed(() => figures.value?.some(f => Number(f.deductions) > 0) ?? false)

  /** One bar per day of the range: items + packaging (the main currency). */
  const days = computed(() => {
    const main = figures.value?.[0]
    const { from, to } = range.value
    if (!main || !from || !to) return []
    const today = dayKey(new Date())
    const byDay = new Map<string, number>()
    for (const s of counted.value) {
      if (s.currency !== main.currency) continue
      for (const d of s.daily) {
        const key = d.day.slice(0, 10)
        byDay.set(key, (byDay.get(key) ?? 0) + sum([d.itemsMinor, d.packagingMinor]))
      }
    }
    const out = []
    for (let day = from; day <= to; day = addDays(day, 1)) {
      const amount = byDay.get(day) ?? 0
      out.push({
        label: String(Number(day.slice(8))),
        long: dayText(day, true),
        amount,
        text: formatMinor(amount, main.currency, main.minorUnits),
        today: day === today,
      })
    }
    return out
  })

  return {
    summary: data,
    status,
    refresh,
    loading: computed(() => !data.value && status.value !== 'error'),
    failed: computed(() => status.value === 'error' && !data.value),
    shop,
    money,
    deducted,
    days,
  }
}

// ---------- Today so far (order earnings dated today) ----------

/** Today's item sales, packaging and order count, from today's order earnings. */
export function useEarningsToday() {
  const api = useApi()
  const { selectedShop } = useVendorAccount()
  const { today } = useEarningsRange()

  const { data, status, refresh } = useAsyncData(
    () => `earnings-today-${selectedShop.value?.apiId ?? 'all'}-${today.value}`,
    async () => {
      const id = selectedShop.value?.apiId
      const path = id ? `/vendor/shops/${id}/earnings` : '/vendor/earnings/entries'
      const entries: EarningsEntry[] = []
      let after: string | undefined
      // A day's orders fit in a few pages; stop after 10 to be safe.
      for (let page = 0; page < 10; page++) {
        const res = await api<EarningsEntriesPage>(path, { query: { from: today.value, to: today.value, kind: 'order_earning', limit: 100, after } })
        entries.push(...res.entries)
        if (!res.nextCursor) break
        after = res.nextCursor
      }
      return entries.filter(e => e.kind === 'order_earning')
    },
    { server: false, lazy: true },
  )

  const totals = computed(() => {
    const orders = data.value ?? []
    const currency = orders[0]?.currency ?? 'KES'
    const items = sum(orders.flatMap(o => (o.lines ?? []).map(l => l.quantity * l.unitMinor)))
    const packaging = sum(orders.map(o => o.packagingMinor))
    return { orders: orders.length, currency, items, packaging, earned: sum(orders.map(o => o.amountMinor)) }
  })

  return { totals, status, refresh, loading: computed(() => !data.value && status.value !== 'error') }
}

// ---------- Payouts list ----------

/**
 * Payouts in the date range, newest first, 30 at a time with "Load more":
 * GET /vendor/shops/{id}/earnings/payouts, or GET /vendor/earnings/entries?kind=payout with All shops.
 */
export function usePayouts() {
  const api = useApi()
  const { selectedShop } = useVendorAccount()
  const { range } = useEarningsRange()

  const payouts = ref<EarningsEntry[]>([])
  const cursor = ref<string | null>(null)
  const status = ref<'loading' | 'error' | 'ready'>('loading')
  const moreStatus = ref<'idle' | 'loading' | 'error'>('idle')
  let request = 0

  const scopeKey = computed(() => selectedShop.value?.apiId ?? 'all')
  const path = () => (scopeKey.value === 'all' ? '/vendor/earnings/entries' : `/vendor/shops/${scopeKey.value}/earnings/payouts`)
  const query = () => ({ ...range.value, limit: 30, ...(scopeKey.value === 'all' ? { kind: 'payout' } : {}) })

  async function load() {
    const mine = ++request
    moreStatus.value = 'idle'
    status.value = 'loading'
    try {
      const page = await api<EarningsEntriesPage>(path(), { query: query() })
      if (mine !== request) return
      payouts.value = page.entries.filter(e => e.kind === 'payout')
      cursor.value = page.nextCursor
      status.value = 'ready'
    }
    catch {
      if (mine === request) status.value = 'error'
    }
  }

  async function loadMore() {
    if (!cursor.value || moreStatus.value === 'loading' || status.value !== 'ready') return
    const mine = request
    moreStatus.value = 'loading'
    try {
      const page = await api<EarningsEntriesPage>(path(), { query: { ...query(), after: cursor.value } })
      if (mine !== request) return
      const have = new Set(payouts.value.map(p => p.id))
      payouts.value = [...payouts.value, ...page.entries.filter(e => e.kind === 'payout' && !have.has(e.id))]
      cursor.value = page.nextCursor
      moreStatus.value = 'idle'
    }
    catch {
      if (mine === request) moreStatus.value = 'error'
    }
  }

  watch(scopeKey, () => (payouts.value = []))
  watch([scopeKey, () => range.value.from, () => range.value.to], () => load())
  onMounted(load)

  return { payouts, hasMore: computed(() => Boolean(cursor.value)), status, moreStatus, load, loadMore }
}

// ---------- One payout ----------

/** The orders a payout paid (GET /vendor/shops/{shopId}/earnings/payouts/{payoutId}). */
export function usePayoutDetails(payout: Ref<EarningsEntry | null>) {
  const api = useApi()
  const orders = ref<EarningsEntry[]>([])
  const cursor = ref<string | null>(null)
  const status = ref<'idle' | 'loading' | 'error' | 'ready'>('idle')
  const moreStatus = ref<'idle' | 'loading' | 'error'>('idle')
  let request = 0

  const path = (p: EarningsEntry) => `/vendor/shops/${p.shopId}/earnings/payouts/${p.id}`

  async function load() {
    const p = payout.value
    const mine = ++request
    orders.value = []
    cursor.value = null
    moreStatus.value = 'idle'
    if (!p) {
      status.value = 'idle'
      return
    }
    status.value = 'loading'
    try {
      const res = await api<PayoutDetails>(path(p))
      if (mine !== request) return
      orders.value = res.entries
      cursor.value = res.nextCursor
      status.value = 'ready'
    }
    catch {
      if (mine === request) status.value = 'error'
    }
  }

  async function loadMore() {
    const p = payout.value
    if (!p || !cursor.value || moreStatus.value === 'loading') return
    const mine = request
    moreStatus.value = 'loading'
    try {
      const res = await api<PayoutDetails>(path(p), { query: { after: cursor.value } })
      if (mine !== request) return
      const have = new Set(orders.value.map(o => o.id))
      orders.value = [...orders.value, ...res.entries.filter(e => !have.has(e.id))]
      cursor.value = res.nextCursor
      moreStatus.value = 'idle'
    }
    catch {
      if (mine === request) moreStatus.value = 'error'
    }
  }

  watch(() => payout.value?.id, () => load(), { immediate: true })

  return { orders, hasMore: computed(() => Boolean(cursor.value)), status, moreStatus, load, loadMore }
}
