<script setup lang="ts">
/** Live board / History tabs, All / Delivery / Pickup and search. Filters are shared by both pages. */
const { type, query } = useOrderFilters()
const route = useRoute()

const TABS = [
  { label: 'Live board', to: '/orders' },
  { label: 'History', to: '/orders/history' },
]
const TYPES = ['All', 'Delivery', 'Pickup'] as const

const segment = 'flex h-10 items-center justify-center rounded-input px-4 text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500'
</script>

<template>
  <div class="flex flex-col gap-3 md:flex-row md:items-center">
    <nav
      class="grid grid-cols-2 gap-1 rounded-card border border-line bg-surface p-1 md:flex"
      aria-label="Orders"
    >
      <NuxtLink
        v-for="tab in TABS"
        :key="tab.to"
        :to="tab.to"
        :class="[segment, route.path === tab.to ? 'bg-g-50 text-g-700' : 'text-soft hover:text-ink']"
        :aria-current="route.path === tab.to ? 'page' : undefined"
      >
        {{ tab.label }}
      </NuxtLink>
    </nav>

    <div class="flex min-w-0 flex-1 items-center gap-2.5 md:gap-3">
      <!-- Type: segmented from tablets, a compact select on phones -->
      <div
        class="hidden gap-1 rounded-card border border-line bg-surface p-1 md:flex"
        role="group"
        aria-label="Show"
      >
        <button
          v-for="t in TYPES"
          :key="t"
          type="button"
          :class="[segment, type === t ? 'bg-g-50 text-g-700' : 'text-soft hover:text-ink']"
          :aria-pressed="type === t"
          @click="type = t"
        >
          {{ t }}
        </button>
      </div>
      <div class="relative min-w-0 flex-1 md:ml-auto md:max-w-[400px]">
        <label
          for="orders-search"
          class="sr-only"
        >Search order number or customer</label>
        <IconSearch class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
        <input
          id="orders-search"
          v-model="query"
          type="search"
          autocomplete="off"
          placeholder="Search order or customer"
          class="block h-12 w-full rounded-card border border-line bg-surface pl-10 pr-3 text-base text-ink outline-none transition-[border-color,box-shadow] placeholder:text-placeholder focus:border-g-500 focus:shadow-focus sm:text-[15px]"
        >
      </div>
      <div class="relative w-[118px] shrink-0 md:hidden">
        <label
          for="orders-type"
          class="sr-only"
        >Show</label>
        <select
          id="orders-type"
          v-model="type"
          class="block h-12 w-full cursor-pointer appearance-none rounded-card border border-line bg-surface pl-3.5 pr-8 text-base font-semibold text-ink outline-none focus:border-g-500 focus:shadow-focus"
        >
          <option
            v-for="t in TYPES"
            :key="t"
            :value="t"
          >
            {{ t }}
          </option>
        </select>
        <IconChevronDown class="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-faint" />
      </div>
    </div>
  </div>
</template>
