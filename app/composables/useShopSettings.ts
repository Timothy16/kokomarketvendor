import type { VendorShop } from './useVendorAccount'

export type SettingsCurrency = 'KES' | 'NGN' | 'USD'

export interface DayHours {
  day: string
  open: boolean
  /** "10:00" (24-hour, as <input type="time"> uses). */
  opens: string
  closes: string
}

export interface StaffAlert {
  id: string
  name: string
  role: string
  phone: string
  status: 'connected' | 'waiting'
  whatsapp: boolean
  sms: boolean
}

export interface PayoutMethod {
  id: string
  kind: 'mpesa' | 'bank'
  /** "M-Pesa" or the bank name. */
  provider: string
  /** "+254 712 345 678" or "•••• 7731". */
  account: string
  holder: string
  main: boolean
}

export interface ShopSettings {
  about: string
  cuisines: string[]
  hours: DayHours[]
  prepMinutes: number
  deliveryOn: boolean
  pickupOn: boolean
  pickupInstructions: string
  minimumOrder: number
  staff: StaffAlert[]
  email: { address: string, on: boolean }
  currency: SettingsCurrency
  methods: PayoutMethod[]
}

export const CUISINES = ['Nigerian', 'Rice dishes', 'Swallow & soups', 'Grills', 'Snacks', 'Vegetarian'] as const
export const PREP_TIMES = [10, 15, 20, 30] as const
export const PAUSE_OPTIONS = [
  { label: '30 minutes', value: 30 },
  { label: '1 hour', value: 60 },
  { label: '2 hours', value: 120 },
  { label: 'Rest of today', value: 'today' },
] as const
/** Set by Koko Market and paid by the customer (Pickup & delivery tab). */
export const DELIVERY_FEE = 150

export const SETTINGS_CURRENCIES: readonly { code: SettingsCurrency, name: string }[] = [
  { code: 'KES', name: 'Kenyan shilling' },
  { code: 'NGN', name: 'Naira' },
  { code: 'USD', name: 'US dollar' },
]

/** Areas drawn around a shop on the (placeholder) delivery-area map. */
const NEARBY_AREAS: Record<string, string[]> = {
  Kilimani: ['Lavington', 'Westlands'],
  Westlands: ['Parklands', 'Kileleshwa'],
  Lavington: ['Kileleshwa', 'Kilimani'],
  Karen: ['Langata'],
  CBD: ['Upper Hill', 'South B'],
}
export const nearbyAreas = (area: string) => NEARBY_AREAS[area] ?? []

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

function defaultSettings(shop: VendorShop): ShopSettings {
  return {
    about: '',
    cuisines: [],
    hours: DAYS.map(day => ({ day, open: day !== 'Sunday', opens: '10:00', closes: '22:00' })),
    prepMinutes: 15,
    deliveryOn: true,
    pickupOn: true,
    pickupInstructions: '',
    minimumOrder: 0,
    staff: [],
    email: { address: '', on: false },
    currency: shop.payout.currency,
    methods: [{
      id: `${shop.id}-1`,
      kind: shop.payout.method === 'M-Pesa' ? 'mpesa' : 'bank',
      provider: shop.payout.method,
      account: shop.payout.account,
      holder: '',
      main: true,
    }],
  }
}

/** The design's sample for Kitchenette Kilimani. */
function kilimaniSettings(shop: VendorShop): ShopSettings {
  const base = defaultSettings(shop)
  return {
    ...base,
    about: 'Home-style Nigerian cooking in Kilimani. Party jollof, soups and suya, made fresh every day.',
    cuisines: ['Nigerian', 'Rice dishes', 'Swallow & soups', 'Grills'],
    hours: base.hours.map(d => (d.day === 'Friday' || d.day === 'Saturday' ? { ...d, closes: '23:00' } : d)),
    pickupInstructions: 'Come to the front counter and show your 4-digit code. Parking at the side gate.',
    minimumOrder: 500,
    staff: [
      { id: 's1', name: 'Chinedu', role: 'kitchen', phone: '+254 722 418 104', status: 'connected', whatsapp: true, sms: true },
      { id: 's2', name: 'Grace', role: 'front desk', phone: '+254 733 902 551', status: 'waiting', whatsapp: true, sms: true },
    ],
    email: { address: 'orders@kitchenette.co.ke', on: true },
    methods: [
      { id: 'm1', kind: 'mpesa', provider: 'M-Pesa', account: '+254 712 345 678', holder: 'ADAEZE OKAFOR', main: true },
      { id: 'm2', kind: 'bank', provider: 'Equity Bank', account: '•••• 7731', holder: 'KITCHENETTE NAIROBI LTD', main: false },
    ],
  }
}

/**
 * Settings for one shop (profile extras, hours, pickup & delivery, alerts, payout).
 * Kept per shop id. TODO: connect API.
 */
export function useShopSettings(shopRef: MaybeRefOrGetter<VendorShop>) {
  const all = useState<Record<string, ShopSettings>>('shop-settings', () => ({}))
  const shop = computed(() => toValue(shopRef))

  function ensure() {
    const id = shop.value.id
    if (!all.value[id]) all.value[id] = id === 'kilimani' ? kilimaniSettings(shop.value) : defaultSettings(shop.value)
  }
  ensure()
  watch(() => shop.value.id, ensure)

  const settings = computed<ShopSettings>(() => all.value[shop.value.id] ?? defaultSettings(shop.value))

  /** "11 PM": today's closing time, for "Open till 11 PM". */
  const closesToday = computed(() => {
    const today = new Date().toLocaleDateString('en-GB', { timeZone: NAIROBI_TIME_ZONE, weekday: 'long' })
    const day = settings.value.hours.find(d => d.day === today)
    return day?.open ? formatTime(day.closes, true) : ''
  })

  return { settings, closesToday }
}

/** "22:00" → "10:00 PM" (or "10 PM" with short). */
export function formatTime(value: string, short = false) {
  const [h = 0, m = 0] = value.split(':').map(Number)
  const hour = h % 12 || 12
  const suffix = h < 12 ? 'AM' : 'PM'
  return short && m === 0 ? `${hour} ${suffix}` : `${hour}:${String(m).padStart(2, '0')} ${suffix}`
}

/** The shop Settings is about: the selected one, or the first shop when "All shops" is selected (as designed). */
export function useSettingsShop() {
  const { selectedShop, firstShop } = useVendorAccount()
  return computed(() => selectedShop.value ?? firstShop.value)
}

/** "Saving…" then a toast, for the Save buttons (on screen only until the API exists). */
export function useSettingsSave() {
  const pending = ref(false)
  const { show } = useVendorToast()
  async function save(message: string, apply?: () => void) {
    if (pending.value) return
    pending.value = true
    try {
      // TODO: connect API: save these settings.
      await new Promise(resolve => setTimeout(resolve, 600))
      apply?.()
      show(message)
    }
    finally {
      pending.value = false
    }
  }
  return { pending, save }
}
