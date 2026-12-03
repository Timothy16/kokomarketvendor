export type OrderStatus = 'new' | 'preparing' | 'ready' | 'done' | 'declined'
export type Fulfilment = 'Delivery' | 'Pickup'

export interface OrderOption {
  name: string
  price: number
}

export interface OrderLine {
  id: string
  name: string
  qty: number
  /** Your price for one, before its options. */
  price: number
  options: OrderOption[]
  /** Customer's note, e.g. "less pepper please". */
  note: string
  /** Short role, e.g. "Side". */
  label: string
  kind: 'meal' | 'grocery'
  /** A swap sent to the customer, waiting for their answer. */
  swap?: { name: string, price: number }
}

export interface OrderRider {
  name: string
  phone: string
  bike: string
  arrivesAt: string
  /** At the shop, waiting to collect. */
  atShop: boolean
}

export interface Order {
  id: string
  shopId: string
  placedAt: string
  fulfilment: Fulfilment
  /** Delivery area, e.g. "Lavington". */
  area: string
  customer: string
  customerPhone: string
  status: OrderStatus
  lines: OrderLine[]
  packaging: number
  /** New orders: accept before this time. */
  acceptBy: string
  readyBy: string | null
  readyAt: string | null
  doneAt: string | null
  /** Delivery: a Koko rider, or the shop's own rider. */
  riderMode: 'koko' | 'own'
  rider: OrderRider | null
  /** Pickup: when the customer was told, and what they said. */
  customerReply: string
  /** Money sent back to the customer (changes, removed items, declines). */
  refunded: number
  declineReason: string
  timeline: { at: string, text: string }[]
}

export const ACCEPT_WINDOW_MS = 5 * 60_000
export const READY_IN_OPTIONS = [15, 20, 30, 45] as const

const MIN = 60_000
const SAMPLE_RIDERS = [
  { name: 'Peter M.', phone: '+254 711 402 118', bike: 'KMFG 213C' },
  { name: 'Brian O.', phone: '+254 722 903 441', bike: 'KMEX 870L' },
  { name: 'Kevin W.', phone: '+254 733 118 290', bike: 'KMDT 542A' },
]

/** "7:40 PM" in Nairobi. */
export const orderClock = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-US', { timeZone: NAIROBI_TIME_ZONE, hour: 'numeric', minute: '2-digit' })

/** "7:40" (no AM/PM), for the small tags. */
export const orderClockShort = (iso: string) => orderClock(iso).replace(/\s?[AP]M$/, '')

export const lineUnit = (line: OrderLine) => line.price + line.options.reduce((n, o) => n + o.price, 0)
export const lineTotal = (line: OrderLine) => line.qty * lineUnit(line)
export const itemsTotal = (order: Order) => order.lines.reduce((n, l) => n + lineTotal(l), 0)
/** What the shop receives: items at its prices plus packaging. */
export const orderTotal = (order: Order) => itemsTotal(order) + (order.lines.some(l => l.qty > 0) ? order.packaging : 0)
/** "egusi soup, assorted meat" for the cards. */
export const optionsSummary = (line: OrderLine) => line.options.map(o => o.name.toLowerCase()).join(', ')
/** Koko Market's share the customer also gets back on a refund (5% pickup, 10% delivery). */
export const kokoRate = (order: Order) => KOKO_RATE[order.fulfilment]

/** Ready-in time suggested from what's in the order: groceries only 15, a big order 30, otherwise 20. */
export function suggestedReady(order: Order): number {
  const live = order.lines.filter(l => l.qty > 0)
  if (live.every(l => l.kind === 'grocery')) return 15
  return live.reduce((n, l) => n + l.qty, 0) > 5 ? 30 : 20
}

export const initialsOf = (name: string) => name.split(/\s+/).map(p => p[0] ?? '').join('').replace(/\./g, '').slice(0, 2).toUpperCase()

// ---------- Sample orders (Kitchenette Kilimani), relative to now so the board always looks live ----------

