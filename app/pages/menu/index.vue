<script setup lang="ts">
import type { MenuListItem, MenuStatusFilter } from '#shared/types/vendor-api'

definePageMeta({
  layout: 'vendor',
  vendorTitle: () => `Menu · ${useSettingsShop().value.name}`,
  topbarNote: 'Each shop has its own menu',
})
useSeoMeta({ title: 'Menu · Koko Market for Business' })

const shop = useSettingsShop()

// ---------- Filters (run on the API) ----------
const STATUSES: { value: MenuStatusFilter, label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'on', label: 'On' },
  { value: 'sold_out', label: 'Sold out' },
]
/** A category id, or 'all'. */
const selected = ref('all')
const status = ref<MenuStatusFilter>('all')
const query = ref('')
/** The search sent to the API, 0.3 s after typing stops. */
const q = ref('')
let searchTimer: ReturnType<typeof setTimeout> | undefined
watch(query, (value) => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => (q.value = value.trim()), 300)
})
onBeforeUnmount(() => clearTimeout(searchTimer))
watch(() => shop.value.apiId, () => {
  selected.value = 'all'
  status.value = 'all'
  query.value = ''
  q.value = ''
})

const filters = computed(() => ({ sectionId: selected.value === 'all' ? '' : selected.value, status: status.value, q: q.value }))
const { menu, loading, updating, failed, refresh } = useShopMenu(shop, filters)

const categories = computed(() => menu.value?.sections ?? [])
const totalItems = computed(() => menu.value?.totalItems ?? 0)
const selectedCategory = computed(() => categories.value.find(c => c.id === selected.value) ?? null)
const scopeCount = computed(() => selectedCategory.value?.itemCount ?? totalItems.value)
const commission = computed(() => menu.value?.commission ?? { pickupPercent: 5, deliveryPercent: 10 })

/** Categories with matching items, each in the API's item order. */
const sections = computed(() => categories.value
  .filter(c => c.items.length)
  .map(c => ({ ...c, items: [...c.items].sort((a, b) => a.position - b.position) })))

const emptyMessage = computed(() => {
  if (q.value) return `Nothing matches “${q.value}”.`
  if (status.value === 'sold_out') return 'Nothing is sold out.'
  if (status.value === 'on') return 'No items are switched on.'
  return 'No items in this category yet.'
})

// ---------- Actions ----------
const { setAvailable } = useMenuItems(shop)
const { show } = useVendorToast()

/** The switch moves straight away; the row then takes the API's answer (or flips back). */
async function toggle(item: MenuListItem, available: boolean) {
  item.available = available
  const result = await setAvailable(item.id, available)
  if (!result.ok) {
    item.available = !available
    show(result.message)
    return
  }
  const { soldOut, price, variants, photos } = result.item
  Object.assign(item, { available: result.item.available, soldOut, price, variants, photos })
  show(available ? `${item.name} is back on` : `${item.name} is switched off`)
}

const addOpen = ref(false)
const packagingOpen = ref(false)
/** Always asks what's being added (the kinds come from the shop). */
function onAdd() {
  addOpen.value = true
}

