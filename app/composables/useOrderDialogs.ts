/**
 * Which order pop-up or panel is open. The dialogs live in the vendor layout (OrdersDialogs),
 * so a new order can pop up on any page and the board, History and the dialogs share one state.
 */
export function useOrderDialogs() {
  /** Order panel (details). */
  const panelId = useState<string | null>('order-panel', () => null)
  /** "New order" pop-up. */
  const incomingId = useState<string | null>('order-incoming', () => null)
  const declineId = useState<string | null>('order-decline', () => null)
  const changeId = useState<string | null>('order-change', () => null)
  const swap = useState<{ orderId: string, lineId: string } | null>('order-swap', () => null)
  const deliveredId = useState<string | null>('order-delivered', () => null)

  /** Open an order: new orders open the accept pop-up, the rest the panel. */
  function openOrder(id: string, status: string) {
    if (status === 'new') incomingId.value = id
    else panelId.value = id
  }

  return { panelId, incomingId, declineId, changeId, swap, deliveredId, openOrder }
}

/** Live board and History filters (kept when switching between them). */
export function useOrderFilters() {
  const type = useState<'All' | 'Delivery' | 'Pickup'>('orders-type', () => 'All')
  const query = useState('orders-query', () => '')

  function matches(o: { id: string, customer: string, area: string, fulfilment: string }) {
    if (type.value !== 'All' && o.fulfilment !== type.value) return false
    const q = query.value.trim().toLowerCase()
    return !q || `${o.id} ${o.customer} ${o.area}`.toLowerCase().includes(q)
  }
  return { type, query, matches }
}
