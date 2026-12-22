import type { ShopOverview } from '#shared/types/vendor-api'
import type { TrackerStep, VendorShop } from './useVendorAccount'

export type SetupTaskStatus = 'todo' | 'done' | 'progress'

export interface SetupTask {
  key: string
  title: string
  description: string
  icon: 'menu' | 'clock' | 'whatsapp' | 'bag' | 'file' | 'shield' | 'image'
  status: SetupTaskStatus
  /** Tag text: "To do", "Done" or "1 of 4". */
  tag: string
  actionLabel: string
  actionTo: string
  /** Opens a modal on the card instead of going to actionTo. */
  action?: 'photos'
  /** Optional tasks show on the board but don't count towards "x of y done". */
  optional: boolean
  /** Shops page card: "Next: add menu items. Westlands has its own menu." */
  nextText: string
}

type TaskCard = Omit<SetupTask, 'tag'>

/** The API's step keys (GET …/overview, nextStep in GET /vendor/shops) → the board's cards. */
const STEP_CARDS: Record<string, string> = {
  menu: 'menu',
  hours: 'hours',
  staffNumbers: 'staff',
  packagingFee: 'packaging',
  documents: 'documents',
  verifyContact: 'verify',
}

/** What's still needed to go live, for "Set your opening hours to go live." */
const BLOCKERS: Record<string, string> = {
  menu: 'add at least one menu item',
  hours: 'set your opening hours',
  staffNumbers: 'add staff numbers',
  packagingFee: 'set a packaging fee',
  documents: 'upload your documents',
  verifyContact: 'verify your email',
}

/** "Today, 10:42 AM" or "4 Nov, 10:42 AM". */
export function formatSubmittedAt(iso: string) {
  const submitted = new Date(iso)
  if (Number.isNaN(submitted.getTime())) return 'Just now'
  const dayKey = (date: Date) => date.toLocaleDateString('en-CA', { timeZone: NAIROBI_TIME_ZONE })
  const time = submitted.toLocaleTimeString('en-US', { timeZone: NAIROBI_TIME_ZONE, hour: 'numeric', minute: '2-digit' })
  const day = dayKey(submitted) === dayKey(new Date())
    ? 'Today'
    : submitted.toLocaleDateString('en-GB', { timeZone: NAIROBI_TIME_ZONE, day: 'numeric', month: 'short' })
  return `${day}, ${time}`
}

/**
 * GET /vendor/shops/{shopId}/overview: set-up steps and go-live for one shop, asked again each time
 * the board opens and when the vendor comes back to the tab. Plus POST …/go-live.
 */
export function useShopOverview(shopRef: MaybeRefOrGetter<VendorShop>) {
  const api = useApi()
  const shop = computed(() => toValue(shopRef))
  const { data, status, refresh } = useAsyncData(
    () => `shop-overview-${shop.value.apiId ?? 'none'}`,
    () => (shop.value.apiId ? api<ShopOverview>(`/vendor/shops/${shop.value.apiId}/overview`) : Promise.resolve(null)),
    { server: false, lazy: true },
  )

  function onVisible() {
    if (document.visibilityState === 'visible' && shop.value.apiId) refresh()
  }
  onMounted(() => document.addEventListener('visibilitychange', onVisible))
  onBeforeUnmount(() => document.removeEventListener('visibilitychange', onVisible))

  async function goLive() {
    try {
      await api<{ status: string }>(`/vendor/shops/${shop.value.apiId}/go-live`, { method: 'POST' })
    }
    catch (error) {
      return { ok: false as const, message: apiErrorMessage(error) }
    }
    // The board, the Shops page and the switcher all show it live.
    await Promise.all([refresh(), useVendorSession().refresh(true)])
    return { ok: true as const }
  }

  return {
    overview: computed(() => data.value ?? null),
    loading: computed(() => !data.value && (status.value === 'pending' || status.value === 'idle')),
    failed: computed(() => !data.value && status.value === 'error'),
    refresh,
    goLive,
  }
}

