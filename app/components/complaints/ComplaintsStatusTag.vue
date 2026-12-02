<script setup lang="ts">
import type { ComplaintStatus } from '~/composables/useComplaints'

defineProps<{ status: ComplaintStatus }>()
</script>

<template>
  <BaseTag :tone="COMPLAINT_STATUS[status].tone">
    {{ COMPLAINT_STATUS[status].label }}
  </BaseTag>
</template>
