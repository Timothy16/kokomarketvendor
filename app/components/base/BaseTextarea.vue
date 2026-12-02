<script setup lang="ts">
defineOptions({ inheritAttrs: false })

withDefaults(
  defineProps<{
    id: string
    label: string
    /** Shows a soft "optional" after the label, as in the design. */
    optional?: boolean
    /** Soft text after the label, e.g. "shown to customers". */
    note?: string
    rows?: number
    error?: string
  }>(),
  { optional: false, note: '', rows: 4, error: '' },
)

const model = defineModel<string>({ default: '' })
</script>

<template>
  <div>
    <label
      :for="id"
      class="mb-[7px] block text-label leading-[normal] text-ink"
    >
      {{ label }}
      <span
        v-if="optional || note"
        class="font-normal text-faint"
      >{{ note || 'optional' }}</span>
    </label>
    <textarea
      :id="id"
      v-model="model"
      :rows="rows"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="error ? `${id}-error` : undefined"
      class="block w-full resize-y rounded-input border bg-surface px-[14px] py-3 text-base leading-[1.5] text-ink outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-placeholder focus:border-[1.5px] focus:px-[13.5px] focus:py-[11.5px] sm:text-[15.5px]"
      :class="error ? 'border-danger-solid' : 'border-field focus:border-g-500 focus:shadow-focus'"
      v-bind="$attrs"
    />
    <p
      v-if="error"
      :id="`${id}-error`"
      class="mt-1.5 text-caption text-danger"
    >
      {{ error }}
    </p>
  </div>
</template>
