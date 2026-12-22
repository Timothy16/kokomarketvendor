import type { CreateChoiceGroup, CreateMenuItemBody, MenuItemChoiceGroup, MenuItemDetails, MenuListItem, MenuPhotoUpload, ShopContext, ShopMenuList, UpdateChoiceGroup, UpdateMenuItemBody } from '#shared/types/vendor-api'
import type { ChoiceGroup, ChoiceRule, MenuItem } from './useMenu'

/** The largest menu photo the API takes. */
export const MENU_PHOTO_MAX_BYTES = 5 * 1024 * 1024

/** GET /vendor/shops/{shopId}: which kinds of item the shop may add. */
export function useShopContext(shop: Ref<{ apiId?: string }>) {
  const api = useApi()
  const { data, status, refresh } = useAsyncData(
    () => `shop-context-${shop.value.apiId ?? 'none'}`,
    () => (shop.value.apiId ? api<ShopContext>(`/vendor/shops/${shop.value.apiId}`) : Promise.resolve(null)),
    { server: false, lazy: true },
  )
  return {
    context: computed(() => data.value ?? null),
    loading: computed(() => !data.value && (status.value === 'pending' || status.value === 'idle')),
    failed: computed(() => status.value === 'error'),
    refresh,
  }
}

/** Koko Market's pickup and delivery percentages for the shop (5% and 10% until the shop has loaded). */
export function useCommission(shop: Ref<{ apiId?: string }>) {
  const { context } = useShopContext(shop)
  const rates = computed(() => context.value?.commission ?? { pickupPercent: 5, deliveryPercent: 10 })
  /** Your price plus the percentage, to the cent. */
  const pickup = (price: number) => Math.round(price * (100 + rates.value.pickupPercent)) / 100
  const delivery = (price: number) => Math.round(price * (100 + rates.value.deliveryPercent)) / 100
  return { rates, pickup, delivery }
}

/** Adding a menu item: photo uploads, a category's items (for choice groups) and the save. */
export function useMenuItems(shop: Ref<{ apiId?: string }>) {
  const api = useApi()
  const base = () => `/vendor/shops/${shop.value.apiId}/menu`

  /** Uploads as soon as the vendor picks a photo; the id goes in photoIds on save. */
  async function uploadPhoto(file: File) {
    if (!['image/jpeg', 'image/png'].includes(file.type)) return { ok: false as const, message: 'Use a JPG or PNG photo.' }
    if (file.size > MENU_PHOTO_MAX_BYTES) return { ok: false as const, message: 'This photo is over 5 MB. Please use a smaller one.' }
    const form = new FormData()
    form.append('file', file)
    try {
      const photo = await api<MenuPhotoUpload>(`${base()}/photos`, { method: 'POST', body: form })
      return { ok: true as const, id: photo.id }
    }
    catch (error) {
      const status = apiStatus(error)
      const message = status === 413
        ? 'This photo is over 5 MB. Please use a smaller one.'
        : status === 400 || status === 415 || status === 422
          ? (apiProblem(error).detail || 'Use a JPG or PNG photo.')
          : apiErrorMessage(error)
      return { ok: false as const, message }
    }
  }

  /** The items in one category, as choices (your price; a grocery shows its featured pack). */
  async function choicesIn(sectionId: string): Promise<NonNullable<ChoiceGroup['options']>> {
    const menu = await api<ShopMenuList>(base(), { query: { sectionId, status: 'all' } })
    const items: MenuListItem[] = menu.sections.find(s => s.id === sectionId)?.items ?? []
    return [...items]
      .sort((a, b) => a.position - b.position)
      .map(i => ({
        id: i.id,
        name: itemLabel(i),
        price: Number(shownPrice(i).vendor) || 0,
        available: canOrder(i),
        photo: i.photos[0]?.url ?? '',
        kind: i.kind === 'MEAL' ? 'meal' as const : 'grocery' as const,
      }))
  }

  async function create(item: MenuItem) {
    try {
      await api(`${base()}/items`, { method: 'POST', body: toCreateBody(item) })
      return { ok: true as const }
    }
    catch (error) {
      return { ok: false as const, message: apiErrorMessage(error) }
    }
  }

  /** Save changes: PUT …/items/{itemId} with the whole form. */
  async function update(item: MenuItem, saved: MenuItem) {
    try {
      await api(`${base()}/items/${item.id}`, { method: 'PUT', body: toUpdateBody(item, saved) })
      return { ok: true as const }
    }
    catch (error) {
      return { ok: false as const, message: apiErrorMessage(error) }
    }
  }

  /** On/off ("sold out"): PATCH …/items/{itemId}/availability. Answers with the updated item. */
  async function setAvailable(itemId: string, available: boolean) {
    try {
      const item = await api<MenuItemDetails>(`${base()}/items/${itemId}/availability`, { method: 'PATCH', body: { available } })
      return { ok: true as const, item }
    }
    catch (error) {
      return { ok: false as const, message: apiErrorMessage(error) }
    }
  }

  /** A grocery pack size in or out of stock: PATCH …/items/{itemId}/variants/{variantId}/stock. */
  async function setVariantStock(itemId: string, variantId: string, inStock: boolean) {
    try {
      const item = await api<MenuItemDetails>(`${base()}/items/${itemId}/variants/${variantId}/stock`, { method: 'PATCH', body: { inStock } })
      return { ok: true as const, item }
    }
    catch (error) {
      return { ok: false as const, message: apiErrorMessage(error) }
    }
  }

  async function remove(itemId: string) {
    try {
      await api(`${base()}/items/${itemId}`, { method: 'DELETE' })
      return { ok: true as const }
    }
    catch (error) {
      return { ok: false as const, message: apiErrorMessage(error) }
    }
  }

  return { uploadPhoto, choicesIn, create, update, setAvailable, setVariantStock, remove }
}

