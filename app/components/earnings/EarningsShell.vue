<script setup lang="ts">
/** Earnings frame: Earnings · Payouts tabs, the shop name, the shared date range and an optional action (Download statement). */
const TABS = [
  { label: 'Earnings', to: '/earnings' },
  { label: 'Payouts', to: '/earnings/payouts' },
]
const route = useRoute()
const { selectedShop } = useVendorAccount()
</script>

<template>
  <div class="mx-auto flex w-full max-w-[1200px] flex-col gap-4 lg:gap-6">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
      <nav
        aria-label="Earnings"
        class="flex flex-1 gap-6 border-b border-line"
      >
        <NuxtLink
          v-for="tab in TABS"
          :key="tab.to"
          :to="tab.to"
          class="-mb-px whitespace-nowrap border-b-2 pb-3 pt-1 text-[16px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-g-500"
          :class="route.path === tab.to ? 'border-g-700 font-semibold text-g-700' : 'border-transparent font-medium text-soft hover:text-ink'"
          :aria-current="route.path === tab.to ? 'page' : undefined"
        >
          {{ tab.label }}
        </NuxtLink>
        <p class="ml-auto hidden items-center gap-2 pb-3 text-[15px] text-soft lg:flex">
          <IconStore :size="16" />
          {{ selectedShop?.name ?? 'All shops' }}
        </p>
      </nav>
      <div class="flex shrink-0 items-center justify-end gap-2.5">
        <EarningsRangePicker />
        <slot name="action" />
      </div>
    </div>
    <slot />
  </div>
</template>
