<script setup lang="ts">
type Tone = 'warning' | 'danger' | 'neutral' | 'success' | 'brand' | 'info' | 'purple'

withDefaults(defineProps<{ tone?: Tone, size?: 'sm' | 'md' }>(), { tone: 'neutral', size: 'md' })

const toneClass: Record<Tone, string> = {
  warning: 'bg-warning-bg text-warning',
  danger: 'bg-danger-bg text-danger',
  neutral: 'bg-neutral-bg text-neutral',
  success: 'bg-success-bg text-success',
  brand: 'bg-g-50 text-g-700',
  info: 'bg-info-bg text-info',
  purple: 'bg-duplicate-bg text-duplicate',
}
</script>

<template>
  <span
    class="inline-flex shrink-0 items-center gap-1 rounded-badge font-bold leading-none"
    :class="[toneClass[tone], size === 'sm' ? 'h-[18px] px-1.5 text-[10.5px]' : 'h-[22px] px-[9px] text-badge']"
  ><slot /></span>
</template>
