import type { VendorShop } from './useVendorAccount'

export type MenuItemKind = 'meal' | 'grocery'

export interface MenuCategory {
  id: string
  name: string
  /** Hidden categories are left off the shop page and out of any choice group that uses them. */
  shown: boolean
  /** Short note after the category name in the menu list, e.g. "customers then pick a soup and protein". */
  note: string
}

/** How many choices a customer must or may pick in a group. */
export type ChoiceRule = 'exactly-1' | 'exactly-2' | 'exactly-3' | 'up-to-1' | 'up-to-2' | 'up-to-3'

export const CHOICE_RULES: readonly { value: ChoiceRule, label: string }[] = [
  { value: 'exactly-1', label: 'Pick exactly 1' },
  { value: 'exactly-2', label: 'Pick exactly 2' },
  { value: 'exactly-3', label: 'Pick exactly 3' },
  { value: 'up-to-1', label: 'Optional — pick up to 1' },
  { value: 'up-to-2', label: 'Optional — pick up to 2' },
  { value: 'up-to-3', label: 'Optional — pick up to 3' },
]

export function ruleInfo(rule: ChoiceRule) {
  const required = rule.startsWith('exactly')
  const max = Number(rule.split('-').pop())
  return {
    required,
    /** minSelect / maxSelect for the API. */
    min: required ? max : 0,
    max,
    /** "Required · pick 1" / "Optional · up to 2" (item page). */
    tag: required ? `Required · pick ${max}` : `Optional · up to ${max}`,
    /** "Required" / "Up to 2" (customer preview). */
    short: required ? (max === 1 ? 'Required' : `Pick ${max}`) : `Up to ${max}`,
  }
}

export interface TypedChoice {
  id: string
  name: string
  /** Extra on top of the item's price, at your price (0 = no extra). */
  price: number
}

/** An item offered as a choice, from GET /menu (your price). */
export interface ChoiceOption {
  id: string
  name: string
  price: number
  available: boolean
  /** The item's first photo ('' for none) and kind, for its thumbnail. */
  photo?: string
  kind?: MenuItemKind
  /** The saved option's own id (saved groups only), sent back on update. */
  optionId?: string
}

export interface ChoiceGroup {
  id: string
  /** The question customers see, e.g. "Pick your soup". */
  question: string
  /** Choices from a menu category (each item's own price) or typed in. */
  source: 'category' | 'typed'
  categoryId: string
  /** Items of that category on offer. */
  itemIds: string[]
  /** The category's items as the API listed them (name, price), so the form and preview can show them. */
  options?: ChoiceOption[]
  typed: TypedChoice[]
  rule: ChoiceRule
  /** A saved group's minSelect/maxSelect, kept on update while its rule is unchanged. */
  limits?: { min: number, max: number }
}

export interface PackSize {
  id: string
  size: string
  price: number
  inStock: boolean
}

export interface MenuItem {
  id: string
  kind: MenuItemKind
  name: string
  /** Groceries only. */
  brand: string
  description: string
  categoryId: string
  /** Up to 3; the first is the cover. Empty shows a placeholder. */
  photos: string[]
  /** Uploaded photo ids (POST /menu/photos), in the same order as photos. */
  photoIds: string[]
  /** Meals: your price. Groceries use pack sizes. */
  price: number
  prepMinutes: number | null
  /** "Available to order" / the On switch. */
  on: boolean
  /** Meals only. */
  groups: ChoiceGroup[]
  /** Groceries only. */
  packs: PackSize[]
  /** Short role shown when there are no choices, e.g. "Side". */
  label: string
}

export interface ShopMenu {
  /** What the shop sells, from registration. Both → "What are you adding?" asks. */
  sells: MenuItemKind[]
  categories: MenuCategory[]
  items: MenuItem[]
}

export const MAX_PHOTOS = 3
export const MEAL_PREP_TIMES = [5, 10, 15, 20, 25, 30, 45, 60] as const

/** Your price plus Koko Market's 5% (pickup) or 10% (delivery), to the cent. */
export const pickupPrice = (price: number) => Math.round(price * (1 + KOKO_RATE.Pickup) * 100) / 100
export const deliveryPrice = (price: number) => Math.round(price * (1 + KOKO_RATE.Delivery) * 100) / 100

