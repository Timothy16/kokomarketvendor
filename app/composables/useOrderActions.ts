import type { OrderDetails } from '#shared/types/vendor-api'
import type { OrderRef } from './useOrderDialogs'

export type OrderActionName = 'accept' | 'decline' | 'change' | 'ready' | 'collect'

/** The decline reasons the API knows (code → what the vendor sees). */
export const DECLINE_REASONS = [
  { code: 'too_busy', label: 'Too busy right now' },
  { code: 'item_sold_out', label: 'An item is sold out' },
  { code: 'closing_soon', label: 'Closing soon' },
] as const

/**
 * Accept, decline, change and ready (POST …/orders/{id}/{action}). Each answers with the updated order:
 * an open panel shows it straight away, and the board and the new-order count reload.
 * On an error (answered elsewhere, time ran out…) they reload too, so the vendor sees the real state.
 */
export function useOrderActions() {
  const api = useApi()
  /** The last order an action answered with (the open panel picks it up). */
  const lastResult = useState<OrderDetails | null>('orders-last-result', () => null)
  /** Goes up after every action, so the board and the count reload. */
  const version = useState('orders-version', () => 0)

  async function run(order: OrderRef, action: OrderActionName, body?: Record<string, unknown>) {
    try {
      const data = await api<OrderDetails>(`/vendor/shops/${order.shopId}/orders/${order.id}/${action}`, { method: 'POST', body: body ?? {} })
      lastResult.value = data
      return { ok: true as const, data }
    }
    catch (e) {
      return { ok: false as const, error: apiErrorMessage(e) }
    }
    finally {
      version.value++
    }
  }

  return { run, lastResult, version }
}