function line(name: string, qty: number, price: number, extra: Partial<OrderLine> = {}): OrderLine {
  return { id: `${name}-${qty}-${price}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name, qty, price, options: [], note: '', label: '', kind: 'meal', ...extra }
}

function sampleOrders(now: number): Order[] {
  const at = (minutes: number) => new Date(now + minutes * MIN).toISOString()
  const base = (id: string, placed: number, fulfilment: Fulfilment, area: string, customer: string, lines: OrderLine[]): Order => ({
    id,
    shopId: 'kilimani',
    placedAt: at(placed),
    fulfilment,
    area,
    customer,
    customerPhone: '+254 712 000 000',
    status: 'done',
    lines,
    packaging: 100,
    acceptBy: at(placed + 5),
    readyBy: null,
    readyAt: null,
    doneAt: null,
    riderMode: 'koko',
    rider: null,
    customerReply: '',
    refunded: 0,
    declineReason: '',
    timeline: [{ at: at(placed), text: 'Order placed' }],
  })
  const done = (o: Order, readyMin: number, doneMin: number): Order => ({ ...o, status: 'done', readyBy: at(readyMin), readyAt: at(readyMin), doneAt: at(doneMin) })

  const orders: Order[] = [
    // New
    {
      ...base('KM-20492', -0.5, 'Delivery', 'Lavington', 'Wanjiru K.', [
        line('Pounded yam', 1, 300, { options: [{ name: 'Egusi soup', price: 800 }, { name: 'Assorted meat', price: 600 }], note: 'less pepper please' }),
        line('Jollof rice & chicken', 1, 1200),
        line('Fried plantain', 1, 200, { label: 'Side' }),
        line('Chapman', 1, 400),
      ]),
      status: 'new',
      acceptBy: new Date(now + 4 * MIN + 32_000).toISOString(),
    },

    // Preparing
    {
      ...base('KM-20490', -9, 'Delivery', 'Kilimani', 'Otieno J.', [
        line('Fried rice & beef', 1, 1100),
        line('Fried plantain', 2, 200, { label: 'Side' }),
        line('Chapman', 1, 400),
      ]),
      status: 'preparing',
      readyBy: at(16),
      rider: { ...SAMPLE_RIDERS[0]!, arrivesAt: at(10), atShop: false },
      timeline: [
        { at: at(-9), text: 'Order placed' },
        { at: at(-8), text: 'Accepted by Chinedu on WhatsApp' },
        { at: at(-8), text: 'Ready time 25 min' },
        { at: at(-7), text: 'Peter M. accepted the ride' },
      ],
    },
    {
      ...base('KM-20488', -16, 'Delivery', 'Kileleshwa', 'Amina S.', [
        line('Amala', 2, 300, { options: [{ name: 'Ewedu', price: 500 }, { name: 'Goat meat', price: 800 }] }),
      ]),
      status: 'preparing',
      readyBy: at(25),
      timeline: [{ at: at(-16), text: 'Order placed' }, { at: at(-15), text: 'Accepted by Grace on WhatsApp' }],
    },
    {
      ...base('KM-20487', -18, 'Delivery', 'Kilimani', 'Mercy N.', [
        line('Palm oil · 1 L', 1, 550, { kind: 'grocery' }),
        line('Ijebu garri (white) · 2 kg', 1, 850, { kind: 'grocery' }),
      ]),
      status: 'preparing',
      readyBy: at(7),
      rider: { ...SAMPLE_RIDERS[1]!, arrivesAt: at(5), atShop: false },
      timeline: [{ at: at(-18), text: 'Order placed' }, { at: at(-17), text: 'Accepted on the dashboard' }],
    },
    {
      ...base('KM-20486', -20, 'Pickup', 'Pickup', 'Ngozi A.', [
        line('Jollof rice & chicken', 1, 1200),
        line('Chicken wings (4 pcs)', 1, 600, { label: 'Side' }),
      ]),
      status: 'preparing',
      readyBy: at(5),
      timeline: [{ at: at(-20), text: 'Order placed' }, { at: at(-19), text: 'Accepted by Chinedu on WhatsApp' }],
    },

    // Ready
    {
      ...base('KM-20484', -35, 'Delivery', 'Westlands', 'Daniel M.', [
        line('Egusi soup', 3, 800, { options: [{ name: 'Goat meat', price: 800 }] }),
        line('Pounded yam', 3, 300),
      ]),
      status: 'ready',
      readyBy: at(-2),
      readyAt: at(-2),
      rider: { name: 'John K.', phone: '+254 700 551 209', bike: 'KMCZ 114B', arrivesAt: at(-1), atShop: true },
    },
    {
      ...base('KM-20483', -38, 'Pickup', 'Pickup', 'Tunde O.', [line('Fried rice & beef', 1, 1100)]),
      status: 'ready',
      readyBy: at(-5),
      readyAt: at(-5),
      customerReply: 'on my way, 10 min',
    },
    {
      ...base('KM-20481', -45, 'Delivery', 'Kilimani', 'Faith W.', [
        line('Jollof rice & chicken', 1, 1200),
        line('Fried rice & beef', 1, 1100),
      ]),
      status: 'ready',
      readyBy: at(-10),
      readyAt: at(-10),
      riderMode: 'own',
    },

    // Done today
    done(base('KM-20480', -50, 'Delivery', 'Kilimani', 'Kamau P.', [line('Jollof rice & chicken', 2, 1200)]), -30, -24),
    done(base('KM-20478', -60, 'Pickup', 'Pickup', 'Lilian A.', [
      line('Efo riro', 1, 1000, { options: [{ name: 'Assorted meat', price: 600 }] }),
      line('Semo', 1, 250),
    ]), -45, -42),
    done(base('KM-20476', -75, 'Delivery', 'Lavington', 'Chris O.', [line('Ofada rice & ayamase', 1, 1400), line('Zobo', 1, 250)]), -55, -47),
    done(base('KM-20474', -90, 'Delivery', 'Kilimani', 'Esther M.', [line('Coconut rice & fish', 1, 1300)]), -70, -62),
    done(base('KM-20473', -100, 'Pickup', 'Pickup', 'Yusuf H.', [line('White rice & stew', 2, 900)]), -82, -78),
    done(base('KM-20471', -115, 'Delivery', 'Kileleshwa', 'Joy K.', [line('Pounded yam', 1, 300, { options: [{ name: 'Ogbono', price: 800 }] }), line('Beef', 1, 500)]), -95, -86),
    done(base('KM-20470', -125, 'Delivery', 'Lavington', 'Paul N.', [line('Chapman', 2, 400)]), -105, -96),
    done(base('KM-20468', -140, 'Pickup', 'Pickup', 'Rose W.', [line('Moi moi', 2, 300), line('Bottled water (500 ml)', 2, 100)]), -125, -120),
    done(base('KM-20466', -155, 'Delivery', 'Kilimani', 'Ian T.', [line('Fried rice & beef', 1, 1100), line('Soda (300 ml)', 1, 150)]), -135, -128),

    // Earlier (History)
    { ...base('KM-20465', -170, 'Delivery', 'Westlands', 'Brenda C.', [line('Asun (spicy goat)', 1, 1500)]), status: 'declined', declineReason: 'An item is sold out', refunded: 1600 },
    done(base('KM-20431', -1440, 'Delivery', 'Kilimani', 'Kamau P.', [line('Jollof rice & chicken', 1, 1200), line('Chapman', 1, 400)]), -1420, -1410),
    done(base('KM-20427', -1460, 'Pickup', 'Pickup', 'Ngozi A.', [line('Amala', 1, 300, { options: [{ name: 'Ewedu', price: 500 }] })]), -1445, -1440),
    { ...done(base('KM-20419', -1500, 'Delivery', 'Lavington', 'Sam K.', [line('Peppered snail', 1, 1000), line('Fried plantain', 1, 200)]), -1480, -1470), refunded: 220 },
    done(base('KM-20388', -2900, 'Delivery', 'Kileleshwa', 'Mary J.', [line('Egusi soup', 2, 800), line('Pounded yam', 2, 300)]), -2880, -2870),
  ]
  return orders
}

/** A sample new order that "arrives" a little after the vendor opens the app, to show the pop-up and chime. */
function arrivingOrder(now: number): Order {
  const at = (minutes: number) => new Date(now + minutes * MIN).toISOString()
  return {
    id: 'KM-20493',
    shopId: 'kilimani',
    placedAt: at(0),
    fulfilment: 'Pickup',
    area: 'Pickup',
    customer: 'Halima B.',
    customerPhone: '+254 712 000 000',
    status: 'new',
    lines: [line('Fried rice & beef', 2, 1100), line('Zobo', 2, 250)],
    packaging: 100,
    acceptBy: new Date(now + ACCEPT_WINDOW_MS).toISOString(),
    readyBy: null,
    readyAt: null,
    doneAt: null,
    riderMode: 'koko',
    rider: null,
    customerReply: '',
    refunded: 0,
    declineReason: '',
    timeline: [{ at: at(0), text: 'Order placed' }],
  }
}

/** Ticking clock shared by countdowns. The server's time is used until the page is interactive. */
export function useOrdersNow() {
  const now = useState('orders-now', () => Date.now())
  onMounted(() => {
    now.value = Date.now()
    const timer = setInterval(() => (now.value = Date.now()), 1000)
    onBeforeUnmount(() => clearInterval(timer))
  })
  return now
}

/** "4:32" left to accept (stops at 0:00; the API decides what happens then). */
export function acceptLeft(order: Order, now: number) {
  const ms = Math.max(0, new Date(order.acceptBy).getTime() - now)
  const s = Math.ceil(ms / 1000)
  return { ms, label: `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }
}

