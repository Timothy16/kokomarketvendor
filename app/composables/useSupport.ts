export interface SupportRequest {
  id: string
  title: string
  openedAt: string
  status: 'open' | 'in-progress' | 'done'
}

export const SUPPORT_REQUEST_STATUS = {
  'open': { label: 'Open', tone: 'neutral' },
  'in-progress': { label: 'In progress', tone: 'warning' },
  'done': { label: 'Done', tone: 'success' },
} as const

/** Common questions. The answers were approved by the product owner (Dec 2026). */
export const SUPPORT_FAQS = [
  {
    question: 'When do I get paid?',
    answer: 'Each shop is paid to its own account, on the timing you picked: Instant (after each delivered order), Daily (every evening), Weekly (every Monday) or Monthly (on the 1st). Payments are released once the customer confirms the order arrived. See every payout in Earnings.',
  },
  {
    question: 'Why do customers see a higher price?',
    answer: 'You always get your full price. Customers pay 5% more for pickup and 10% more for delivery, plus the delivery fee. That pays Koko Market and the riders.',
  },
  {
    question: 'What if I miss the 5-minute timer?',
    answer: 'The order is cancelled and the customer gets their money back. Add 2 staff WhatsApp numbers in Order alerts, and pause the shop when you\'re too busy.',
  },
  {
    question: 'Who delivers my orders?',
    answer: 'Koko riders collect from your shop and deliver. The customer pays the delivery fee to Koko, so you always receive your full price. Pickup customers collect from your shop.',
  },
  {
    question: 'A customer says the order didn\'t arrive',
    answer: 'Check the order in Orders for its status and the rider\'s updates. If it isn\'t sorted, raise it in Complaints with the order number. The payment is held until it\'s resolved.',
  },
] as const

const digits = (value: string) => value.replace(/\D/g, '')

/** Help & support: contact links (from runtime config) and the vendor's requests to Koko. */
export function useSupport() {
  const config = useRuntimeConfig().public

  const contacts = computed(() => ({
    phone: String(config.supportPhone),
    phoneHref: `tel:+${digits(String(config.supportPhone))}`,
    whatsappHref: `https://wa.me/${digits(String(config.supportWhatsapp))}`,
    email: String(config.supportEmail),
    emailHref: `mailto:${config.supportEmail}`,
  }))

  // TODO: connect API: the vendor's support requests (KS-…). Requests have no screens yet.
  const requests = useState<SupportRequest[]>('support-requests', () => [
    { id: 'KS-314', title: 'Help setting up Westlands', openedAt: '2026-11-05T09:00:00.000Z', status: 'in-progress' },
    { id: 'KS-311', title: 'Change bank account name', openedAt: '2026-10-30T09:00:00.000Z', status: 'done' },
    { id: 'KS-298', title: 'Add 6 new menu items', openedAt: '2026-10-24T09:00:00.000Z', status: 'done' },
  ])

  const formatOpened = (iso: string) =>
    new Date(iso).toLocaleDateString('en-GB', { timeZone: NAIROBI_TIME_ZONE, day: 'numeric', month: 'short' })

  return { contacts, requests, formatOpened }
}
