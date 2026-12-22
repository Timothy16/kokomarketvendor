<script setup lang="ts">
/**
 * Settings frame: tabs, "{shop} · each shop has its own settings", main panel + side panel.
 * Desktop (xl): main and side panel side by side. Below: stacked (side panel first when `asideFirst`).
 */
withDefaults(defineProps<{ asideFirst?: boolean }>(), { asideFirst: false })

const TABS = [
  { label: 'Shop profile', to: '/settings/profile' },
  { label: 'Hours', to: '/settings/hours' },
  { label: 'Pickup & delivery', to: '/settings/delivery' },
  // Order alerts (/settings/alerts) is hidden until its API is ready.
  { label: 'Payout', to: '/settings/payout' },
  { label: 'Password', to: '/settings/login' },
]

const route = useRoute()
const shop = useSettingsShop()
const tabList = ref<HTMLElement | null>(null)

// Phones: keep the active tab in view in the swipeable row.
onMounted(() => {
  const active = tabList.value?.querySelector<HTMLElement>('[aria-current="page"]')
  if (active && tabList.value) tabList.value.scrollLeft = active.offsetLeft - 16
})
</script>

<template>
  <div class="mx-auto flex w-full max-w-[1200px] flex-col gap-4 lg:gap-6">
    <div class="-mx-4 border-b border-line md:mx-0 lg:flex lg:items-end lg:justify-between lg:gap-6">
      <nav
        ref="tabList"
        aria-label="Settings"
        class="flex gap-6 overflow-x-auto scroll-smooth px-4 [scrollbar-width:none] md:px-0 [&::-webkit-scrollbar]:hidden"
      >
        <NuxtLink
          v-for="tab in TABS"
          :key="tab.to"
          :to="tab.to"
          class="-mb-px shrink-0 whitespace-nowrap border-b-2 pb-3 pt-1 text-[16px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-g-500"
          :class="route.path === tab.to ? 'border-g-700 font-semibold text-g-700' : 'border-transparent font-medium text-soft hover:text-ink'"
          :aria-current="route.path === tab.to ? 'page' : undefined"
        >
          {{ tab.label }}
        </NuxtLink>
      </nav>
      <p class="hidden shrink-0 items-center gap-2 pb-3 text-sm text-soft lg:flex">
        <IconStore :size="16" />
        {{ shop.name }} · each shop has its own settings
      </p>
    </div>
    <p class="-mt-1 flex items-center gap-2 text-sm text-soft lg:hidden">
      <IconStore :size="16" />
      {{ shop.name }} · each shop has its own settings
    </p>

    <div class="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_370px] xl:gap-6">
      <div class="flex min-w-0 flex-col gap-4 xl:order-1 xl:gap-6">
        <slot />
      </div>
      <aside
        v-if="$slots.aside"
        class="flex min-w-0 flex-col gap-4 xl:order-2 xl:gap-6"
        :class="asideFirst ? '-order-1' : ''"
      >
        <slot name="aside" />
      </aside>
    </div>
  </div>
</template>
