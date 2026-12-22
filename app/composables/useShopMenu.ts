import type { MenuListItem, MenuStatusFilter, PackagingFee, ShopMenuList } from '#shared/types/vendor-api'

/**
 * A shop's menu list from GET /vendor/shops/{shopId}/menu. The filters run on the API;
 * while a new answer loads, the last one stays on screen.
 */
export function useShopMenu(shop: Ref<{ apiId?: string }>, filters: Ref<{ sectionId: string, status: MenuStatusFilter, q: string }>) {
  const api = useApi()

  const { data, status, refresh } = useAsyncData(
    () => `shop-menu-${shop.value.apiId ?? 'none'}`,
    () => {
      if (!shop.value.apiId) return Promise.resolve(null)
      const { sectionId, status, q } = filters.value
      return api<ShopMenuList>(`/vendor/shops/${shop.value.apiId}/menu`, {
        query: { status, ...(sectionId ? { sectionId } : {}), ...(q ? { q } : {}) },
      })
    },
    // deep: the On switch changes one item in place.
    { server: false, lazy: true, deep: true, watch: [filters] },
  )

  return {
    menu: computed(() => data.value ?? null),
    /** Nothing to show yet. */
    loading: computed(() => !data.value && (status.value === 'pending' || status.value === 'idle')),
    /** A new answer is on its way; the old list stays. */
    updating: computed(() => Boolean(data.value) && status.value === 'pending'),
    failed: computed(() => status.value === 'error'),
    refresh,
  }
}

/** Can a customer order it right now? */
export const canOrder = (item: MenuListItem) => item.available && !item.soldOut

/** The pack a grocery item shows in the list: the largest one in stock (or the last one). */
export function featuredVariant(item: MenuListItem) {
  const inStock = item.variants.filter(v => v.inStock)
  return inStock[inStock.length - 1] ?? item.variants[item.variants.length - 1] ?? null
}

/** The prices the list shows: a meal's own, or its featured pack's. */
export const shownPrice = (item: MenuListItem) => (item.kind === 'GROCERY' ? featuredVariant(item)?.price : null) ?? item.price

/** Second line in the menu list. */
export function menuItemSummary(item: MenuListItem) {
  if (item.kind === 'GROCERY') return item.variants.length ? `Pack sizes: ${item.variants.map(v => v.label).join(', ')}` : 'No pack sizes'
  const n = item.choiceGroupCount
  return n ? `${n} choice ${n === 1 ? 'group' : 'groups'}` : 'No choices'
}

/** A decimal string from the API as "KSh 472.50". */
export const formatAmount = (amount: string) => formatPrice(Math.round((Number(amount) || 0) * 100) / 100)

/** The shop's packaging fee: GET to read, PUT to save. Shared by the Menu card and its modal. */
export function usePackagingFee(shop: Ref<{ apiId?: string }>) {
  const api = useApi()
  const path = () => `/vendor/shops/${shop.value.apiId}/packaging-fee`

  const { data, status, refresh } = useAsyncData(
    () => `packaging-fee-${shop.value.apiId ?? 'none'}`,
    () => (shop.value.apiId ? api<PackagingFee>(path()) : Promise.resolve(null)),
    { server: false, lazy: true },
  )

  async function save(enabled: boolean, amount: string) {
    try {
      data.value = await api<PackagingFee>(path(), { method: 'PUT', body: { enabled, amount } })
      return { ok: true as const }
    }
    catch (error) {
      return { ok: false as const, message: apiErrorMessage(error) }
    }
  }

  return {
    fee: computed(() => data.value ?? null),
    loading: computed(() => !data.value && (status.value === 'pending' || status.value === 'idle')),
    failed: computed(() => status.value === 'error'),
    refresh,
    save,
  }
}
