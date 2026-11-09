<script setup lang="ts">
defineOptions({ inheritAttrs: false })

withDefaults(
  defineProps<{
    id: string
    label: string
    options: readonly string[]
    placeholder?: string
    error?: string
  }>(),
  { placeholder: 'Select', error: '' },
)

const model = defineModel<string>({ default: '' })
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
        class="block h-[54px] w-full cursor-pointer appearance-none rounded-input border bg-surface pl-[14px] pr-10 text-base leading-[normal] outline-none transition-[border-color,box-shadow] duration-150 focus:border-[1.5px] focus:pl-[13.5px] sm:text-[15.5px]"
        :class="[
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
