<script setup lang="ts">
definePageMeta({ layout: 'vendor' })

const route = useRoute()
const { shops, selectShop } = useVendorAccount()
const shop = computed(() => shops.value.find(s => s.id === route.params.id))

if (!shop.value) {
  throw createError({ statusCode: 404, statusMessage: 'Shop not found' })
}

// Working on one shop: the switcher follows it.
selectShop(shop.value.id)

const title = computed(() => `Set up ${shop.value?.name ?? 'shop'}`)
useVendorTitle(title)
useSeoMeta({ title: () => `${title.value} · Koko Market for Business` })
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
