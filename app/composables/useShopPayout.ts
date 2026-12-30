import type { ShopPayoutDetails } from '#shared/types/vendor-api'
import type { PayoutFrequency } from './useRegistration'
import type { VendorShop } from './useVendorAccount'

/** How one shop is paid (GET …/payout) and how often (PUT …/payout/frequency). */
export function useShopPayout(shopRef: MaybeRefOrGetter<VendorShop>) {
  const api = useApi()
  const shop = computed(() => toValue(shopRef))
  const { updateShop } = useVendorAccount()
  const path = () => `/vendor/shops/${shop.value.apiId}/payout`
  const { data, status, refresh } = useAsyncData(
    () => `shop-payout-${shop.value.apiId ?? 'none'}`,
    () => (shop.value.apiId ? api<ShopPayoutDetails>(path()) : Promise.resolve(null)),
    { server: false, lazy: true },
  )

  async function setFrequency(frequency: PayoutFrequency) {
    const before = data.value
    if (!before) return { ok: false as const, message: 'Still loading. Try again in a moment.' }
    data.value = { ...before, frequency }
    try {
      data.value = await api<ShopPayoutDetails>(`${path()}/frequency`, { method: 'PUT', body: { frequency } })
      // The Shops page card shows the timing too.
      const current = shop.value.payout
      if (current) updateShop(shop.value.id, { payout: { ...current, frequency: data.value.frequency as PayoutFrequency } })
      return { ok: true as const, payout: data.value }
    }
    catch (error) {
      data.value = before
      return { ok: false as const, message: apiErrorMessage(error) }
    }
  }

  return {
    payout: computed(() => data.value ?? null),
    loading: computed(() => !data.value && (status.value === 'pending' || status.value === 'idle')),
    failed: computed(() => !data.value && status.value === 'error'),
    refresh,
    setFrequency,
  }
}
