export type MenuItemKind = 'meal' | 'grocery'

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

/** A choice group's choices as the form and preview show them (from the API's options, or typed in). */
export function groupChoices(group: ChoiceGroup): ChoiceOption[] {
  if (group.source === 'typed') {
    return group.typed.filter(t => t.name.trim()).map(t => ({ id: t.id, name: t.name, price: t.price, available: true }))
  }
  return (group.options ?? []).filter(o => group.itemIds.includes(o.id))
}
