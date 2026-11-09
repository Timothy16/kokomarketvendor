<script setup lang="ts">
import type { InputTypeHTMLAttribute } from 'vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    id: string
    label: string
    type?: InputTypeHTMLAttribute
    error?: string
    hint?: string
    /** Shows a grey "Optional" tag next to the label. */
    optional?: boolean
  }>(),
  {
    type: 'text',
    error: '',
    hint: '',
    optional: false,
  },
)

const model = defineModel<string>({ default: '' })
const input = ref<HTMLInputElement | null>(null)
const slots = useSlots()

const errorId = computed(() => `${props.id}-error`)
const hintId = computed(() => `${props.id}-hint`)
const describedBy = computed(() => {
  const ids = []
  if (props.error) ids.push(errorId.value)
  if (props.hint) ids.push(hintId.value)
  return ids.length ? ids.join(' ') : undefined
})

const stateClass = computed(() => {
  if (props.error) return 'border-danger-solid focus:border-danger-solid'
  return 'border-field focus:border-g-500 focus:shadow-focus'
})

defineExpose({ focus: () => input.value?.focus() })
</script>

<template>
  <div>
    <label
      :for="id"
      class="mb-[7px] flex items-center gap-2 text-label leading-[normal] text-ink"
    >
      {{ label }}
      <BaseTag
        v-if="optional"
        size="sm"
      >Optional</BaseTag>
    </label>
    <div class="relative">
      <input
        :id="id"
        ref="input"
        v-model="model"
        :type="type"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="describedBy"
        class="block h-[54px] w-full rounded-input border bg-surface px-[14px] text-base leading-[normal] text-ink outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-placeholder focus:border-[1.5px] focus:px-[13.5px] sm:text-[15.5px]"
        :class="[stateClass, { 'pr-[42px] focus:pr-[41.5px]': slots.trailing }]"
        v-bind="$attrs"
      >
      <div
        v-if="slots.trailing"
        class="absolute inset-y-0 right-1.5 flex items-center"
      >
        <slot name="trailing" />
      </div>
    </div>
    <p
      v-if="error"
      :id="errorId"
      class="mt-1.5 text-caption text-danger"
    >
      {{ error }}
    </p>
    <p
      v-else-if="hint"
      :id="hintId"
      class="mt-1.5 text-caption text-soft"
    >
      {{ hint }}
    </p>
  </div>
</template>
