import type { VendorShop } from './useVendorAccount'

/** "48 sec" or "2 min 5 sec". */
export function formatSeconds(seconds: number) {
  if (!seconds) return '—'
  const s = Math.round(seconds)
  if (s < 60) return `${s} sec`
  const m = Math.floor(s / 60)
  return s % 60 ? `${m} min ${s % 60} sec` : `${m} min`
}

const FREQUENCY_LABELS = { instant: 'Instant', daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' } as const

/** Today's figures for the approved Overview: totals for the shops in view and one row per shop. */
export function useOverviewStats() {
  const { shops, shopsInView, selectedShop } = useVendorAccount()

  const sum = (list: VendorShop[], pick: (s: VendorShop) => number) => list.reduce((n, s) => n + pick(s), 0)

  const totals = computed(() => {
    const list = shopsInView.value
    const orders = sum(list, s => s.today.orders)
    const lastWeek = sum(list, s => s.today.ordersLastWeek)
    // Average accept time weighted by each shop's orders.
    const acceptWeighted = sum(list, s => s.today.avgAcceptSeconds * s.today.orders)
    return {
      orders,
      ordersChange: orders - lastWeek,
      sales: sum(list, s => s.today.sales),
      delivery: sum(list, s => s.today.delivery),
      pickup: sum(list, s => s.today.pickup),
      avgAcceptSeconds: orders ? acceptWeighted / orders : 0,
    }
  })

  const ordersChangeLabel = computed(() => {
    const change = totals.value.ordersChange
    const day = nairobiWeekday()
    if (change === 0) return `Same as last ${day}`
    return `${change > 0 ? '+' : ''}${change} vs last ${day}`
  })

  /** Delivery share of today's orders, 0–100, for the split bar. */
  const deliveryShare = computed(() => {
    const { delivery, pickup } = totals.value
    return delivery + pickup ? Math.round((delivery / (delivery + pickup)) * 100) : 0
  })

  const shopRows = computed(() => shops.value.map(shop => ({
    shop,
    landmark: shop.landmark.split(',')[0] ?? '',
    orders: shop.today.orders,
    sales: formatKsh(shop.today.sales),
    split: `${shop.today.delivery} · ${shop.today.pickup}`,
    avgAccept: formatSeconds(shop.today.avgAcceptSeconds),
    state: shop.status === 'setting-up' ? 'setting-up' as const : shop.open ? 'open' as const : 'closed' as const,
  })))

  const payoutRows = computed(() => shopsInView.value.map(shop => ({
    shop,
    account: payoutAccountLabel(shop.payout),
    timing: FREQUENCY_LABELS[shop.payout.frequency],
    paid: formatKsh(shop.today.paidOut),
    paysAt: shop.today.paidOut ? '' : shop.today.paysAt,
  })))

  /** Shops in view that still need setting up ("Finish setting up …" bars). */
  const settingUp = computed(() => shopsInView.value.filter(s => s.status === 'setting-up'))

  return { totals, ordersChangeLabel, deliveryShare, shopRows, payoutRows, settingUp, isAllShops: computed(() => !selectedShop.value) }
}