/**
 * Orders for the shops in view (all shops together when "All shops" is selected), and what the vendor can do.
 * Everything changes on screen only. TODO: connect API (and live updates for new orders and riders).
 */
export function useOrders() {
  const all = useState<Order[]>('orders', () => sampleOrders(Date.now()))
  const { shopsInView, shops } = useVendorAccount()
  const { show } = useVendorToast()

  const inView = computed(() => {
    const ids = new Set(shopsInView.value.map(s => s.id))
    return all.value.filter(o => ids.has(o.shopId))
  })
  const find = (id: string) => all.value.find(o => o.id === id)
  const newOrders = computed(() => inView.value.filter(o => o.status === 'new'))
  /** Sidebar badge: every shop's new orders. */
  const newCount = computed(() => all.value.filter(o => o.status === 'new').length)
  const shopName = (o: Order) => shops.value.find(s => s.id === o.shopId)?.area ?? ''

  const nowIso = () => new Date().toISOString()
  const log = (o: Order, text: string) => o.timeline.push({ at: nowIso(), text })

  function assignRider(o: Order) {
    const pick = SAMPLE_RIDERS[(Number(o.id.replace(/\D/g, '')) || 0) % SAMPLE_RIDERS.length]!
    const ready = o.readyBy ? new Date(o.readyBy).getTime() : Date.now() + 20 * MIN
    o.rider = { ...pick, arrivesAt: new Date(ready - 4 * MIN).toISOString(), atShop: false }
    log(o, `${pick.name} accepted the ride`)
  }

  function accept(id: string, readyMinutes: number, requestRider: boolean) {
    const o = find(id)
    if (!o || o.status !== 'new') return
    o.status = 'preparing'
    o.readyBy = new Date(Date.now() + readyMinutes * MIN).toISOString()
    log(o, 'Accepted on the dashboard')
    log(o, `Ready time ${readyMinutes} min`)
    if (o.fulfilment === 'Delivery' && requestRider) assignRider(o)
    show(`${o.id} accepted · ready by ${orderClock(o.readyBy)}`)
  }

  function requestRider(id: string) {
    const o = find(id)
    if (!o) return
    assignRider(o)
    show(`Rider requested: ${o.rider!.name} arrives ${orderClock(o.rider!.arrivesAt)}`)
  }

  function markReady(id: string) {
    const o = find(id)
    if (!o || o.status !== 'preparing') return
    o.status = 'ready'
    o.readyAt = nowIso()
    log(o, o.fulfilment === 'Pickup' ? 'Ready for pickup · customer told' : 'Food is ready')
    show(o.fulfilment === 'Pickup' ? `${o.id}: we told ${o.customer} it's ready` : `${o.id} is ready${o.rider ? ` · ${o.rider.name} is on the way` : ''}`)
  }

  function markDelivered(id: string) {
    const o = find(id)
    if (!o) return
    o.status = 'done'
    o.doneAt = nowIso()
    log(o, 'Marked delivered · customer asked to confirm')
    show(`${o.id} marked delivered`)
  }

  /** Decline: full refund. `hidden` = sold-out items the vendor switched off on the menu (for the message). */
  function decline(id: string, reason: string, hidden = 0) {
    const o = find(id)
    if (!o) return
    o.refunded = Math.round(orderTotal(o) * (1 + kokoRate(o)))
    o.status = 'declined'
    o.declineReason = reason
    o.doneAt = nowIso()
    log(o, `Declined: ${reason}`)
    show(`${o.id} declined · customer refunded${hidden ? ` · ${hidden} ${hidden === 1 ? 'item' : 'items'} switched off on your menu` : ''}`)
  }

  /** Change order: new quantities (never more than ordered). Returns the refund. */
  function change(id: string, quantities: Record<string, number>, reason: string) {
    const o = find(id)
    if (!o) return
    const before = itemsTotal(o)
    for (const l of o.lines) l.qty = Math.min(l.qty, Math.max(0, quantities[l.id] ?? l.qty))
    const back = Math.round((before - itemsTotal(o)) * (1 + kokoRate(o)))
    o.refunded += back
    log(o, `Order changed: ${reason}`)
    show(`${o.id} changed · ${formatKsh(back)} back to the customer`)
  }

  function sendSwap(id: string, lineId: string, swap: { name: string, price: number }) {
    const o = find(id)
    const l = o?.lines.find(x => x.id === lineId)
    if (!o || !l) return
    l.swap = swap
    log(o, `Swap sent: ${l.name} → ${swap.name}`)
    show(`Swap sent to ${o.customer}. They have 10 minutes to approve.`)
  }

  function removeLine(id: string, lineId: string) {
    const o = find(id)
    const l = o?.lines.find(x => x.id === lineId)
    if (!o || !l) return
    const back = Math.round(lineTotal(l) * (1 + kokoRate(o)))
    l.qty = 0
    l.swap = undefined
    o.refunded += back
    log(o, `${l.name} removed · out of stock`)
    show(`${l.name} removed · ${formatKsh(back)} back to the customer`)
  }

  /** Demo: one sample order arrives ~40 s after the app opens, so the pop-up and chime can be seen. */
  const arrived = useState('orders-sample-arrived', () => false)
  function scheduleSampleArrival(delayMs = 40_000) {
    if (arrived.value) return
    arrived.value = true
    setTimeout(() => {
      if (!all.value.some(o => o.id === 'KM-20493')) all.value.unshift(arrivingOrder(Date.now()))
    }, delayMs)
  }

  return {
    orders: all,
    inView,
    find,
    newOrders,
    newCount,
    shopName,
    accept,
    requestRider,
    markReady,
    markDelivered,
    decline,
    change,
    sendSwap,
    removeLine,
    scheduleSampleArrival,
  }
}