// ---------- Packaging fee ----------
const packagingFee = usePackagingFee(shop)
const packaging = computed(() => {
  const fee = packagingFee.fee.value
  if (packagingFee.failed.value) return { title: 'Packaging fee', text: 'We couldn\'t load your packaging fee.', action: 'Try again' }
  if (!fee) return null
  if (!fee.configured) return { title: 'Packaging fee · Not set', text: 'Set a fee for packs and bags. It\'s added to every order and paid to you in full.', action: 'Set fee' }
  if (!fee.enabled) return { title: 'Packaging fee · Off', text: 'Customers aren\'t charged for packaging.', action: 'Edit' }
  return { title: `Packaging fee · ${formatAmount(fee.amount)} per order`, text: 'For the pack and bag. Added to every order at checkout and paid to you in full.', action: 'Edit' }
})
function onPackaging() {
  if (packagingFee.failed.value) packagingFee.refresh()
  else packagingOpen.value = true
}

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
const itemName = (item: MenuListItem) => {
  const pack = item.kind === 'GROCERY' ? featuredVariant(item) : null
  return pack ? `${item.name} · ${pack.label}` : item.name
}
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
      <ul
        v-if="loading"
        class="flex flex-col gap-2 px-2.5 py-1.5"
      >
        <li
          v-for="n in 6"
          :key="n"
          class="h-7 animate-pulse rounded-full bg-chip"
        />
      </ul>
      <ul
        v-else
        class="flex flex-col gap-0.5"
      >
        <li>
          <button
            type="button"
            class="flex h-11 w-full items-center justify-between gap-3 rounded-input px-2.5 text-left text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            :class="selected === 'all' ? 'bg-g-50 text-g-700' : 'text-ink hover:bg-app'"
            :aria-current="selected === 'all' ? 'true' : undefined"
            @click="selected = 'all'"
          >
            All items
            <span class="text-sm font-semibold">{{ totalItems }}</span>
          </button>
        </li>
        <li
          v-for="c in categories"
          :key="c.id"
        >
          <button
            type="button"
            class="flex h-11 w-full items-center justify-between gap-3 rounded-input px-2.5 text-left text-[15px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            :class="selected === c.id ? 'bg-g-50 font-semibold text-g-700' : c.visible ? 'font-medium text-ink hover:bg-app' : 'font-medium text-faint hover:bg-app'"
            :aria-current="selected === c.id ? 'true' : undefined"
            @click="selected = c.id"
          >
            <span class="min-w-0 truncate">
              {{ c.name }}
              <span
                v-if="!c.visible"
                class="text-xs"
              >· Hidden</span>
            </span>
            <span class="shrink-0 text-sm text-faint">{{ c.itemCount }}</span>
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
        <div
          v-if="!packaging"
          class="min-w-0 flex-1"
          aria-busy="true"
        >
          <span class="block h-4 w-48 max-w-full animate-pulse rounded-full bg-chip" />
          <span class="mt-2 block h-3.5 w-72 max-w-full animate-pulse rounded-full bg-chip" />
        </div>
        <template v-else>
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
            :aria-haspopup="packagingFee.failed.value ? undefined : 'dialog'"
            @click="onPackaging"
          >
            {{ packaging.action }}<span class="sr-only"> packaging fee</span>
          </button>
        </template>
      </section>

      <!-- Categories: a scrolling row of chips below xl -->
      <nav
        class="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:-mx-8 md:px-8 xl:hidden [&::-webkit-scrollbar]:hidden"
        aria-label="Categories"
      >
        <template v-if="loading">
          <span
            v-for="n in 4"
            :key="n"
            class="h-10 w-24 shrink-0 animate-pulse rounded-full bg-chip"
          />
        </template>
        <template v-else>
          <button
            type="button"
            :class="chipClass(selected === 'all')"
            :aria-current="selected === 'all' ? 'true' : undefined"
            @click="selected = 'all'"
          >
            All items
            <span class="text-sm opacity-70">{{ totalItems }}</span>
          </button>
          <button
            v-for="c in categories"
            :key="c.id"
            type="button"
            :class="[chipClass(selected === c.id), { 'text-faint': !c.visible && selected !== c.id }]"
            :aria-current="selected === c.id ? 'true' : undefined"
            @click="selected = c.id"
          >
            {{ c.name }}
            <span class="text-sm opacity-70">{{ c.itemCount }}</span>
          </button>
        </template>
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
            <span
              v-if="menu"
              class="shrink-0 text-[15px] text-soft"
            >{{ scopeCount }} {{ scopeCount === 1 ? 'item' : 'items' }}</span>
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

      <!-- Couldn't load -->
      <div
        v-if="failed"
        class="flex flex-col items-start gap-3 rounded-card border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between"
        role="alert"
      >
        <p class="text-[15px] text-ink">
          We couldn't load your menu. Check your connection and try again.
        </p>
        <BaseButton
          variant="secondary"
          size="md"
          class="w-full shrink-0 sm:w-auto"
          @click="refresh()"
        >
          Try again
        </BaseButton>
      </div>

      <!-- Loading -->
      <div
        v-else-if="loading"
        class="flex flex-col gap-2.5"
        aria-busy="true"
      >
        <div
          v-for="n in 4"
          :key="n"
          class="flex items-center gap-3.5 rounded-card border border-line bg-surface p-3"
        >
          <span class="size-[52px] shrink-0 animate-pulse rounded-sm bg-chip" />
          <span class="min-w-0 flex-1">
            <span class="block h-4 w-2/3 max-w-[260px] animate-pulse rounded-full bg-chip" />
            <span class="mt-2 block h-3.5 w-1/3 max-w-[160px] animate-pulse rounded-full bg-chip" />
          </span>
        </div>
      </div>

      <!-- No items at all -->
      <section
        v-else-if="!totalItems"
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

      <div
        v-else
        class="transition-opacity"
        :class="{ 'opacity-60': updating }"
        :aria-busy="updating"
      >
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
                  Pickup +{{ commission.pickupPercent }}%
                </th>
                <th :class="th">
                  Delivery +{{ commission.deliveryPercent }}%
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
                    v-if="!section.visible"
                    class="text-[13px] text-faint"
                  > · hidden from your shop page</span>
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
                    :class="{ 'opacity-45': !canOrder(item) }"
                  >
                    <MenuThumb
                      :src="item.photos[0]?.url"
                      :kind="item.kind === 'MEAL' ? 'meal' : 'grocery'"
                      :alt="item.name"
                      class="size-[52px] rounded-sm"
                    />
                    <div class="min-w-0">
                      <p class="font-bold leading-[1.35]">
                        {{ itemName(item) }}
                      </p>
                      <p class="mt-1 flex items-center gap-2 text-sm text-soft">
                        <BaseTag
                          :tone="item.kind === 'MEAL' ? 'warning' : 'info'"
                          size="sm"
                        >
                          {{ item.kind === 'MEAL' ? 'Meal' : 'Grocery' }}
                        </BaseTag>
                        <IconLink
                          v-if="item.choiceGroupCount"
                          :size="14"
                          class="shrink-0"
                        />
                        <span class="min-w-0">{{ menuItemSummary(item) }}</span>
                        <span
                          v-if="item.soldOut"
                          class="shrink-0 font-semibold text-ink"
                        >· Sold out</span>
                      </p>
                    </div>
                  </div>
                </td>
                <td :class="[td, 'whitespace-nowrap', { 'opacity-45': !canOrder(item) }]">
                  {{ item.prepMinutes ? `${item.prepMinutes} min` : '—' }}
                </td>
                <td :class="[td, 'whitespace-nowrap font-bold', { 'opacity-45': !canOrder(item) }]">
                  {{ formatAmount(shownPrice(item).vendor) }}
                </td>
                <td :class="[td, 'whitespace-nowrap font-semibold text-g-700', { 'opacity-45': !canOrder(item) }]">
                  {{ formatAmount(shownPrice(item).pickup) }}
                </td>
                <td :class="[td, 'whitespace-nowrap font-semibold text-g-700', { 'opacity-45': !canOrder(item) }]">
                  {{ formatAmount(shownPrice(item).delivery) }}
                </td>
                <td :class="td">
                  <BaseSwitch
                    :model-value="item.available"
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
                v-if="!section.visible"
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
                  :class="{ 'opacity-50': !canOrder(item) }"
                >
                  <MenuThumb
                    :src="item.photos[0]?.url"
                    :kind="item.kind === 'MEAL' ? 'meal' : 'grocery'"
                    :alt="item.name"
                    class="size-[60px] rounded-sm"
                  />
                  <span class="min-w-0 flex-1">
                    <span class="block truncate font-bold leading-[1.35] text-ink">
                      {{ itemName(item) }}
                    </span>
                    <span class="mt-0.5 flex min-w-0 items-center gap-1.5 text-[13px] text-soft">
                      <BaseTag
                        :tone="item.kind === 'MEAL' ? 'warning' : 'info'"
                        size="sm"
                      >
                        {{ item.kind === 'MEAL' ? 'Meal' : 'Grocery' }}
                      </BaseTag>
                      <span class="truncate">{{ item.soldOut ? 'Sold out' : menuItemSummary(item) }}</span>
                    </span>
                    <span class="mt-1 block truncate text-[13px] text-soft">
                      <strong class="text-[15px] font-bold text-ink">{{ formatAmount(shownPrice(item).vendor) }}</strong>
                      · <span class="font-semibold text-g-700">{{ formatAmount(shownPrice(item).delivery).replace('KSh ', '') }}</span> delivery
                    </span>
                  </span>
                </NuxtLink>
                <BaseSwitch
                  :model-value="item.available"
                  :label="`${item.name} on`"
                  @update:model-value="toggle(item, $event)"
                />
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>

    <MenuAddModal
      v-model:open="addOpen"
      :category-id="selectedCategory?.id"
    />
    <MenuPackagingModal v-model:open="packagingOpen" />
  </div>
</template>
