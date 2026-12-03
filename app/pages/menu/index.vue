<script setup lang="ts">
import type { MenuItem } from '~/composables/useMenu'

definePageMeta({
  layout: 'vendor',
  vendorTitle: () => `Menu · ${useSettingsShop().value.name}`,
  topbarNote: 'Each shop has its own menu',
})
useSeoMeta({ title: 'Menu · Koko Market for Business' })

const shop = useSettingsShop()
const { menu, categories, items, setItemOn, packagingFee } = useMenu(shop)
const { show } = useVendorToast()

// ---------- Filters ----------
type Status = 'all' | 'on' | 'sold-out'
const STATUSES: { value: Status, label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'on', label: 'On' },
  { value: 'sold-out', label: 'Sold out' },
]
const selected = ref<string>('all')
const status = ref<Status>('all')
const query = ref('')
watch(() => shop.value.id, () => {
  selected.value = 'all'
  status.value = 'all'
  query.value = ''
})

const countIn = (categoryId: string) => items.value.filter(i => i.categoryId === categoryId).length
const selectedCategory = computed(() => categories.value.find(c => c.id === selected.value) ?? null)
const scopeItems = computed(() => (selectedCategory.value ? items.value.filter(i => i.categoryId === selected.value) : items.value))

const visibleItems = computed(() => {
  const q = query.value.trim().toLowerCase()
  return scopeItems.value.filter((i) => {
    if (status.value === 'on' && !isAvailable(i)) return false
    if (status.value === 'sold-out' && isAvailable(i)) return false
    return !q || `${i.name} ${i.brand}`.toLowerCase().includes(q)
  })
})

/** Items grouped under their category, in category order. Items whose category is gone go under "Other". */
const sections = computed(() => {
  const list = categories.value
    .map(c => ({ id: c.id, name: c.name, note: c.note, shown: c.shown, items: visibleItems.value.filter(i => i.categoryId === c.id) }))
  const known = new Set(categories.value.map(c => c.id))
  list.push({ id: 'other', name: 'Other', note: '', shown: true, items: visibleItems.value.filter(i => !known.has(i.categoryId)) })
  return list.filter(s => s.items.length)
})

const emptyMessage = computed(() => {
  if (query.value.trim()) return `Nothing matches “${query.value.trim()}”.`
  if (status.value === 'sold-out') return 'Nothing is sold out.'
  if (status.value === 'on') return 'No items are switched on.'
  return 'No items in this category yet.'
})

// ---------- Actions ----------
function toggle(item: MenuItem, on: boolean) {
  setItemOn(item.id, on)
  show(on ? `${item.name} is back on` : `${item.name} is switched off`)
}

const addOpen = ref(false)
const packagingOpen = ref(false)
function onAdd() {
  const sells = menu.value.sells
  if (sells.length > 1) {
    addOpen.value = true
    return
  }
  navigateTo({ path: '/menu/new', query: { type: sells[0] ?? 'meal', ...(selectedCategory.value ? { category: selected.value } : {}) } })
}

const packaging = computed(() => {
  const fee = packagingFee.value
  if (fee === null) return { title: 'Packaging fee · Not set', text: 'Set a fee for packs and bags. It\'s added to every order and paid to you in full.', action: 'Set fee' }
  if (fee === 0) return { title: 'Packaging fee · Off', text: 'Customers aren\'t charged for packaging.', action: 'Edit' }
  return { title: `Packaging fee · ${formatKsh(fee)} per order`, text: 'For the pack and bag. Added to every order at checkout and paid to you in full.', action: 'Edit' }
})

const th = 'h-[46px] whitespace-nowrap px-3 text-left align-middle text-xs font-bold uppercase tracking-[0.03em] text-faint first:pl-6 last:pr-6'
const td = 'px-3 py-3 align-middle first:pl-6 last:pr-6'
const linkClass = 'rounded-sm font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500'
const chipClass = (active: boolean) => [
  'flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500',
  active ? 'border-g-100 bg-g-50 text-g-700' : 'border-line bg-surface text-ink',
]
const tabClass = (active: boolean) => [
  'h-10 flex-1 rounded-input px-4 text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 sm:flex-none',
  active ? 'bg-g-50 text-g-700' : 'text-soft hover:text-ink',
]
</script>

