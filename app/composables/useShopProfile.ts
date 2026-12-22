import type { OnboardingFile, ShopImageType, ShopProfile, ShopProfileBody } from '#shared/types/vendor-api'
import type { VendorShop } from './useVendorAccount'

/** The largest logo or cover photo the API takes. */
export const SHOP_IMAGE_MAX_BYTES = 10 * 1024 * 1024

/**
 * Shop profile for one shop (GET/PUT …/profile), and its logo and cover: shown from GET …/files
 * (the newest of each type), replaced with POST …/files (type + file).
 */
export function useShopProfile(shopRef: MaybeRefOrGetter<VendorShop>) {
  const api = useApi()
  const shop = computed(() => toValue(shopRef))
  const base = () => `/vendor/shops/${shop.value.apiId}`
  const { updateShop } = useVendorAccount()
  const { data, status, refresh } = useAsyncData(
    () => `shop-profile-${shop.value.apiId ?? 'none'}`,
    () => (shop.value.apiId ? api<ShopProfile>(`${base()}/profile`) : Promise.resolve(null)),
    { server: false, lazy: true },
  )

  const files = useAsyncData(
    () => `shop-files-${shop.value.apiId ?? 'none'}`,
    () => (shop.value.apiId ? api<{ files: OnboardingFile[] }>(`${base()}/files`) : Promise.resolve(null)),
    { server: false, lazy: true },
  )
  /** The newest file of a type; until the list loads (or without one), the shop list's picture. */
  function latest(type: ShopImageType, fallback: string) {
    const list = (files.data.value?.files ?? []).filter(f => f.type === type && f.url)
    list.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))
    return list[0]?.url ?? fallback
  }
  const logoUrl = computed(() => latest('shop_logo', shop.value.logoUrl))
  const coverUrl = computed(() => latest('shop_cover', shop.value.coverUrl))

  async function save(body: ShopProfileBody) {
    try {
      data.value = await api<ShopProfile>(`${base()}/profile`, { method: 'PUT', body })
      // The switcher and the Shops page show the name and landmark straight away.
      updateShop(shop.value.id, { name: data.value.name, landmark: data.value.landmark })
      return { ok: true as const, profile: data.value }
    }
    catch (error) {
      return { ok: false as const, message: apiErrorMessage(error) }
    }
  }

  async function uploadImage(type: ShopImageType, file: File) {
    if (!['image/jpeg', 'image/png'].includes(file.type)) return { ok: false as const, message: 'Use a JPG or PNG image.' }
    if (file.size > SHOP_IMAGE_MAX_BYTES) return { ok: false as const, message: 'This image is over 10 MB. Please use a smaller one.' }
    const form = new FormData()
    form.append('type', type)
    form.append('file', file)
    try {
      await api(`${base()}/files`, { method: 'POST', body: form })
    }
    catch (error) {
      const message = apiStatus(error) === 413 ? 'This image is over 10 MB. Please use a smaller one.' : apiErrorMessage(error)
      return { ok: false as const, message }
    }
    // This page reads the files list; the switcher and Shops page read the shop list.
    await Promise.all([files.refresh(), useVendorSession().refresh(true)])
    return { ok: true as const }
  }

  return {
    profile: computed(() => data.value ?? null),
    loading: computed(() => !data.value && (status.value === 'pending' || status.value === 'idle')),
    failed: computed(() => !data.value && status.value === 'error'),
    refresh,
    logoUrl,
    coverUrl,
    save,
    uploadImage,
  }
}
