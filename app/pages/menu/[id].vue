<script setup lang="ts">
definePageMeta({
  layout: 'vendor',
  vendorTitle: () => useMenu(useSettingsShop()).findItem(String(useRoute().params.id))?.name ?? 'Item',
  vendorParent: { label: 'Menu', to: '/menu' },
  topbarStatus: false,
  middleware: [(to) => {
    if (!useMenu(useSettingsShop()).findItem(String(to.params.id))) {
      return abortNavigation(createError({ statusCode: 404, message: 'Item not found' }))
    }
  }],
})

const route = useRoute()
const shop = useSettingsShop()
const { findItem } = useMenu(shop)
const item = computed(() => findItem(String(route.params.id)))

useSeoMeta({ title: () => `${item.value?.name ?? 'Item'} · Menu · Koko Market for Business` })

// Each shop has its own menu: switching shop (or deleting the item) goes back to the list.
watch(item, (value) => {
  if (!value) navigateTo('/menu')
})
</script>

<template>
  <MenuItemForm
    v-if="item"
    :key="item.id"
    :item="item"
  />
</template>