/**
 * Set-up tasks, progress and go-live rules for one shop.
 * With the shop's overview (from the API), the steps, counts and go-live follow it. Without it (sample
 * shops), they're worked out here, and before approval the board also shows the business tasks.
 */
export function useShopSetup(shopRef: MaybeRefOrGetter<VendorShop>, overviewRef: MaybeRefOrGetter<ShopOverview | null> = null) {
  const { account, isApproved } = useVendorAccount()
  const shop = computed(() => toValue(shopRef))
  const overview = computed(() => toValue(overviewRef))

  /** Every card, with its status as this app knows it. */
  const cards = computed<Record<string, TaskCard>>(() => {
    const s = shop.value.setup
    const a = account.value
    const area = shop.value.area
    return {
      menu: {
        key: 'menu',
        title: 'Add your menu',
        description: 'Add meals, extras and prices. Items stay hidden from customers until we approve your shop.',
        icon: 'menu',
        status: s.menuItemCount > 0 ? 'done' : 'todo',
        actionLabel: 'Add items',
        actionTo: '/menu',
        optional: false,
        nextText: area ? `Next: add menu items. ${area} has its own menu.` : 'Next: add menu items.',
      },
      hours: {
        key: 'hours',
        title: 'Set opening hours',
        description: 'When customers can order from this shop.',
        icon: 'clock',
        status: s.openingHours ? 'done' : 'todo',
        actionLabel: 'Set hours',
        actionTo: '/settings/hours',
        optional: false,
        nextText: 'Next: set opening hours, so customers know when to order.',
      },
      staff: {
        key: 'staff',
        title: 'Add staff numbers',
        description: 'Up to 2 WhatsApp numbers get every new order, plus SMS.',
        icon: 'whatsapp',
        status: s.staffNumbers.length ? 'done' : 'todo',
        actionLabel: 'Add numbers',
        actionTo: '/settings/alerts',
        optional: false,
        nextText: 'Next: add staff numbers that get new orders.',
      },
      packaging: {
        key: 'packaging',
        title: 'Set a packaging fee',
        description: 'For the pack and bag, e.g. KSh 100. Added to each order.',
        icon: 'bag',
        status: s.packagingFee !== null ? 'done' : 'todo',
        actionLabel: 'Set fee',
        actionTo: '/settings/packaging',
        optional: false,
        nextText: 'Next: set a packaging fee.',
      },
      photos: {
        key: 'photos',
        title: 'Add logo and cover photo',
        description: 'Customers see these on your shop page. Shops with photos get more orders.',
        icon: 'image',
        status: s.photosAdded ? 'done' : 'todo',
        actionLabel: 'Add photos',
        actionTo: '/shops',
        // Before approval the missing image is uploaded right on the card (onboarding files API).
        action: isApproved.value ? undefined : 'photos',
        optional: false,
        nextText: 'Next: add a logo and cover photo.',
      },
      documents: {
        key: 'documents',
        title: 'Upload documents',
        description: 'Optional. Can speed up your review.',
        icon: 'file',
        status: a.documentsUploaded >= a.documentsTotal ? 'done' : a.documentsUploaded > 0 ? 'progress' : 'todo',
        actionLabel: 'Upload',
        actionTo: '/settings/documents',
        optional: true,
        nextText: '',
      },
      verify: {
        key: 'verify',
        title: 'Verify your email',
        description: 'Confirmed when you signed up.',
        icon: 'shield',
        status: a.contactsVerified ? 'done' : 'todo',
        actionLabel: 'Verify',
        actionTo: '/settings',
        optional: false,
        nextText: 'Next: verify your phone and email.',
      },
    }
  })

  /** The API's steps, in its order, plus the photo card while a logo or cover is missing (not counted). */
  const apiTasks = computed<SetupTask[] | null>(() => {
    const o = overview.value
    if (!o) return null
    const list: SetupTask[] = o.steps.flatMap((step) => {
      const card = cards.value[STEP_CARDS[step.key] ?? '']
      if (!card) return []
      const done = step.state === 'done'
      return [{
        ...card,
        optional: step.optional,
        status: done ? 'done' : step.progress ? 'progress' : 'todo',
        tag: done ? 'Done' : step.progress ? `${step.progress.done} of ${step.progress.total}` : 'To do',
      }]
    })
    if (!shop.value.setup.photosAdded) {
      const photos: SetupTask = { ...cards.value.photos!, optional: true, tag: 'To do' }
      const firstOptional = list.findIndex(t => t.optional)
      list.splice(firstOptional === -1 ? list.length : firstOptional, 0, photos)
    }
    return list
  })

  /** Sample shops: the tasks as this app works them out. */
  const localTasks = computed<SetupTask[]>(() => {
    const c = cards.value
    const list: TaskCard[] = [c.menu!, c.hours!, c.staff!, c.packaging!]
    // After approval every shop counts its photos; before it, only missing photos show up.
    if (isApproved.value || !shop.value.setup.photosAdded) list.push(c.photos!)
    if (!isApproved.value) list.push(c.documents!, c.verify!)
    const a = account.value
    return list.map(task => ({
      ...task,
      tag: task.status === 'progress'
        ? `${a.documentsUploaded} of ${a.documentsTotal}`
        : task.status === 'done' ? 'Done' : 'To do',
    }))
  })

  const tasks = computed(() => apiTasks.value ?? localTasks.value)
  const counted = computed(() => tasks.value.filter(t => !t.optional))
  const doneCount = computed(() => overview.value?.doneCount ?? counted.value.filter(t => t.status === 'done').length)
  const totalCount = computed(() => overview.value?.stepCount ?? counted.value.length)
  const firstOpen = computed(() => counted.value.find(t => t.status !== 'done'))
  /** Only the first open task gets the solid primary button. */
  const firstOpenKey = computed(() => tasks.value.find(t => t.status !== 'done')?.key)

  const isLive = computed(() => (overview.value ? overview.value.status === 'live' : shop.value.status === 'live'))
  const canGoLive = computed(() => {
    if (isLive.value) return false
    if (overview.value) return overview.value.goLive.allowed
    return isApproved.value && shop.value.setup.menuItemCount > 0 && Boolean(shop.value.setup.openingHours)
  })
  /** "Set your opening hours to go live." from the API's blockers. */
  const blockersText = computed(() => {
    const parts = (overview.value?.goLive.blockers ?? []).map(key => BLOCKERS[key] ?? 'finish set-up')
    if (!parts.length) return ''
    const text = parts.length === 1 ? parts[0]! : `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`
    return `${text.charAt(0).toUpperCase()}${text.slice(1)} to go live.`
  })

  /** Shops page card and Overview bar: progress from GET /vendor/shops when the shop has it. */
  const summary = computed(() => {
    const api = shop.value.progress
    if (!api) return { done: doneCount.value, total: totalCount.value, next: firstOpen.value?.nextText ?? '' }
    const next = api.nextStep ? cards.value[STEP_CARDS[api.nextStep] ?? '']?.nextText ?? '' : ''
    return { done: api.doneCount, total: api.stepCount, next }
  })

  const reviewSteps = computed<TrackerStep[]>(() => [
    { title: 'Submitted', detail: formatSubmittedAt(account.value.submittedAt), state: 'done' },
    {
      title: 'Review',
      detail: isApproved.value ? 'Done' : '1–2 working days',
      state: isApproved.value ? 'done' : 'current',
    },
    { title: 'Approved', detail: 'Shop goes live', state: isApproved.value ? 'done' : 'upcoming' },
  ])

  return { tasks, doneCount, totalCount, firstOpen, firstOpenKey, isLive, canGoLive, blockersText, summary, reviewSteps }
}
