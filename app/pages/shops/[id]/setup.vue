<script setup lang="ts">
definePageMeta({
  layout: 'vendor',
  vendorTitle: () => {
    const name = useVendorAccount().shops.value.find(s => s.id === useRoute().params.id)?.name
    return `Set up ${name ?? 'shop'}`
  },
  // Working on one shop: select it before anything renders, so the switcher matches on the server too.
  middleware: [(to) => {
    const { shops, selectShop } = useVendorAccount()
    const id = String(to.params.id)
    if (!shops.value.some(s => s.id === id)) {
      return abortNavigation(createError({ statusCode: 404, statusMessage: 'Shop not found' }))
    }
    selectShop(id)
  }],
})

const route = useRoute()
const { shops } = useVendorAccount()
const shop = computed(() => shops.value.find(s => s.id === route.params.id))

useSeoMeta({ title: () => `Set up ${shop.value?.name ?? 'shop'} · Koko Market for Business` })
</script>

<template>
  <div class="mx-auto flex w-full max-w-[1200px] flex-col gap-5">
    <NuxtLink
      to="/shops"
      class="flex items-center gap-1.5 self-start rounded-sm text-sm font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
    >
      <IconChevronLeft :size="16" />
      All shops
    </NuxtLink>
    <DashboardSetupBoard
      v-if="shop"
      :shop="shop"
    />
  </div>
</template>
