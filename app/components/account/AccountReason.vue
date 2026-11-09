<script setup lang="ts">
defineProps<{ text: string }>()
</script>

<template>
  <div class="mt-5 rounded-input bg-app p-4">
    <p class="text-overline uppercase leading-[normal] text-faint">
      Reason
    </p>
    <p class="mt-1.5 text-sm leading-[1.5] text-ink">
      {{ text }}
    </p>
  </div>
</template>
