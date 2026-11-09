<script setup lang="ts">
const { alertsLabel } = useVendorNav()
</script>

<template>
  <NuxtLink
    to="/settings/alerts"
    class="block rounded-input border border-line bg-surface px-4 py-3 hover:border-field focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
  >
    <span class="block text-caption leading-[normal] text-soft">Order alerts go to</span>
    <span class="mt-1 block truncate text-sm font-bold leading-[1.3] text-ink">{{ alertsLabel }}</span>
  </NuxtLink>
</template>
