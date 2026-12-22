import type { MenuSection } from '#shared/types/vendor-api'

/** The longest category name the API takes. */
export const CATEGORY_NAME_MAX = 40

/**
 * A shop's menu categories (the API calls them sections): list, add, and show/hide.
 * Loads again when the vendor switches shop.
 */
export function useMenuSections(shop: Ref<{ apiId?: string }>) {
  const api = useApi()
  const path = () => `/vendor/shops/${shop.value.apiId}/menu/sections`

  const { data, status, refresh } = useAsyncData(
    () => `menu-sections-${shop.value.apiId ?? 'none'}`,
    async () => {
      if (!shop.value.apiId) return []
      const { sections } = await api<{ sections: MenuSection[] }>(path())
      return [...sections].sort((a, b) => a.position - b.position)
    },
    // deep: the switch changes one category in place.
    { server: false, lazy: true, deep: true, default: () => [] as MenuSection[] },
  )

  const sections = computed(() => data.value)
  const loading = computed(() => status.value === 'pending' || status.value === 'idle')
  const failed = computed(() => status.value === 'error')

  /** Moves the switch straight away; puts it back if the API says no. */
  async function setVisible(section: MenuSection, visible: boolean) {
    section.visible = visible
    try {
      const updated = await api<MenuSection>(`${path()}/${section.id}`, { method: 'PATCH', body: { visible } })
      Object.assign(section, updated)
      return { ok: true as const }
    }
    catch (error) {
      section.visible = !visible
      return { ok: false as const, message: apiErrorMessage(error) }
    }
  }

  async function add(name: string) {
    try {
      const created = await api<MenuSection>(path(), { method: 'POST', body: { name } })
      data.value = [...data.value, created]
      return { ok: true as const }
    }
    catch (error) {
      return { ok: false as const, message: apiErrorMessage(error) }
    }
  }

  return { sections, loading, failed, refresh, setVisible, add }
}
