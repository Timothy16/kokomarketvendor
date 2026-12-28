import type { AllShopsToday, ShopToday } from '#shared/types/vendor-api'

/** "48 sec" or "2 min 5 sec"; "—" before the first accepted order. */
export function formatSeconds(seconds: number | null) {
  if (!seconds) return '—'
  const s = Math.round(seconds)
  if (s < 60) return `${s} sec`
  const m = Math.floor(s / 60)
  return s % 60 ? `${m} min ${s % 60} sec` : `${m} min`
}

/** "KSh 2,400" for KES (amounts come in shillings, as a string); other currencies by code. */
function formatMoney(amount: string, code: string) {
  const value = Math.round((Number(amount) || 0) * 100) / 100
  if (code === 'KES') return formatPrice(value)
  return `${code} ${value.toLocaleString('en-KE', { maximumFractionDigits: 2 })}`
}

/**
 * Today's figures for the approved Overview: GET /vendor/shops/{id}/orders/today with one shop selected,
 * GET /vendor/orders/today (a row per shop + totals) with All shops. Read-only: loads with the page
 * and again when the vendor comes back to the tab.
 */
export function useOverviewStats() {
  const api = useApi()
  const { shops, shopsInView, selectedShop } = useVendorAccount()
  const isAllShops = computed(() => !selectedShop.value)
  const shopId = computed(() => selectedShop.value?.apiId ?? '')

  const { data, status, refresh } = useAsyncData(
    () => `orders-today-${isAllShops.value ? 'all' : shopId.value || 'none'}`,
    async () => {
      if (isAllShops.value) return { all: await api<AllShopsToday>('/vendor/orders/today') }
      return shopId.value ? { one: await api<ShopToday>(`/vendor/shops/${shopId.value}/orders/today`) } : null
    },
    { server: false, lazy: true },
  )
  function onVisible() {
    if (document.visibilityState === 'visible') refresh()
  }
  onMounted(() => document.addEventListener('visibilitychange', onVisible))
  onBeforeUnmount(() => document.removeEventListener('visibilitychange', onVisible))

  const totals = computed(() => {
    const d = data.value
    const figures = d?.all?.allShops ?? d?.one
    if (!figures) return null
    const sales = d?.all
      ? d.all.allShops.sales
      : [{ currency: d!.one!.currency, amount: d!.one!.sales.amount, completedOrders: d!.one!.sales.completedOrders }]
    const { total, delivery, pickup, sameDayLastWeek } = figures.orders
    return {
      orders: total,
      ordersChange: total - sameDayLastWeek,
      // One amount per currency (only KES today).
      sales: sales.length ? sales.map(s => formatMoney(s.amount, s.currency.code)).join(' · ') : formatPrice(0),
      completedOrders: sales.reduce((n, s) => n + s.completedOrders, 0),
      delivery,
      pickup,
      avgAccept: formatSeconds(figures.acceptance.averageSeconds),
      limitMinutes: Math.round(figures.acceptance.limitSeconds / 60),
    }
  })

  const ordersChangeLabel = computed(() => {
    const change = totals.value?.ordersChange ?? 0
    const day = nairobiWeekday()
    if (change === 0) return `Same as last ${day}`
    return `${change > 0 ? '+' : ''}${change} vs last ${day}`
  })

  /** Delivery share of today's orders, 0–100, for the split bar. */
  const deliveryShare = computed(() => {
    const { delivery = 0, pickup = 0 } = totals.value ?? {}
    return delivery + pickup ? Math.round((delivery / (delivery + pickup)) * 100) : 0
  })

  /** By shop: the API's rows, with the logo, landmark and status from the shop list. */
  const shopRows = computed(() => (data.value?.all?.shops ?? []).map((row) => {
    const shop = shops.value.find(s => s.apiId === row.shopId)
    return {
      id: row.shopId,
      shop,
      name: shop?.name ?? row.name,
      logoUrl: shop?.logoUrl ?? '',
      landmark: shop?.landmark.split(',')[0] ?? '',
      orders: row.orders.total,
      sales: formatMoney(row.sales.amount, row.currency.code),
      split: `${row.orders.delivery} · ${row.orders.pickup}`,
      avgAccept: formatSeconds(row.acceptance.averageSeconds),
      live: shop?.status === 'live',
    }
  }))

  /** Shops in view that still need setting up ("Finish setting up …" bars). */
  const settingUp = computed(() => shopsInView.value.filter(s => s.status === 'setting-up'))

  return {
    totals,
    ordersChangeLabel,
    deliveryShare,
    shopRows,
    settingUp,
    isAllShops,
    loading: computed(() => !data.value && (status.value === 'pending' || status.value === 'idle')),
    failed: computed(() => !data.value && status.value === 'error'),
    refresh,
  }
}
