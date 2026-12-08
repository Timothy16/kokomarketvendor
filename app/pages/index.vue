<script setup lang="ts">
// The auth middleware sends visitors on: signed in → Overview, signed out → Login.
await navigateTo('/login', { replace: true })
</script>

<template>
  <div />
</template>
