<script setup lang="ts">
import type { Country } from '~/composables/useRegistration'

withDefaults(defineProps<{ country: Country, size?: number | string }>(), { size: 22 })
</script>

<template>
  <IconFlagNg
    v-if="country === 'Nigeria'"
    :size="size"
  />
  <IconFlagKe
    v-else
    :size="size"
  />
</template>