/** GET …/menu/items/{itemId}, as the form's draft. */
export function useMenuItem(shop: Ref<{ apiId?: string }>, itemId: Ref<string>) {
  const api = useApi()
  const { data, status, error, refresh } = useAsyncData(
    () => `menu-item-${shop.value.apiId ?? 'none'}-${itemId.value}`,
    async () => {
      if (!shop.value.apiId) return null
      return fromApiItem(await api<MenuItemDetails>(`/vendor/shops/${shop.value.apiId}/menu/items/${itemId.value}`))
    },
    { server: false, lazy: true },
  )
  return {
    item: computed(() => data.value ?? null),
    loading: computed(() => !data.value && (status.value === 'pending' || status.value === 'idle')),
    notFound: computed(() => apiStatus(error.value) === 404),
    failed: computed(() => status.value === 'error' && apiStatus(error.value) !== 404),
    refresh,
  }
}

/** minSelect/maxSelect back to one of the 6 rules (anything else shows as "up to max"). */
function toRule(min: number, max: number): ChoiceRule {
  const n = Math.min(3, Math.max(1, max))
  return (min > 0 && min === max ? `exactly-${n}` : `up-to-${n}`) as ChoiceRule
}

function fromApiGroup(g: MenuItemChoiceGroup): ChoiceGroup {
  const price = (p: { vendor: string }) => Number(p.vendor) || 0
  const base = { id: g.id, question: g.question, rule: toRule(g.minSelect, g.maxSelect), limits: { min: g.minSelect, max: g.maxSelect } }
  if (g.source === 'ITEM') {
    const options = g.options.filter(o => o.itemId).map(o => ({ id: o.itemId!, optionId: o.id, name: o.name, price: price(o.price), available: o.available }))
    return { ...base, source: 'category', categoryId: g.sectionId ?? '', itemIds: options.map(o => o.id), options, typed: [] }
  }
  return { ...base, source: 'typed', categoryId: '', itemIds: [], typed: g.options.map(o => ({ id: o.id, name: o.name, price: price(o.price) })) }
}

/** The API's item as the form's draft. */
export function fromApiItem(item: MenuItemDetails): MenuItem {
  const isMeal = item.kind === 'MEAL'
  return {
    id: item.id,
    kind: isMeal ? 'meal' : 'grocery',
    name: item.name,
    brand: item.brand ?? '',
    description: item.description ?? '',
    categoryId: item.sectionId,
    photos: item.photos.map(p => p.url),
    photoIds: item.photos.map(p => p.id),
    price: isMeal ? Number(item.price.vendor) || 0 : 0,
    prepMinutes: item.prepMinutes,
    on: item.available,
    groups: isMeal ? item.choiceGroups.map(fromApiGroup) : [],
    packs: isMeal ? [] : item.variants.map(v => ({ id: v.id, size: v.label ?? '', price: Number(v.price.vendor) || 0, inStock: v.inStock })),
    label: '',
  }
}

