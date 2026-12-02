<script setup lang="ts">
defineOptions({ inheritAttrs: false })

withDefaults(
  defineProps<{ id: string, label: string, error?: string, note?: string }>(),
  { error: '', note: '' },
)

/** Local number without the country code, e.g. "712 345 678". Kenya (+254) only. */
const model = defineModel<string>({ default: '' })
</script>

<template>
  <div>
    <label
      :for="id"
      class="mb-[7px] block text-label leading-[normal] text-ink"
    >{{ label }}<span
      v-if="note"
      class="ml-1 font-normal text-faint"
    > {{ note }}</span></label>
    <div
      class="flex h-[54px] overflow-hidden rounded-input border bg-surface transition-[border-color,box-shadow] duration-150 focus-within:shadow-focus"
      :class="error ? 'border-danger-solid' : 'border-field focus-within:border-g-500'"
    >
      <span class="flex shrink-0 items-center gap-2 border-r border-field bg-g-25 pl-[14px] pr-3.5">
        <IconFlagKe />
        <span class="text-body font-semibold leading-[normal] text-ink">+254</span>
        <span class="sr-only">Kenya</span>
      </span>
      <input
        :id="id"
        v-model="model"
        type="tel"
        inputmode="tel"
        autocomplete="tel-national"
        class="min-w-0 flex-1 bg-transparent px-4 text-base leading-[normal] text-ink outline-none placeholder:text-placeholder sm:text-[15.5px]"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="error ? `${id}-error` : undefined"
        v-bind="$attrs"
      >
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
