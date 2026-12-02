import type { VendorShop } from './useVendorAccount'

export type PayoutStatus = 'paid' | 'retrying' | 'processing'

export interface PayoutRecord {
  id: string
  /** ISO time the payout was made (or first tried). */
  at: string
  orderId: string
  method: 'M-Pesa' | 'Equity Bank'
  /** Last digits shown in "M-Pesa · 678". */
  accountTail: string
  /** What was sent to the vendor. */
  amount: number
  /** Before a complaint hold, when one applied: "KSh 1,700 – 900 held". */
  gross?: number
  held?: number
  status: PayoutStatus
  receipt: string
  deliveredAt: string
  /** "Delivery · Ngozi A., Kilimani" or "Pickup · …". */
  fulfilment: 'Delivery' | 'Pickup'
  customer: string
  items: { qty: number, name: string, price: number }[]
  packaging: number
}

export const PAYOUT_STATUS: Record<PayoutStatus, { label: string, tone: 'success' | 'warning' }> = {
  paid: { label: 'Paid', tone: 'success' },
  retrying: { label: 'Retrying', tone: 'warning' },
  processing: { label: 'Processing', tone: 'warning' },
}

/** Koko Market's share on top of the vendor's price, paid by the customer. */
export const KOKO_RATE = { Delivery: 0.1, Pickup: 0.05 } as const

const MIN = 60_000

/** hh:mm Nairobi time today (daysAgo moves it back), as ISO. Nairobi is UTC+3 all year. */
function atTime(hhmm: string, daysAgo = 0) {
  const day = new Date(Date.now() - daysAgo * 24 * 60 * MIN).toLocaleDateString('en-CA', { timeZone: NAIROBI_TIME_ZONE })
  return new Date(`${day}T${hhmm}:00+03:00`).toISOString()
}

/** Sample payouts from the design. TODO: connect API. */
function samplePayouts(): PayoutRecord[] {
  const p = (r: Omit<PayoutRecord, 'method' | 'accountTail' | 'receipt' | 'deliveredAt' | 'fulfilment' | 'customer' | 'items' | 'packaging'> & Partial<PayoutRecord>): PayoutRecord => ({
    method: 'M-Pesa',
    accountTail: '678',
    receipt: `SK${r.id.replace('KP-', '')}H7Q2LM`,
    deliveredAt: new Date(new Date(r.at).getTime() - 2 * MIN).toISOString(),
    fulfilment: 'Delivery',
    customer: 'Customer, Kilimani',
    items: [{ qty: 1, name: 'Jollof rice & chicken', price: r.amount - 100 }],
    packaging: 100,
    ...r,
  })
  return [
    p({ id: 'KP-5531', at: atTime('20:41'), orderId: 'KM-20488', amount: 2300, status: 'paid', items: [{ qty: 2, name: 'Jollof rice & chicken', price: 1100 }] }),
    p({ id: 'KP-5528', at: atTime('20:12'), orderId: 'KM-20486', amount: 800, gross: 1700, held: 900, status: 'paid', items: [{ qty: 1, name: 'Beef suya (large)', price: 900 }, { qty: 1, name: 'Jollof rice', price: 700 }] }),
    p({ id: 'KP-5524', at: atTime('19:52'), orderId: 'KM-20481', amount: 2200, status: 'paid', items: [{ qty: 1, name: 'Egusi soup & pounded yam', price: 1400 }, { qty: 1, name: 'Chapman', price: 700 }] }),
    p({ id: 'KP-5519', at: atTime('19:30'), orderId: 'KM-20477', amount: 1600, status: 'paid', receipt: 'SKV4H7Q2LM', customer: 'Ngozi A., Kilimani', items: [{ qty: 1, name: 'Fried rice & beef', price: 1100 }, { qty: 1, name: 'Puff-puff (6 pcs)', price: 400 }] }),
    p({ id: 'KP-5507', at: atTime('14:10'), orderId: 'KM-20462', amount: 3100, status: 'retrying', receipt: '', items: [{ qty: 2, name: 'Party jollof tray', price: 1500 }] }),
    p({ id: 'KP-5498', at: atTime('13:02'), orderId: 'KM-20455', amount: 1300, status: 'paid', fulfilment: 'Pickup', items: [{ qty: 1, name: 'Peppered snail', price: 1200 }] }),
    p({ id: 'KP-5490', at: atTime('21:18', 1), orderId: 'KM-20441', amount: 2500, status: 'paid', items: [{ qty: 2, name: 'Asun (goat) platter', price: 1200 }] }),
    p({ id: 'KP-5486', at: atTime('20:47', 1), orderId: 'KM-20437', amount: 1900, status: 'paid', items: [{ qty: 1, name: 'Ofada rice & ayamase', price: 1800 }] }),
    p({ id: 'KP-5479', at: atTime('19:55', 1), orderId: 'KM-20430', amount: 1400, status: 'paid', items: [{ qty: 1, name: 'Moi moi & pap', price: 1300 }] }),
    p({ id: 'KP-5471', at: atTime('18:20', 1), orderId: 'KM-20422', amount: 2700, status: 'paid', items: [{ qty: 2, name: 'Fried rice & beef', price: 1300 }] }),
  ]
}