/** "Ijebu garri (white) · 1 kg" for groceries, the name for meals. */
function itemLabel(item: MenuListItem) {
  const pack = item.kind === 'GROCERY' ? featuredVariant(item) : null
  return pack ? `${item.name} · ${pack.label}` : item.name
}

/** The form's draft as the API's payload. */
export function toCreateBody(item: MenuItem): CreateMenuItemBody {
  const description = item.description.trim()
  const common = {
    sectionId: item.categoryId,
    name: item.name.trim(),
    ...(description ? { description } : {}),
    available: item.on,
    ...(item.photoIds.length ? { photoIds: item.photoIds } : {}),
  }
  if (item.kind === 'grocery') {
    const brand = item.brand.trim()
    return {
      ...common,
      kind: 'GROCERY',
      ...(brand ? { brand } : {}),
      variants: item.packs.map(p => ({ label: p.size.trim(), price: String(p.price), inStock: p.inStock })),
    }
  }
  const choiceGroups = item.groups.map((g): CreateChoiceGroup => {
    const { min, max } = ruleInfo(g.rule)
    const shared = { question: g.question, minSelect: min, maxSelect: max }
    return g.source === 'category'
      ? { ...shared, source: 'ITEM', sectionId: g.categoryId, options: g.itemIds.map(itemId => ({ itemId })) }
      : { ...shared, source: 'CUSTOM', options: g.typed.map(t => ({ name: t.name, price: String(t.price) })) }
  })
  return {
    ...common,
    kind: 'MEAL',
    price: String(item.price),
    prepMinutes: item.prepMinutes ?? 15,
    ...(choiceGroups.length ? { choiceGroups } : {}),
  }
}

/**
 * The edited draft as the PUT payload. `saved` is the item as loaded: pack sizes, groups and options
 * that came from it keep their id, so the API updates them instead of adding new ones.
 */
export function toUpdateBody(item: MenuItem, saved: MenuItem): UpdateMenuItemBody {
  const common = {
    sectionId: item.categoryId,
    name: item.name.trim(),
    description: item.description.trim(),
    available: item.on,
    photoIds: item.photoIds,
  }
  if (item.kind === 'grocery') {
    const savedPacks = new Set(saved.packs.map(p => p.id))
    return {
      ...common,
      brand: item.brand.trim(),
      variants: item.packs.map(p => ({
        ...(savedPacks.has(p.id) ? { id: p.id } : {}),
        label: p.size.trim(),
        price: String(p.price),
        inStock: p.inStock,
      })),
    }
  }
  const choiceGroups = item.groups.map((g): UpdateChoiceGroup => {
    const before = saved.groups.find(x => x.id === g.id)
    // An unusual min/max (e.g. 1–2) stays as saved unless the vendor picked another rule.
    const { min, max } = before?.limits && before.rule === g.rule ? before.limits : ruleInfo(g.rule)
    const shared = { ...(before ? { id: g.id } : {}), question: g.question, minSelect: min, maxSelect: max }
    if (g.source === 'category') {
      const optionIds = new Map((before?.options ?? []).map(o => [o.id, o.optionId]))
      return {
        ...shared,
        source: 'ITEM',
        sectionId: g.categoryId,
        options: g.itemIds.map((itemId) => {
          const id = optionIds.get(itemId)
          return id ? { id, itemId } : { itemId }
        }),
      }
    }
    const typedIds = new Set(before?.typed.map(t => t.id) ?? [])
    return {
      ...shared,
      source: 'CUSTOM',
      options: g.typed.map(t => ({ ...(typedIds.has(t.id) ? { id: t.id } : {}), name: t.name, price: String(t.price) })),
    }
  })
  return { ...common, price: String(item.price), prepMinutes: item.prepMinutes ?? 15, choiceGroups }
}
