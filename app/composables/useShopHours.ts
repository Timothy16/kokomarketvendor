import type { PauseDuration, ShopDayHours, ShopHours } from '#shared/types/vendor-api'
import type { DayHours } from './useShopSettings'
import type { VendorShop } from './useVendorAccount'

/** The short pauses; "Rest of today" and "until I turn it back on" have their own buttons. */
export const PAUSE_OPTIONS: { label: string, value: PauseDuration }[] = [
  { label: '30 minutes', value: '30_minutes' },
  { label: '1 hour', value: '1_hour' },
  { label: '2 hours', value: '2_hours' },
]

/** "monday" → "Monday". A day switched on with no times yet starts at 10:00–22:00. */
export function toDayForm(days: ShopDayHours[]): DayHours[] {
  return days.map(d => ({
    day: d.day.charAt(0).toUpperCase() + d.day.slice(1),
    open: d.open,
    opens: d.opensAt ?? '10:00',
    closes: d.closesAt ?? '22:00',
  }))
}

function toApiDays(days: DayHours[]): ShopDayHours[] {
  return days.map(d => ({
    day: d.day.toLowerCase() as ShopDayHours['day'],
    open: d.open,
    opensAt: d.open ? d.opens : null,
    closesAt: d.open ? d.closes : null,
  }))
}

/** "3:08 PM", or "Mon 10:00 AM" when it isn't today (Nairobi time). */
function changeTime(iso: string) {
  const at = new Date(iso)
  const dayKey = (date: Date) => date.toLocaleDateString('en-CA', { timeZone: NAIROBI_TIME_ZONE })
  const time = at.toLocaleTimeString('en-US', { timeZone: NAIROBI_TIME_ZONE, hour: 'numeric', minute: '2-digit' })
  if (dayKey(at) === dayKey(new Date())) return time
  return `${at.toLocaleDateString('en-US', { timeZone: NAIROBI_TIME_ZONE, weekday: 'short' })} ${time}`
}

/** "Open now · closes at 11:00 PM", "Paused until 3:08 PM", "Closed · opens Mon 10:00 AM". */
export function availabilityText(availability: ShopHours['availability']) {
  const at = availability.nextChangeAt ? changeTime(availability.nextChangeAt) : ''
  if (availability.state === 'open') return at ? `Open now · closes at ${at}` : 'Open now'
  if (availability.state === 'paused') return at ? `Paused until ${at}` : 'Paused until you turn it back on'
  return at && availability.nextState === 'open' ? `Closed · opens ${at}` : 'Closed'
}

/** Which shops are paused, by API id (from their hours). Read by the top bar and the shop switcher. */
export const useShopsPaused = () => useState<Record<string, boolean>>('shops-paused', () => ({}))

/**
 * Opening hours, pause and default prep time for one shop (GET …/hours). Every change answers with
 * the shop's hours, which replace what's on screen.
 */
export function useShopHours(shopRef: MaybeRefOrGetter<VendorShop>) {
  const api = useApi()
  const shop = computed(() => toValue(shopRef))
  const base = () => `/vendor/shops/${shop.value.apiId}`
  const { data, status, refresh } = useAsyncData(
    () => `shop-hours-${shop.value.apiId ?? 'none'}`,
    () => (shop.value.apiId ? api<ShopHours>(`${base()}/hours`) : Promise.resolve(null)),
    { server: false, lazy: true },
  )
  // Every answer (load, pause, resume, hours) says whether the shop is paused.
  const paused = useShopsPaused()
  watch(data, (h) => {
    const id = shop.value.apiId
    if (h && id) paused.value = { ...paused.value, [id]: h.availability.state === 'paused' }
  }, { immediate: true })

  async function send(path: string, method: 'PUT' | 'POST', body?: object) {
    try {
      data.value = await api<ShopHours>(`${base()}/${path}`, { method, body })
      return { ok: true as const, hours: data.value }
    }
    catch (error) {
      return { ok: false as const, message: apiErrorMessage(error) }
    }
  }

  return {
    hours: computed(() => data.value ?? null),
    loading: computed(() => !data.value && (status.value === 'pending' || status.value === 'idle')),
    failed: computed(() => !data.value && status.value === 'error'),
    refresh,
    saveDays: (days: DayHours[]) => send('hours', 'PUT', { days: toApiDays(days) }),
    pause: (duration: PauseDuration) => send('pause', 'POST', { duration }),
    resume: () => send('resume', 'POST'),
    setPrepMinutes: (minutes: number) => send('prep-time', 'PUT', { minutes }),
  }
}

/**
 * Loads whether each live shop is paused (GET …/hours per shop), for the "Receiving orders" pill with
 * All shops. Again when the vendor comes back to the tab, since a timed pause ends by itself.
 */
export function useLoadShopsPaused(shopsRef: MaybeRefOrGetter<VendorShop[]>) {
  const api = useApi()
  const paused = useShopsPaused()
  const ids = computed(() => toValue(shopsRef).filter(s => s.status === 'live' && s.apiId).map(s => s.apiId!))

  async function load() {
    const answers = await Promise.all(ids.value.map(id =>
      api<ShopHours>(`/vendor/shops/${id}/hours`).then(h => [id, h.availability.state === 'paused'] as const).catch(() => null),
    ))
    const known = answers.filter(a => a !== null)
    if (known.length) paused.value = { ...paused.value, ...Object.fromEntries(known) }
  }

  const onVisible = () => document.visibilityState === 'visible' && load()
  watch(() => ids.value.join(), () => load())
  onMounted(() => {
    load()
    document.addEventListener('visibilitychange', onVisible)
  })
  onBeforeUnmount(() => document.removeEventListener('visibilitychange', onVisible))
}
