<script setup lang="ts">
import type { VendorNavIcon } from '~/composables/useVendorNav'

defineProps<{ name: VendorNavIcon }>()
</script>

<template>
  <IconGrid v-if="name === 'overview'" />
  <IconReceipt v-else-if="name === 'orders'" />
  <IconMenuBook v-else-if="name === 'menu'" />
  <IconStore v-else-if="name === 'shops'" />
  <IconWallet v-else-if="name === 'earnings'" />
  <IconFlag v-else-if="name === 'complaints'" />
  <IconSettings v-else />
</template>
