<script setup lang="ts" generic="T extends string">
defineOptions({ inheritAttrs: false })

withDefaults(
  defineProps<{
    id: string
    label: string
    options: readonly T[]
    placeholder?: string
    error?: string
  }>(),
  { placeholder: 'Select', error: '' },
)

const model = defineModel<T | ''>({ default: '' })
const slots = useSlots()
</script>

<template>
  <div>
    <label
      :for="id"
      class="mb-[7px] block text-label leading-[normal] text-ink"
    >{{ label }}</label>
    <div class="relative">
      <select
        :id="id"
        v-model="model"
        class="block h-[54px] w-full cursor-pointer appearance-none rounded-input border bg-surface pr-10 text-base leading-[normal] outline-none transition-[border-color,box-shadow] duration-150 focus:border-[1.5px] sm:text-[15.5px]"
        :class="[
          slots.leading ? 'pl-[50px] focus:pl-[49.5px]' : 'pl-[14px] focus:pl-[13.5px]',
          error ? 'border-danger-solid' : 'border-field focus:border-g-500 focus:shadow-focus',
          model ? 'text-ink' : 'text-placeholder',
        ]"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="error ? `${id}-error` : undefined"
        v-bind="$attrs"
      >
        <option
          value=""
          disabled
        >
          {{ placeholder }}
        </option>
        <option
          v-for="option in options"
          :key="option"
          :value="option"
          class="text-ink"
        >
          {{ option }}
        </option>
      </select>
      <span
        v-if="slots.leading"
        class="pointer-events-none absolute left-[14px] top-1/2 flex -translate-y-1/2"
      >
        <slot name="leading" />
      </span>
      <IconChevronDown class="pointer-events-none absolute right-[14px] top-1/2 -translate-y-1/2 text-placeholder" />
    </div>
    <p
      v-if="error"
      :id="`${id}-error`"
      class="mt-1.5 text-caption text-danger"
    >
      {{ error }}
    </p>
  </div>
</template>
