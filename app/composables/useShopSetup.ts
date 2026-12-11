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
 * Set-up tasks, progress and go-live rules for one shop.
 * Before approval the board also shows the business tasks (documents, verified contacts).
 */
export function useShopSetup(shopRef: MaybeRefOrGetter<VendorShop>) {
  const { account, isApproved } = useVendorAccount()
  const shop = computed(() => toValue(shopRef))

  const tasks = computed<SetupTask[]>(() => {
    const s = shop.value.setup
    const area = shop.value.area
    const list: Omit<SetupTask, 'tag'>[] = [
      {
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
      {
        key: 'hours',
        title: 'Set opening hours',
        description: s.openingHours || 'When customers can order from this shop.',
        icon: 'clock',
        status: s.openingHours ? 'done' : 'todo',
        actionLabel: 'Set hours',
        actionTo: '/settings/hours',
        optional: false,
        nextText: 'Next: set opening hours, so customers know when to order.',
      },
      {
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
      {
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
    ]

    // After approval every shop counts its photos; before it, only missing photos show up.
    if (isApproved.value || !s.photosAdded) {
      list.push({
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
      })
    }

    if (!isApproved.value) {
      const a = account.value
      list.push(
        {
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
        {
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
      )
    }

    const a = account.value
    return list.map(task => ({
      ...task,
      tag: task.status === 'progress'
        ? `${a.documentsUploaded} of ${a.documentsTotal}`
        : task.status === 'done' ? 'Done' : 'To do',
    }))
  })

  const counted = computed(() => tasks.value.filter(t => !t.optional))
  const doneCount = computed(() => counted.value.filter(t => t.status === 'done').length)
  const totalCount = computed(() => counted.value.length)
  const firstOpen = computed(() => counted.value.find(t => t.status !== 'done'))
  /** Only the first open task gets the solid primary button. */
  const firstOpenKey = computed(() => tasks.value.find(t => t.status !== 'done')?.key)

  const meetsGoLive = computed(() => shop.value.setup.menuItemCount > 0 && Boolean(shop.value.setup.openingHours))
  const canGoLive = computed(() => isApproved.value && shop.value.status !== 'live' && meetsGoLive.value)

  const reviewSteps = computed<TrackerStep[]>(() => [
    { title: 'Submitted', detail: formatSubmittedAt(account.value.submittedAt), state: 'done' },
    {
      title: 'Review',
      detail: isApproved.value ? 'Done' : '1–2 working days',
      state: isApproved.value ? 'done' : 'current',
    },
    { title: 'Approved', detail: 'Shop goes live', state: isApproved.value ? 'done' : 'upcoming' },
  ])

  return { tasks, doneCount, totalCount, firstOpen, firstOpenKey, meetsGoLive, canGoLive, reviewSteps }
}
