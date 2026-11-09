export type VendorNavIcon = 'overview' | 'orders' | 'menu' | 'shops' | 'earnings' | 'settings'

export interface VendorNavItem {
  label: string
  to: string
  icon: VendorNavIcon
  /** Orders and Earnings stay locked until the shop is approved. */
  locked: boolean
}

const STATUS_TAGS = {
  'needs-action': { label: 'Action needed', tone: 'danger' },
  'in-review': { label: 'Under review', tone: 'warning' },
  'approved': { label: 'Approved', tone: 'success' },
  'not-approved': { label: 'Not approved', tone: 'danger' },
  'suspended': { label: 'Suspended', tone: 'danger' },
  'live': { label: 'Live', tone: 'success' },
} as const

/** Vendor app navigation (sidebar, bottom nav) and the page title shown in the top bar. */
export function useVendorNav() {
  const { account } = useVendorAccount()
  const route = useRoute()

  const approved = computed(() => account.value.status === 'approved' || account.value.status === 'live')

  const items = computed<VendorNavItem[]>(() => [
    { label: 'Overview', to: '/dashboard', icon: 'overview', locked: false },
    { label: 'Orders', to: '/orders', icon: 'orders', locked: !approved.value },
    { label: 'Menu', to: '/menu', icon: 'menu', locked: false },
    { label: 'Shops', to: '/shops', icon: 'shops', locked: false },
    { label: 'Earnings', to: '/earnings', icon: 'earnings', locked: !approved.value },
    { label: 'Settings', to: '/settings', icon: 'settings', locked: false },
  ])

  const isActive = (to: string) => route.path === to || route.path.startsWith(`${to}/`)

  const statusTag = computed(() => STATUS_TAGS[account.value.status])

  const alertsLabel = computed(() =>
    account.value.setup.staffNumbers.length
      ? account.value.setup.staffNumbers.join(', ')
      : 'Not set up yet',
  )

  return { items, isActive, statusTag, alertsLabel }
}

/** Title shown in the vendor top bar; each page sets its own. */
export function useVendorTitle(title?: MaybeRefOrGetter<string>) {
  const state = useState('vendor-title', () => '')
  if (title !== undefined) {
    watchEffect(() => {
      state.value = toValue(title)
    })
  }
  return state
}