let seq = 0
/** New ids for things added on screen (only called from click handlers, so SSR never sees them). */
export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}${(++seq).toString(36)}`

/** The size a grocery item shows in the list: the largest one in stock (or the last one). */
export function featuredPack(item: MenuItem) {
  const inStock = item.packs.filter(p => p.inStock)
  return inStock[inStock.length - 1] ?? item.packs[item.packs.length - 1] ?? null
}

/** Can a customer order it right now? */
export const isAvailable = (item: MenuItem) => item.on && (item.kind === 'meal' || item.packs.some(p => p.inStock))

/** The price the list shows: a meal's price, or the featured pack's. */
export const listPrice = (item: MenuItem) => (item.kind === 'meal' ? item.price : featuredPack(item)?.price ?? 0)

/** "soup" from "Pick your soup", for "Asks: soup (required), protein". */
const choiceWord = (question: string) => question.trim().split(/\s+/).pop()?.toLowerCase() ?? ''

/** Second line in the menu list. */
export function itemSummary(item: MenuItem) {
  if (item.kind === 'grocery') return item.packs.length ? `Pack sizes: ${item.packs.map(p => p.size).join(', ')}` : 'No pack sizes'
  if (item.groups.length) {
    return `Asks: ${item.groups.map(g => `${choiceWord(g.question)}${ruleInfo(g.rule).required ? ' (required)' : ''}`).join(', ')}`
  }
  return item.label || 'No choices'
}

export function emptyItem(kind: MenuItemKind, categoryId = ''): MenuItem {
  return {
    id: '',
    kind,
    name: '',
    brand: '',
    description: '',
    categoryId,
    photos: [],
    photoIds: [],
    price: 0,
    prepMinutes: kind === 'meal' ? 15 : null,
    on: true,
    groups: [],
    packs: kind === 'grocery' ? [{ id: 'pack-1', size: '', price: 0, inStock: true }] : [],
    label: '',
  }
}

/** Deep copy for editing a draft without touching the saved item. */
export const cloneItem = (item: MenuItem): MenuItem => JSON.parse(JSON.stringify(item))

// ---------- The design's sample menu (Kitchenette Kilimani) ----------

function meal(id: string, name: string, categoryId: string, price: number, prepMinutes: number, extra: Partial<MenuItem> = {}): MenuItem {
  return { ...emptyItem('meal', categoryId), id, name, price, prepMinutes, ...extra }
}

function grocery(id: string, brand: string, name: string, description: string, packs: [string, number, boolean][]): MenuItem {
  return {
    ...emptyItem('grocery', 'c-foodstuff'),
    id,
    brand,
    name,
    description,
    packs: packs.map(([size, price, inStock], i) => ({ id: `${id}-p${i + 1}`, size, price, inStock })),
  }
}

const SOUPS = ['k-egusi', 'k-ogbono', 'k-efo', 'k-okra', 'k-ewedu']
const PROTEINS = ['k-assorted', 'k-goat', 'k-fish', 'k-beef']

function swallowGroups(itemId: string, withSide: boolean): ChoiceGroup[] {
  const groups: ChoiceGroup[] = [
    { id: `${itemId}-g1`, question: 'Pick your soup', source: 'category', categoryId: 'c-soups', itemIds: [...SOUPS], typed: [], rule: 'exactly-1' },
    { id: `${itemId}-g2`, question: 'Add protein', source: 'category', categoryId: 'c-protein', itemIds: [...PROTEINS], typed: [], rule: 'up-to-2' },
  ]
  if (withSide) {
    groups.push({ id: `${itemId}-g3`, question: 'Add a side', source: 'category', categoryId: 'c-extras', itemIds: ['k-lobsters', 'k-wings', 'k-snail'], typed: [], rule: 'up-to-3' })
  }
  return groups
}

function kilimaniMenu(): ShopMenu {
  return {
    sells: ['meal', 'grocery'],
    categories: [
      { id: 'c-rice', name: 'Rice dishes', shown: true, note: '' },
      { id: 'c-swallow', name: 'Swallow', shown: true, note: 'customers then pick a soup and protein' },
      { id: 'c-soups', name: 'Soups', shown: true, note: '' },
      { id: 'c-protein', name: 'Protein', shown: true, note: '' },
      { id: 'c-extras', name: 'Extras & sides', shown: true, note: '' },
      { id: 'c-drinks', name: 'Drinks', shown: true, note: '' },
      { id: 'c-foodstuff', name: 'Foodstuff', shown: true, note: '' },
      { id: 'c-weekend', name: 'Weekend specials', shown: false, note: '' },
    ],
    items: [
      meal('k-jollof', 'Jollof rice & chicken', 'c-rice', 1200, 20),
      meal('k-fried-rice', 'Fried rice & beef', 'c-rice', 1100, 20),
      meal('k-coconut-rice', 'Coconut rice & fish', 'c-rice', 1300, 25),
      meal('k-ofada', 'Ofada rice & ayamase', 'c-rice', 1400, 25),
      meal('k-white-rice', 'White rice & stew', 'c-rice', 900, 15),

      meal('k-pounded-yam', 'Pounded yam', 'c-swallow', 300, 10, {
        description: 'Smooth and stretchy. Pick a soup to go with it.',
        groups: swallowGroups('k-pounded-yam', true),
      }),
      meal('k-amala', 'Amala', 'c-swallow', 300, 10, { description: 'Soft yam-flour swallow.', groups: swallowGroups('k-amala', false) }),
      meal('k-eba', 'Eba', 'c-swallow', 250, 10, { groups: swallowGroups('k-eba', false) }),
      meal('k-semo', 'Semo', 'c-swallow', 250, 10, { groups: swallowGroups('k-semo', false) }),

      meal('k-egusi', 'Egusi', 'c-soups', 800, 15),
      meal('k-ogbono', 'Ogbono', 'c-soups', 800, 15),
      meal('k-efo', 'Efo riro', 'c-soups', 1000, 15),
      meal('k-okra', 'Okra', 'c-soups', 700, 15),
      meal('k-ewedu', 'Ewedu', 'c-soups', 500, 10),

      meal('k-assorted', 'Assorted meat', 'c-protein', 600, 10),
      meal('k-goat', 'Goat meat', 'c-protein', 800, 10),
      meal('k-fish', 'Fish', 'c-protein', 1000, 15),
      meal('k-beef', 'Beef', 'c-protein', 500, 10),

      meal('k-plantain', 'Fried plantain', 'c-extras', 200, 10, { on: false, label: 'Side' }),
      meal('k-wings', 'Chicken wings (4 pcs)', 'c-extras', 600, 15, { label: 'Side' }),
      meal('k-snail', 'Peppered snail', 'c-extras', 1000, 15, { label: 'Side' }),
      meal('k-lobsters', 'Lobsters', 'c-extras', 200, 15, { label: 'Side' }),
      meal('k-moi-moi', 'Moi moi', 'c-extras', 300, 10, { label: 'Side' }),
      meal('k-coleslaw', 'Coleslaw', 'c-extras', 200, 5, { label: 'Side' }),

      meal('k-chapman', 'Chapman', 'c-drinks', 400, 5),
      meal('k-zobo', 'Zobo', 'c-drinks', 250, 5),
      meal('k-water', 'Bottled water (500 ml)', 'c-drinks', 100, 5),
      meal('k-soda', 'Soda (300 ml)', 'c-drinks', 150, 5),

      grocery('k-garri', 'Ijebu Gold', 'Ijebu garri (white)', 'Fine, sour cassava flakes. Sealed bag.', [['1 kg', 450, true], ['2 kg', 850, true], ['5 kg', 1950, false]]),
      grocery('k-elubo', 'Ola Ola', 'Yam flour (elubo)', 'For amala. Sealed bag.', [['1 kg', 600, true], ['2 kg', 1100, true]]),
      grocery('k-palm-oil', 'Kings', 'Palm oil', 'Red palm oil in a sealed bottle.', [['1 L', 550, true], ['2 L', 1000, true]]),
      grocery('k-egusi-seeds', 'Mama\'s Pride', 'Egusi seeds (ground)', 'Ground melon seeds for soup.', [['500 g', 700, true], ['1 kg', 1300, true]]),
      grocery('k-crayfish', 'Iya Basira', 'Crayfish (ground)', 'Dried and ground.', [['200 g', 450, true]]),
      grocery('k-semovita', 'Golden Penny', 'Semovita', 'Wheat semolina for swallow.', [['1 kg', 300, true], ['2 kg', 580, true]]),

      meal('k-asun', 'Asun (spicy goat)', 'c-weekend', 1500, 20),
      meal('k-nkwobi', 'Nkwobi', 'c-weekend', 1800, 25),
    ],
  }
}

const emptyMenu = (): ShopMenu => ({ sells: ['meal', 'grocery'], categories: [], items: [] })

/**
 * One shop's menu: categories, items (meals and groceries), choice groups and the packaging fee.
 * Kept per shop id. TODO: connect API.
 */
export function useMenu(shopRef: MaybeRefOrGetter<VendorShop>) {
  const all = useState<Record<string, ShopMenu>>('shop-menus', () => ({}))
  const { shops } = useVendorAccount()
  const shop = computed(() => toValue(shopRef))

  function ensure() {
    const id = shop.value.id
    if (!all.value[id]) all.value[id] = id === 'kilimani' ? kilimaniMenu() : emptyMenu()
  }
  ensure()
  watch(() => shop.value.id, ensure)

  const menu = computed<ShopMenu>(() => all.value[shop.value.id] ?? emptyMenu())
  const categories = computed(() => menu.value.categories)
  const items = computed(() => menu.value.items)

  const category = (id: string) => categories.value.find(c => c.id === id)
  const findItem = (id: string) => items.value.find(i => i.id === id)
  const itemsIn = (categoryId: string) => items.value.filter(i => i.categoryId === categoryId)

  /** A group's choices with their current names, prices and whether customers can see them. */
  function groupChoices(group: ChoiceGroup) {
    if (group.source === 'category' && group.options) {
      return group.options.filter(o => group.itemIds.includes(o.id))
    }
    if (group.source === 'typed') {
      return group.typed.filter(t => t.name.trim()).map(t => ({ id: t.id, name: t.name, price: t.price, available: true }))
    }
    const shown = category(group.categoryId)?.shown ?? false
    return group.itemIds
      .map(id => findItem(id))
      .filter((i): i is MenuItem => Boolean(i))
      .map(i => ({ id: i.id, name: i.name, price: i.price, available: shown && isAvailable(i) }))
  }

  /** "Swallow · Pick your soup" chips on the Categories page. */
  function usedAsChoicesIn(categoryId: string) {
    const seen = new Set<string>()
    for (const item of items.value) {
      for (const g of item.groups) {
        if (g.source === 'category' && g.categoryId === categoryId) {
          seen.add(`${category(item.categoryId)?.name ?? item.name} · ${g.question}`)
        }
      }
    }
    return [...seen]
  }

  function syncCount() {
    const s = shops.value.find(x => x.id === shop.value.id)
    if (s) s.setup.menuItemCount = menu.value.items.length
  }

  // TODO: connect API for every change below.
  function saveItem(item: MenuItem) {
    const copy = cloneItem(item)
    const list = menu.value.items
    const index = list.findIndex(i => i.id === copy.id)
    if (index === -1) {
      copy.id = newId('item')
      list.push(copy)
      syncCount()
    }
    else {
      list[index] = copy
    }
    return copy
  }

  function deleteItem(id: string) {
    const list = menu.value.items
    const index = list.findIndex(i => i.id === id)
    if (index !== -1) list.splice(index, 1)
    // Take it out of any choice group too.
    for (const item of list) for (const g of item.groups) g.itemIds = g.itemIds.filter(x => x !== id)
    syncCount()
  }

  function setItemOn(id: string, on: boolean) {
    const item = findItem(id)
    if (item) item.on = on
  }

  function addCategory(name: string) {
    const c: MenuCategory = { id: newId('cat'), name: name.trim(), shown: true, note: '' }
    menu.value.categories.push(c)
    return c
  }

  function renameCategory(id: string, name: string) {
    const c = category(id)
    if (c) c.name = name.trim()
  }

  function setCategoryShown(id: string, shown: boolean) {
    const c = category(id)
    if (c) c.shown = shown
  }

  /** Packaging fee: a number, 0 when switched off. Stored on the shop (the setup checklist reads it). */
  const packagingFee = computed(() => shop.value.setup.packagingFee)
  function setPackagingFee(fee: number) {
    const s = shops.value.find(x => x.id === shop.value.id)
    if (s) s.setup.packagingFee = fee
  }

  return {
    menu,
    categories,
    items,
    category,
    findItem,
    itemsIn,
    groupChoices,
    usedAsChoicesIn,
    saveItem,
    deleteItem,
    setItemOn,
    addCategory,
    renameCategory,
    setCategoryShown,
    packagingFee,
    setPackagingFee,
  }
}
