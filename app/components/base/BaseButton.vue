<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

type Variant = 'primary' | 'secondary' | 'outline' | 'light' | 'destructive'
type Size = 'lg' | 'md' | 'sm' | 'icon'

const props = withDefaults(
  defineProps<{
    variant?: Variant
    size?: Size
    type?: 'button' | 'submit' | 'reset'
    to?: RouteLocationRaw
    loading?: boolean
    disabled?: boolean
    block?: boolean
  }>(),
  {
    variant: 'primary',
    size: 'lg',
    type: 'button',
    to: undefined,
    loading: false,
    disabled: false,
    block: false,
  },
)

const NuxtLink = resolveComponent('NuxtLink')
const isDisabled = computed(() => props.disabled || props.loading)

const variantClass: Record<Variant, string> = {
  primary: 'bg-primary text-white',
  // Design-system secondary: 1.5px field border.
  secondary: 'border-[1.5px] border-field bg-surface text-g-700 hover:bg-g-25',
  // Green-outlined secondary used on the auth frame.
  outline: 'border border-primary bg-surface text-g-700 hover:bg-g-25',
  light: 'bg-g-50 text-g-700 hover:bg-g-100',
  destructive: 'bg-danger-solid text-white',
}

const sizeClass: Record<Size, string> = {
  lg: 'h-14 rounded-btn px-6 text-base tracking-[-0.01em]',
  md: 'h-[42px] rounded-input px-4 text-sm',
  sm: 'h-[38px] rounded-sm px-3.5 text-label',
  // Icon button: 38 round. Give it an aria-label.
  icon: 'size-[38px] rounded-full',
}

const classes = computed(() => [
  'relative inline-flex items-center justify-center gap-2 font-bold leading-[normal] transition-[background-color,filter,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/30 focus-visible:ring-offset-0',
  sizeClass[props.size],
  isDisabled.value && !props.loading
    ? 'cursor-not-allowed bg-disabled text-white'
    : variantClass[props.variant],
  props.variant === 'primary' && !isDisabled.value ? 'hover:brightness-95 active:brightness-90' : '',
  props.loading ? 'cursor-progress' : '',
  props.block ? 'w-full' : '',
])
</script>

<template>
  <component
    :is="to && !isDisabled ? NuxtLink : 'button'"
    :to="to && !isDisabled ? to : undefined"
    :type="to && !isDisabled ? undefined : type"
    :disabled="to && !isDisabled ? undefined : isDisabled"
    :aria-busy="loading || undefined"
    :class="classes"
  >
    <span
      v-if="loading"
      class="size-[18px] animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none"
      aria-hidden="true"
    />
    <slot />
  </component>
</template>
