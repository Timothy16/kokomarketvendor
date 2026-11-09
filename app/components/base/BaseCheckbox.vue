<script setup lang="ts">
withDefaults(defineProps<{ id: string, error?: string }>(), { error: '' })
const model = defineModel<boolean>({ default: false })
</script>

<template>
  <div>
    <div class="flex items-start gap-2.5">
      <span class="relative mt-px grid size-5 shrink-0 place-items-center">
        <input
          :id="id"
          v-model="model"
          type="checkbox"
          class="peer absolute inset-0 size-5 cursor-pointer appearance-none rounded-badge border bg-surface transition-colors checked:border-primary checked:bg-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/25"
          :class="error ? 'border-danger-solid' : 'border-field'"
          :aria-invalid="error ? 'true' : undefined"
          :aria-describedby="error ? `${id}-error` : undefined"
        >
        <IconCheck
          :size="13"
          class="pointer-events-none relative text-white opacity-0 peer-checked:opacity-100"
        />
      </span>
      <label
        :for="id"
        class="cursor-pointer text-table leading-[1.45] text-soft"
      ><slot /></label>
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
