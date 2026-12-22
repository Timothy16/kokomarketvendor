<script setup lang="ts">
import type { MenuItemKind } from '~/composables/useMenu'

const kindOf = (value: unknown): MenuItemKind => (value === 'grocery' ? 'grocery' : 'meal')

definePageMeta({
  layout: 'vendor',
  vendorTitle: () => (useRoute().query.type === 'grocery' ? 'New grocery item' : 'New meal'),
  vendorParent: { label: 'Menu', to: '/menu' },
  topbarStatus: false,
})

const route = useRoute()
const shop = useSettingsShop()

const kind = computed(() => kindOf(route.query.type))
useSeoMeta({ title: () => `${kind.value === 'grocery' ? 'New grocery item' : 'New meal'} · Menu · Koko Market for Business` })

/** Starts in the category the list was showing, if any (the form checks it still exists). */
const item = computed(() => emptyItem(kind.value, String(route.query.category ?? '')))
</script>

<template>
  <MenuItemForm
    :key="`${shop.id}-${kind}`"
    :item="item"
    is-new
  />
</template>
