<script setup lang="ts">
import type { RouteLocationNormalizedLoaded } from 'vue-router'

const { isApproved } = useVendorAccount()

// Orders, Earnings and Complaints open only after approval, also from a link or a refresh.
// Until then the locked card renders in place of the page, so none of the page's code or data loads.
const lockedFeature = (route: RouteLocationNormalizedLoaded) => (isApproved.value ? null : route.meta.approvalFeature ?? null)
</script>

<template>
  <NuxtLayout>
    <NuxtPage v-slot="{ Component, route }">
      <VendorLockedFeature
        v-if="lockedFeature(route)"
        :feature="lockedFeature(route)!"
      />
      <component
        :is="Component"
        v-else
      />
    </NuxtPage>
  </NuxtLayout>
</template>
