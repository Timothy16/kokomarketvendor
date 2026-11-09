<script setup lang="ts">
withDefaults(
  defineProps<{
    value: number
    max?: number
    label: string
    size?: 'sm' | 'md'
  }>(),
  { max: 100, size: 'sm' },
)
</script>

<!-- Native <progress> so screen readers announce it; styled for WebKit and Firefox. -->
<template>
  <progress
    :value="value"
    :max="max"
    :aria-label="label"
    class="block w-full appearance-none overflow-hidden rounded-full bg-line [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-g-500 [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-g-500 [&::-webkit-progress-value]:transition-[width] [&::-webkit-progress-value]:duration-300"
    :class="size === 'sm' ? 'h-1' : 'h-2'"
  />
</template>
