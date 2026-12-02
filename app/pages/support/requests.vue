<script setup lang="ts">
definePageMeta({
  layout: 'vendor',
  vendorTitle: 'Your requests',
  vendorParent: { label: 'Help & support', to: '/support' },
})
</script>

<template>
  <AppPlaceholderPage
    title="Your requests"
    back-to="/support"
    back-label="Back to Help & support"
    embedded
  />
</template>
