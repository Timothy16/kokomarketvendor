export type VendorNavIcon = 'overview' | 'orders' | 'menu' | 'shops' | 'earnings' | 'complaints' | 'settings'

export interface VendorNavItem {
  label: string
  to: string
  icon: VendorNavIcon
  /** Orders and Earnings stay locked until the business is approved. */
  locked: boolean
  /** Count badge: red for new orders, grey for complaints. */
  badge?: { count: number, tone: 'danger' | 'neutral' }
}

const REVIEW_TAGS = {
  'needs-action': { label: 'Action needed', tone: 'danger' },
  'in-review': { label: 'Under review', tone: 'warning' },
  'approved': { label: 'Approved', tone: 'success' },
  'not-approved': { label: 'Not approved', tone: 'danger' },
  'suspended': { label: 'Suspended', tone: 'danger' },
} as const

/**
 * Vendor app navigation (sidebar, bottom nav) and top-bar status.
 * Before approval: Orders and Earnings are locked and there is no Complaints item.
 */
export function useVendorNav() {
  const { account, isApproved, shops, shopsInView, selectedShop } = useVendorAccount()
  const { needsReplyCount } = useComplaints()
  // Orders waiting for an answer in the selected shop (none with All shops until there's an API for it).
  const { count: newCount } = useNewOrders()
  const route = useRoute()

  const badge = (count: number, tone: 'danger' | 'neutral') => (count > 0 ? { count, tone } : undefined)

  const items = computed<VendorNavItem[]>(() => {
    const approved = isApproved.value
    const list: VendorNavItem[] = [
      { label: 'Overview', to: '/dashboard', icon: 'overview', locked: false },
      {
        label: 'Orders',
        to: '/orders',
        icon: 'orders',
        locked: !approved,
        badge: approved ? badge(newCount.value ?? 0, 'danger') : undefined,
      },
      { label: 'Menu', to: '/menu', icon: 'menu', locked: false },
      { label: 'Shops', to: '/shops', icon: 'shops', locked: false },
      { label: 'Earnings', to: '/earnings', icon: 'earnings', locked: !approved },
    ]
    if (approved) {
      list.push({
        label: 'Complaints',
        to: '/complaints',
        icon: 'complaints',
        locked: false,
        badge: badge(needsReplyCount.value, 'neutral'),
      })
    }
    list.push({ label: 'Settings', to: '/settings', icon: 'settings', locked: false })
    return list
  })

  const isActive = (to: string) => route.path === to || route.path.startsWith(`${to}/`)

  /** Before approval: the review tag ("Under review"). */
  const reviewTag = computed(() => REVIEW_TAGS[account.value.status])

  /** After approval: "Receiving orders · 2 shops open". A shop is open when it's live and not paused. */
  const paused = useShopsPaused()
  const ordersStatus = computed(() => {
    const live = shopsInView.value.filter(s => s.status === 'live')
    const open = live.filter(s => !paused.value[s.apiId ?? '']).length
    if (!live.length) return { receiving: false, label: 'No shops live yet', short: 'Not live' }
    if (!open) return { receiving: false, label: 'Orders paused', short: 'Paused' }
    if (selectedShop.value || live.length === 1) return { receiving: true, label: 'Receiving orders', short: 'Open' }
    return {
      receiving: true,
      label: `Receiving orders · ${open} ${open === 1 ? 'shop' : 'shops'} open`,
      short: `${open} open`,
    }
  })

  /** "2 WhatsApp · SMS · email" for the shop in view (the first shop for "All shops"). */
  const alertsLabel = computed(() => {
    const shop = selectedShop.value ?? shops.value[0]
    const count = shop?.setup.staffNumbers.length ?? 0
    return count ? `${count} WhatsApp · SMS · email` : 'Not set up yet'
  })

  return { items, isActive, reviewTag, ordersStatus, alertsLabel }
}

/**
 * Title shown in the vendor top bar, from the page's `definePageMeta({ vendorTitle })`.
 * Read from route meta (not set from page setup) so the server renders it before the page.
 */
export function useVendorTitle() {
  const route = useRoute()
  return computed(() => {
    const title = route.meta.vendorTitle
    return typeof title === 'function' ? title() : title ?? ''
  })
}
