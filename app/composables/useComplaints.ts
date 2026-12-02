export type ComplaintStatus = 'needs-reply' | 'under-review' | 'refunded' | 'closed-paid'

export interface ComplaintCase {
  id: string
  orderId: string
  shopId: string
  customerName: string
  /** "Missing item", "Damaged item", "Wrong item", "Didn't arrive". */
  problem: string
  /** Short detail under the problem: "Beef suya (large)". */
  detail: string
  items: { qty: number, name: string, note: string, price: number }[]
  /** Amount held from the vendor's payouts (the vendor's price). */
  amount: number
  /** What the customer gets back if refunded (they paid +10% for delivery, +5% for pickup). */
  customerRefund: number
  customerMessage: string
  /** Demo: the customer's photo; empty shows a placeholder tile. */
  photoUrl: string
  hasPhoto: boolean
  reportedAt: string
  deliveredAt: string
  riderName: string
  /** Payout the held money came off: "KP-5528". */
  payoutId: string
  status: ComplaintStatus
  /** Deadline for the vendor's reply (ISO); empty when no reply is needed. */
  replyBy: string
  /** Rider problems are handled by Koko and never come off the vendor's payouts. */
  handledByKoko: boolean
}

export const COMPLAINT_STATUS: Record<ComplaintStatus, { label: string, tone: 'warning' | 'danger' | 'success' }> = {
  'needs-reply': { label: 'Needs your reply', tone: 'warning' },
  'under-review': { label: 'Under review', tone: 'warning' },
  'refunded': { label: 'Refunded', tone: 'danger' },
  'closed-paid': { label: 'Closed · paid to you', tone: 'success' },
}

const HOUR = 60 * 60 * 1000

/** Sample cases from the design, with times relative to now. TODO: connect API. */
function sampleCases(): ComplaintCase[] {
  const now = Date.now()
  const iso = (offset: number) => new Date(now + offset).toISOString()
  const base = { shopId: 'kilimani', photoUrl: '', hasPhoto: false, handledByKoko: false, replyBy: '', riderName: 'Peter M.' }
  return [
    {
      ...base,
      id: 'KC-1042',
      orderId: 'KM-20481',
      customerName: 'James Otieno',
      problem: 'Missing item',
      detail: 'Beef suya (large)',
      items: [{ qty: 1, name: 'Beef suya (large)', note: 'Note: extra spicy', price: 900 }],
      amount: 900,
      customerRefund: 990,
      customerMessage: 'The bag only had the jollof rice. No suya inside.',
      hasPhoto: true,
      reportedAt: iso(-1 * HOUR),
      deliveredAt: iso(-1.2 * HOUR),
      payoutId: 'KP-5528',
      status: 'needs-reply',
      replyBy: iso(23 * HOUR + 10 * 60 * 1000),
    },
    {
      ...base,
      id: 'KC-1038',
      orderId: 'KM-20419',
      customerName: 'Wanjiru K.',
      problem: 'Damaged item',
      detail: 'Pepper soup spilled',
      items: [{ qty: 1, name: 'Goat pepper soup', note: '', price: 1200 }],
      amount: 1200,
      customerRefund: 1320,
      customerMessage: 'The soup leaked all over the bag.',
      reportedAt: iso(-26 * HOUR),
      deliveredAt: iso(-26.3 * HOUR),
      payoutId: 'KP-5491',
      status: 'under-review',
    },
    {
      ...base,
      id: 'KC-1029',
      orderId: 'KM-20310',
      customerName: 'Chinedu A.',
      problem: 'Wrong item',
      detail: 'Got fried rice, ordered jollof',
      items: [{ qty: 1, name: 'Jollof rice with chicken', note: '', price: 1200 }],
      amount: 1200,
      customerRefund: 1320,
      customerMessage: 'I ordered jollof but got fried rice.',
      reportedAt: iso(-4 * 24 * HOUR),
      deliveredAt: iso(-4 * 24 * HOUR - 0.4 * HOUR),
      payoutId: 'KP-5402',
      status: 'refunded',
    },
    {
      ...base,
      id: 'KC-1021',
      orderId: 'KM-20255',
      customerName: 'Amina H.',
      problem: 'Didn\'t arrive',
      detail: 'Rider problem · handled by Koko',
      items: [{ qty: 2, name: 'Jollof rice with chicken', note: '', price: 1200 }],
      amount: 2400,
      customerRefund: 2640,
      customerMessage: 'The rider never came.',
      reportedAt: iso(-8 * 24 * HOUR),
      deliveredAt: '',
      payoutId: 'KP-5350',
      status: 'closed-paid',
      handledByKoko: true,
    },
  ]
}

/** "23 h left" / "45 min left" / "Overdue". */
export function timeLeft(iso: string, now = Date.now()) {
  if (!iso) return ''
  const ms = new Date(iso).getTime() - now
  if (ms <= 0) return 'Overdue'
  const hours = Math.floor(ms / HOUR)
  return hours >= 1 ? `${hours} h` : `${Math.max(1, Math.floor(ms / 60000))} min`
}

/** "today at 8:04 PM" or "30 Oct at 8:04 PM", in Nairobi time. */
export function formatDayTime(iso: string) {
  if (!iso) return ''
  const date = new Date(iso)
  const day = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: NAIROBI_TIME_ZONE })
  const time = date.toLocaleTimeString('en-US', { timeZone: NAIROBI_TIME_ZONE, hour: 'numeric', minute: '2-digit' })
  if (day(date) === day(new Date())) return `today at ${time}`
  return `${date.toLocaleDateString('en-GB', { timeZone: NAIROBI_TIME_ZONE, day: 'numeric', month: 'short' })} at ${time}`
}

/** Customer complaint cases on the vendor's orders. */
export function useComplaints() {
  // TODO: connect API: load the vendor's complaint cases.
  const cases = useState<ComplaintCase[]>('complaint-cases', sampleCases)

  const openCases = computed(() => cases.value.filter(c => c.status === 'needs-reply' || c.status === 'under-review'))
  const closedCases = computed(() => cases.value.filter(c => c.status === 'refunded' || c.status === 'closed-paid'))
  /** Sidebar badge: cases waiting for the vendor. */
  const needsReplyCount = computed(() => cases.value.filter(c => c.status === 'needs-reply').length)

  const findCase = (id: string) => cases.value.find(c => c.id === id)

  async function sendReply(id: string, reply: { agree: boolean, message: string, photos: string[] }) {
    // TODO: connect API: send the vendor's reply. Koko Market decides disagreements.
    await new Promise(resolve => setTimeout(resolve, 800))
    const found = findCase(id)
    if (!found) return
    found.status = reply.agree ? 'refunded' : 'under-review'
    found.replyBy = ''
  }

  return { cases, openCases, closedCases, needsReplyCount, findCase, sendReply }
}
