import type { PickupDeliveryBody, ShopPickupDelivery } from '#shared/types/vendor-api'
import type { VendorShop } from './useVendorAccount'

/** Pickup & delivery for one shop (GET …/pickup-delivery); "Save changes" sends all four settings (PUT). */
export function useShopDelivery(shopRef: MaybeRefOrGetter<VendorShop>) {
  const api = useApi()
  const shop = computed(() => toValue(shopRef))
  const path = () => `/vendor/shops/${shop.value.apiId}/pickup-delivery`
  const { data, status, refresh } = useAsyncData(
    () => `shop-delivery-${shop.value.apiId ?? 'none'}`,
    () => (shop.value.apiId ? api<ShopPickupDelivery>(path()) : Promise.resolve(null)),
    { server: false, lazy: true },
  )

  async function save(body: PickupDeliveryBody) {
    try {
      data.value = await api<ShopPickupDelivery>(path(), { method: 'PUT', body })
      return { ok: true as const, settings: data.value }
    }
    catch (error) {
      return { ok: false as const, message: apiErrorMessage(error) }
    }
  }

  return {
    settings: computed(() => data.value ?? null),
    loading: computed(() => !data.value && (status.value === 'pending' || status.value === 'idle')),
    failed: computed(() => !data.value && status.value === 'error'),
    refresh,
    save,
  }
}

/** "KSh 100 to start", "+ KSh 30 per km · at least KSh 150", or "KSh 150 per order". */
export function deliveryFeeText(fee: ShopPickupDelivery['deliveryFee']) {
  const ksh = (value: string | null) => formatKsh(Number(value) || 0)
  if (fee.type === 'per_km') {
    const extra = [fee.perKm ? `+ ${ksh(fee.perKm)} per km` : '', fee.minimumFee ? `at least ${ksh(fee.minimumFee)}` : ''].filter(Boolean)
    return { amount: ksh(fee.startingFee), unit: 'to start', note: extra.join(' · ') }
  }
  return { amount: ksh(fee.fee), unit: 'per order', note: '' }
}