<template>
  <div class="flex flex-col gap-4 xl:flex-row xl:items-start xl:gap-5">
    <!-- Categories: a card on wide screens -->
    <nav
      class="hidden w-[232px] shrink-0 rounded-card border border-line bg-surface p-3 xl:block"
      aria-label="Categories"
    >
      <p class="px-2.5 pb-2 pt-1.5 text-overline uppercase text-faint">
        Categories
      </p>
      <ul class="flex flex-col gap-0.5">
        <li>
          <button
            type="button"
            class="flex h-11 w-full items-center justify-between gap-3 rounded-input px-2.5 text-left text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            :class="selected === 'all' ? 'bg-g-50 text-g-700' : 'text-ink hover:bg-app'"
            :aria-current="selected === 'all' ? 'true' : undefined"
            @click="selected = 'all'"
          >
            All items
            <span class="text-sm font-semibold">{{ items.length }}</span>
          </button>
        </li>
        <li
          v-for="c in categories"
          :key="c.id"
        >
          <button
            type="button"
            class="flex h-11 w-full items-center justify-between gap-3 rounded-input px-2.5 text-left text-[15px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            :class="selected === c.id ? 'bg-g-50 font-semibold text-g-700' : c.shown ? 'font-medium text-ink hover:bg-app' : 'font-medium text-faint hover:bg-app'"
            :aria-current="selected === c.id ? 'true' : undefined"
            @click="selected = c.id"
          >
            <span class="min-w-0 truncate">
              {{ c.name }}
              <span
                v-if="!c.shown"
                class="text-xs"
              >· Hidden</span>
            </span>
            <span class="shrink-0 text-sm text-faint">{{ countIn(c.id) }}</span>
          </button>
        </li>
      </ul>
      <div class="mt-2 border-t border-line px-2.5 pb-1 pt-3">
        <NuxtLink
          to="/menu/categories"
          :class="[linkClass, 'inline-flex items-center gap-2 text-[15px]']"
        >
          <IconPlus />
          Manage categories
        </NuxtLink>
      </div>
    </nav>

    <div class="flex min-w-0 flex-1 flex-col gap-4">
      <!-- Packaging fee -->
      <section class="flex items-center gap-3.5 rounded-card border border-line bg-surface p-4 sm:gap-4 sm:px-5">
        <span
          class="grid size-10 shrink-0 place-items-center rounded-sm bg-g-50 text-g-700 sm:size-11"
          aria-hidden="true"
        >
          <IconShoppingBag :size="20" />
        </span>
        <div class="min-w-0 flex-1">
          <h2 class="text-[15px] font-bold leading-[1.35] text-ink sm:text-[16px]">
            {{ packaging.title }}
          </h2>
          <p class="mt-0.5 text-sm leading-[1.45] text-soft">
            {{ packaging.text }}
          </p>
        </div>
        <button
          type="button"
          :class="[linkClass, 'shrink-0 px-1 py-2 text-[15px]']"
          aria-haspopup="dialog"
          @click="packagingOpen = true"
        >
          {{ packaging.action }}<span class="sr-only"> packaging fee</span>
        </button>
      </section>

      <!-- Categories: a scrolling row of chips below xl -->
      <nav
        class="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:-mx-8 md:px-8 xl:hidden [&::-webkit-scrollbar]:hidden"
        aria-label="Categories"
      >
        <button
          type="button"
          :class="chipClass(selected === 'all')"
          :aria-current="selected === 'all' ? 'true' : undefined"
          @click="selected = 'all'"
        >
          All items
          <span class="text-sm opacity-70">{{ items.length }}</span>
        </button>
        <button
          v-for="c in categories"
          :key="c.id"
          type="button"
          :class="[chipClass(selected === c.id), { 'text-faint': !c.shown && selected !== c.id }]"
          :aria-current="selected === c.id ? 'true' : undefined"
          @click="selected = c.id"
        >
          {{ c.name }}
          <span class="text-sm opacity-70">{{ countIn(c.id) }}</span>
        </button>
        <NuxtLink
          to="/menu/categories"
          :class="[chipClass(false), 'text-g-700']"
        >
          <IconPlus :size="16" />
          Manage
        </NuxtLink>
      </nav>

      <!-- Toolbar -->
      <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-3">
        <div class="flex min-w-0 flex-1 items-center justify-between gap-3">
          <h2 class="flex min-w-0 items-baseline gap-2">
            <span class="truncate text-[20px] font-extrabold tracking-[-0.03em] text-ink sm:text-[22px]">{{ selectedCategory?.name ?? 'All items' }}</span>
            <span class="shrink-0 text-[15px] text-soft">{{ scopeItems.length }} {{ scopeItems.length === 1 ? 'item' : 'items' }}</span>
          </h2>
          <BaseButton
            size="md"
            class="shrink-0 lg:hidden"
            @click="onAdd"
          >
            <IconPlus />
            Add item
          </BaseButton>
        </div>
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div
            class="flex shrink-0 gap-1 rounded-input border border-line bg-surface p-1"
            role="group"
            aria-label="Show"
          >
            <button
              v-for="s in STATUSES"
              :key="s.value"
              type="button"
              :class="tabClass(status === s.value)"
              :aria-pressed="status === s.value"
              @click="status = s.value"
            >
              {{ s.label }}
            </button>
          </div>
          <div class="relative min-w-0 flex-1 lg:w-[240px] lg:flex-none">
            <label
              for="menu-search"
              class="sr-only"
            >Search menu</label>
            <IconSearch class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
            <input
              id="menu-search"
              v-model="query"
              type="search"
              placeholder="Search menu"
              autocomplete="off"
              class="block h-[50px] w-full rounded-input border border-line bg-surface pl-10 pr-3 text-base text-ink outline-none transition-[border-color,box-shadow] placeholder:text-placeholder focus:border-g-500 focus:shadow-focus sm:text-[15px]"
            >
          </div>
          <BaseButton
            size="md"
            class="hidden shrink-0 lg:inline-flex lg:h-[50px]"
            @click="onAdd"
          >
            <IconPlus />
            Add item
          </BaseButton>
        </div>
      </div>

      <!-- No items at all -->
      <section
        v-if="!items.length"
        class="flex flex-col items-center rounded-card border border-line bg-surface px-6 py-12 text-center"
      >
        <span
          class="grid size-14 place-items-center rounded-full bg-g-50 text-g-700"
          aria-hidden="true"
        >
          <IconMenuBook :size="26" />
        </span>
        <h3 class="mt-4 text-lg font-bold text-ink">
          No items yet
        </h3>
        <p class="mt-1 max-w-[380px] text-[15px] leading-[1.5] text-soft">
          Add your first meal or grocery item. Customers see this menu on {{ shop.name }}'s page.
        </p>
        <BaseButton
          size="md"
          class="mt-5"
          @click="onAdd"
        >
          <IconPlus />
          Add item
        </BaseButton>
      </section>

      <template v-else>
        <!-- Table: wide screens -->
        <div class="hidden overflow-x-auto rounded-card border border-line bg-surface xl:block">
          <table class="w-full min-w-[720px] text-[15px] text-ink">
            <thead class="bg-table-head">
              <tr>
                <th :class="[th, 'pl-[92px]']">
                  Item
                </th>
                <th :class="th">
                  Prep
                </th>
                <th :class="th">
                  Your price
                </th>
                <th :class="th">
                  Pickup +5%
                </th>
                <th :class="th">
                  Delivery +10%
                </th>
                <th :class="th">
                  On
                </th>
                <th :class="th">
                  <span class="sr-only">Edit</span>
                </th>
              </tr>
            </thead>
            <tbody v-if="!sections.length">
              <tr>
                <td
                  colspan="7"
                  class="h-[70px] border-t border-line px-6 text-soft"
                >
                  {{ emptyMessage }}
                </td>
              </tr>
            </tbody>
            <tbody
              v-for="section in sections"
              :key="section.id"
            >
              <tr class="border-t border-line bg-table-head">
                <th
                  colspan="7"
                  scope="colgroup"
                  class="h-11 px-6 text-left font-normal"
                >
                  <span class="text-[13px] font-bold uppercase tracking-[0.05em] text-soft">{{ section.name }}</span>
                  <span
                    v-if="!section.shown"
                    class="text-[13px] text-faint"
                  > · hidden from your shop page</span>
                  <span
                    v-else-if="section.note"
                    class="text-[13px] text-faint"
                  > · {{ section.note }}</span>
                </th>
              </tr>
              <tr
                v-for="item in section.items"
                :key="item.id"
                class="border-t border-line"
              >
                <td :class="td">
                  <div
                    class="flex items-center gap-3.5"
                    :class="{ 'opacity-45': !isAvailable(item) }"
                  >
                    <MenuThumb
                      :src="item.photos[0]"
                      :kind="item.kind"
                      class="size-[52px] rounded-sm"
                    />
                    <div class="min-w-0">
                      <p class="font-bold leading-[1.35]">
                        {{ item.kind === 'grocery' && featuredPack(item) ? `${item.name} · ${featuredPack(item)!.size}` : item.name }}
                      </p>
                      <p class="mt-1 flex items-center gap-2 text-sm text-soft">
                        <BaseTag
                          :tone="item.kind === 'meal' ? 'warning' : 'info'"
                          size="sm"
                        >
                          {{ item.kind === 'meal' ? 'Meal' : 'Grocery' }}
                        </BaseTag>
                        <IconLink
                          v-if="item.groups.length"
                          :size="14"
                          class="shrink-0"
                        />
                        <span class="min-w-0">{{ itemSummary(item) }}</span>
                      </p>
                    </div>
                  </div>
                </td>
                <td :class="[td, 'whitespace-nowrap', { 'opacity-45': !isAvailable(item) }]">
                  {{ item.prepMinutes ? `${item.prepMinutes} min` : '—' }}
                </td>
                <td :class="[td, 'whitespace-nowrap font-bold', { 'opacity-45': !isAvailable(item) }]">
                  {{ formatPrice(listPrice(item)) }}
                </td>
                <td :class="[td, 'whitespace-nowrap font-semibold text-g-700', { 'opacity-45': !isAvailable(item) }]">
                  {{ formatPrice(pickupPrice(listPrice(item))) }}
                </td>
                <td :class="[td, 'whitespace-nowrap font-semibold text-g-700', { 'opacity-45': !isAvailable(item) }]">
                  {{ formatPrice(deliveryPrice(listPrice(item))) }}
                </td>
                <td :class="td">
                  <BaseSwitch
                    :model-value="item.on"
                    :label="`${item.name} on`"
                    @update:model-value="toggle(item, $event)"
                  />
                </td>
                <td :class="[td, 'text-right']">
                  <NuxtLink
                    :to="`/menu/${item.id}`"
                    :class="linkClass"
                  >
                    Edit<span class="sr-only"> {{ item.name }}</span>
                  </NuxtLink>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Cards: phones and tablets. Tapping a card opens the item. -->
        <div class="flex flex-col gap-5 xl:hidden">
          <p
            v-if="!sections.length"
            class="rounded-card border border-line bg-surface p-4 text-soft"
          >
            {{ emptyMessage }}
          </p>
          <section
            v-for="section in sections"
            :key="section.id"
            :aria-labelledby="`section-${section.id}`"
          >
            <h3
              :id="`section-${section.id}`"
              class="mb-2.5 px-1 text-[13px] font-bold uppercase tracking-[0.05em] text-soft"
            >
              {{ section.name }}
              <span
                v-if="!section.shown"
                class="font-normal normal-case tracking-normal text-faint"
              >· hidden</span>
            </h3>
            <ul class="grid grid-cols-1 gap-2.5 md:grid-cols-2">
              <li
                v-for="item in section.items"
                :key="item.id"
                class="flex items-center gap-3 rounded-card border border-line bg-surface pr-3.5"
              >
                <NuxtLink
                  :to="`/menu/${item.id}`"
                  class="flex min-w-0 flex-1 items-center gap-3 rounded-card py-3 pl-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 active:bg-g-25"
                  :class="{ 'opacity-50': !isAvailable(item) }"
                >
                  <MenuThumb
                    :src="item.photos[0]"
                    :kind="item.kind"
                    class="size-[60px] rounded-sm"
                  />
                  <span class="min-w-0 flex-1">
                    <span class="block truncate font-bold leading-[1.35] text-ink">
                      {{ item.kind === 'grocery' && featuredPack(item) ? `${item.name} · ${featuredPack(item)!.size}` : item.name }}
                    </span>
                    <span class="mt-0.5 flex min-w-0 items-center gap-1.5 text-[13px] text-soft">
                      <BaseTag
                        :tone="item.kind === 'meal' ? 'warning' : 'info'"
                        size="sm"
                      >
                        {{ item.kind === 'meal' ? 'Meal' : 'Grocery' }}
                      </BaseTag>
                      <span class="truncate">{{ itemSummary(item) }}</span>
                    </span>
                    <span class="mt-1 block truncate text-[13px] text-soft">
                      <strong class="text-[15px] font-bold text-ink">{{ formatPrice(listPrice(item)) }}</strong>
                      · <span class="font-semibold text-g-700">{{ formatPrice(deliveryPrice(listPrice(item))).replace('KSh ', '') }}</span> delivery
                    </span>
                  </span>
                </NuxtLink>
                <BaseSwitch
                  :model-value="item.on"
                  :label="`${item.name} on`"
                  @update:model-value="toggle(item, $event)"
                />
              </li>
            </ul>
          </section>
        </div>
      </template>
    </div>

    <MenuAddModal
      v-model:open="addOpen"
      :category-id="selectedCategory?.id"
    />
    <MenuPackagingModal v-model:open="packagingOpen" />
  </div>
</template>
