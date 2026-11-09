import type { TrackerStep } from './useVendorAccount'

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
  /** Optional tasks show on the board but don't count towards "x of y done". */
  optional: boolean
}

// Fixed to Nairobi time so the server and browser render the same text.
const TIME_ZONE = 'Africa/Nairobi'
const dayKey = (date: Date) => date.toLocaleDateString('en-CA', { timeZone: TIME_ZONE })

/** "Today, 10:42 AM" or "4 Nov, 10:42 AM". */
export function formatSubmittedAt(iso: string) {
  const submitted = new Date(iso)
  if (Number.isNaN(submitted.getTime())) return 'Just now'
  const time = submitted.toLocaleTimeString('en-US', { timeZone: TIME_ZONE, hour: 'numeric', minute: '2-digit' })
  const day = dayKey(submitted) === dayKey(new Date())
    ? 'Today'
    : submitted.toLocaleDateString('en-GB', { timeZone: TIME_ZONE, day: 'numeric', month: 'short' })
  return `${day}, ${time}`
}

/** Dashboard "Get {shop} ready" tasks, review tracker and go-live rules. */
export function useShopSetup() {
  const { account } = useVendorAccount()
  const setup = computed(() => account.value.setup)

  const tasks = computed<SetupTask[]>(() => {
    const s = setup.value
    const list: SetupTask[] = [
      {
        key: 'menu',
        title: 'Add your menu',
        description: 'Add meals, extras and prices. Items stay hidden from customers until we approve your shop.',
        icon: 'menu',
        status: s.menuItemCount > 0 ? 'done' : 'todo',
        tag: '',
        actionLabel: 'Add items',
        actionTo: '/menu',
        optional: false,
      },
      {
        key: 'hours',
        title: 'Set opening hours',
        description: s.openingHours || 'When customers can order from this shop.',
        icon: 'clock',
        status: s.openingHours ? 'done' : 'todo',
        tag: '',
        actionLabel: 'Set hours',
        actionTo: '/settings/hours',
        optional: false,
      },
      {
        key: 'staff',
        title: 'Add staff numbers',
        description: 'Up to 2 WhatsApp numbers get every new order, plus SMS.',
        icon: 'whatsapp',
        status: s.staffNumbers.length ? 'done' : 'todo',
        tag: '',
        actionLabel: 'Add numbers',
        actionTo: '/settings/alerts',
        optional: false,
      },
      {
        key: 'packaging',
        title: 'Set a packaging fee',
        description: 'For the pack and bag, e.g. KSh 100. Added to each order.',
        icon: 'bag',
        status: s.packagingFee !== null ? 'done' : 'todo',
        tag: '',
        actionLabel: 'Set fee',
        actionTo: '/settings/packaging',
        optional: false,
      },
    ]

    if (!s.photosAdded) {
      list.push({
        key: 'photos',
        title: 'Add logo and cover photo',
        description: 'Customers see these on your shop page. Shops with photos get more orders.',
        icon: 'image',
        status: 'todo',
        tag: '',
        actionLabel: 'Add photos',
        actionTo: '/shops',
        optional: false,
      })
    }

    list.push(
      {
        key: 'documents',
        title: 'Upload documents',
        description: 'Optional. Can speed up your review.',
        icon: 'file',
        status: s.documentsUploaded >= s.documentsTotal ? 'done' : s.documentsUploaded > 0 ? 'progress' : 'todo',
        tag: s.documentsUploaded > 0 && s.documentsUploaded < s.documentsTotal
          ? `${s.documentsUploaded} of ${s.documentsTotal}`
          : '',
        actionLabel: 'Upload',
        actionTo: '/settings/documents',
        optional: true,
      },
      {
        key: 'verify',
        title: 'Verify phone and email',
        description: 'Both confirmed when you signed up.',
        icon: 'shield',
        status: s.contactsVerified ? 'done' : 'todo',
        tag: '',
        actionLabel: 'Verify',
        actionTo: '/settings',
        optional: false,
      },
    )

    return list.map(task => ({
      ...task,
      tag: task.tag || (task.status === 'done' ? 'Done' : 'To do'),
    }))
  })

  const counted = computed(() => tasks.value.filter(t => !t.optional))
  const doneCount = computed(() => counted.value.filter(t => t.status === 'done').length)
  const totalCount = computed(() => counted.value.length)
  /** Only the first open task gets the solid primary button. */
  const firstOpenKey = computed(() => tasks.value.find(t => t.status !== 'done')?.key)

  const isApproved = computed(() => account.value.status === 'approved' || account.value.status === 'live')
  const meetsGoLive = computed(() => setup.value.menuItemCount > 0 && Boolean(setup.value.openingHours))
  const canGoLive = computed(() => account.value.status === 'approved' && meetsGoLive.value)

  const reviewSteps = computed<TrackerStep[]>(() => [
    { title: 'Submitted', detail: formatSubmittedAt(account.value.submittedAt), state: 'done' },
    {
      title: 'Review',
      detail: isApproved.value ? 'Done' : '1–2 working days',
      state: isApproved.value ? 'done' : 'current',
    },
    {
      title: 'Approved',
      detail: 'Shop goes live',
      state: isApproved.value ? 'done' : 'upcoming',
    },
  ])

  return { tasks, doneCount, totalCount, firstOpenKey, isApproved, meetsGoLive, canGoLive, reviewSteps }
}
