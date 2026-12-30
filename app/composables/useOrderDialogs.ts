import type { OrderDetails } from '#shared/types/vendor-api'

/** An order to open: the details endpoint needs its shop. `shopName` is shown with All shops only. */
export interface OrderRef {
  id: string
  shopId: string
  shopName: string
}

/**
 * Which order is open: the panel (details) or the "New order" pop-up. Both live in the vendor layout
 * (OrdersDialogs), so a new order can pop up on any page.
 */
export function useOrderDialogs() {
  /** Order panel. */
  const panel = useState<OrderRef | null>('order-panel', () => null)
  /** "New order" pop-up. */
  const incoming = useState<OrderRef | null>('order-incoming', () => null)
  /** "Decline order?" confirm. */
  const declining = useState<{ order: OrderRef, code: string } | null>('order-declining', () => null)
  /** "Change order" (needs the order's items). */
  const changing = useState<{ order: OrderRef, details: OrderDetails } | null>('order-changing', () => null)
  /** "Enter the pickup code" (Mark collected). */
  const collecting = useState<{ order: OrderRef, code: string } | null>('order-collecting', () => null)
  return { panel, incoming, declining, changing, collecting }
}

/** Live board and History filters (kept when switching between them). */
export function useOrderFilters() {
  const type = useState<'All' | 'Delivery' | 'Pickup'>('orders-type', () => 'All')
  const query = useState('orders-query', () => '')
  return { type, query }
}