/** Sales for the last 14 days (your prices + packaging); today last. */
const SALES_14_DAYS = [21800, 19900, 23400, 18800, 24500, 28400, 27100, 16400, 22300, 23400, 22000, 26200, 31200, 31000]

/** "Today, 8:41 PM" / "Yesterday, 9:18 PM" / "4 Nov, 9:18 PM" in Nairobi time. */
export function formatPayoutTime(iso: string) {
  const date = new Date(iso)
  const day = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: NAIROBI_TIME_ZONE })
  const time = date.toLocaleTimeString('en-US', { timeZone: NAIROBI_TIME_ZONE, hour: 'numeric', minute: '2-digit' })
  const today = new Date()
  const yesterday = new Date(today.getTime() - 24 * 60 * MIN)
  if (day(date) === day(today)) return `Today, ${time}`
  if (day(date) === day(yesterday)) return `Yesterday, ${time}`
  return `${date.toLocaleDateString('en-GB', { timeZone: NAIROBI_TIME_ZONE, day: 'numeric', month: 'short' })}, ${time}`
}

export const formatClock = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-US', { timeZone: NAIROBI_TIME_ZONE, hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/, '')

/** Earnings and payouts for one shop. Sample data for Kilimani; other shops start empty. */
export function useEarnings(shopRef: MaybeRefOrGetter<VendorShop>) {
  const shop = computed(() => toValue(shopRef))
  const { cases } = useComplaints()
  const all = useState<Record<string, PayoutRecord[]>>('payouts', () => ({ kilimani: samplePayouts() }))

  const payouts = computed(() => all.value[shop.value.id] ?? [])
  const retrying = computed(() => payouts.value.find(p => p.status === 'retrying') ?? null)

  /** Today's complaint cases for this shop. Held ones count in "In a complaint"; refunded ones stay deducted. */
  const todayCases = computed(() => cases.value.filter(c =>
    c.shopId === shop.value.id
    && new Date(c.reportedAt).toDateString() === new Date().toDateString()
    && c.status !== 'closed-paid',
  ))
  const heldToday = computed(() => todayCases.value.filter(c => c.status === 'needs-reply' || c.status === 'under-review'))

  const hasSample = computed(() => shop.value.id === 'kilimani')

  const summary = computed(() => {
    if (!hasSample.value) {
      return { paidToday: 0, paidTodayOrders: 0, onTheWay: 0, onTheWayOrders: 0, held: 0, heldCount: 0, paidThisMonth: 0, itemSales: 0, orders: 0, packaging: 0, deductions: [] as typeof todayCases.value, youEarn: 0 }
    }
    const itemSales = 29600
    const orders = 14
    const packaging = orders * 100
    const held = heldToday.value.reduce((n, c) => n + c.amount, 0)
    const deducted = todayCases.value.reduce((n, c) => n + c.amount, 0)
    const youEarn = itemSales + packaging - deducted
    const onTheWay = 6100
    return {
      paidToday: youEarn - onTheWay,
      paidTodayOrders: orders - 3,
      onTheWay,
      onTheWayOrders: 3,
      held,
      heldCount: heldToday.value.length,
      paidThisMonth: 142750,
      itemSales,
      orders,
      packaging,
      deductions: todayCases.value,
      youEarn,
    }
  })

  /** Last 14 days: { label: "24", date, amount, today }. */
  const sales = computed(() => {
    const values = hasSample.value ? SALES_14_DAYS : SALES_14_DAYS.map(() => 0)
    return values.map((amount, i) => {
      const date = new Date()
      date.setDate(date.getDate() - (13 - i))
      return {
        label: String(Number(date.toLocaleDateString('en-GB', { timeZone: NAIROBI_TIME_ZONE, day: 'numeric' }))),
        long: date.toLocaleDateString('en-GB', { timeZone: NAIROBI_TIME_ZONE, weekday: 'short', day: 'numeric', month: 'short' }),
        amount,
        today: i === 13,
      }
    })
  })

  const todayLabel = computed(() => new Date().toLocaleDateString('en-GB', { timeZone: NAIROBI_TIME_ZONE, weekday: 'short', day: 'numeric', month: 'short' }).replace(',', ''))
  const monthStart = computed(() => `Since 1 ${new Date().toLocaleDateString('en-GB', { timeZone: NAIROBI_TIME_ZONE, month: 'short' })}`)

  return { payouts, retrying, summary, sales, todayLabel, monthStart }
}
