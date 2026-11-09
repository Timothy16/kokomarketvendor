<script setup lang="ts">
import type { ImageUpload } from '~/composables/useRegistration'

defineProps<{ id: string, label: string, hint?: string }>()

const model = defineModel<ImageUpload | null>({ default: null })
const error = ref('')

function onChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    error.value = 'Use a JPG, PNG or WebP image.'
    return
  }
  if (file.size > 5 * 1024 * 1024) {
    error.value = 'This image is over 5 MB.'
    return
  }
  error.value = ''
  if (model.value) URL.revokeObjectURL(model.value.previewUrl)
  // TODO: upload the image to storage and keep the returned URL.
  model.value = { fileName: file.name, previewUrl: URL.createObjectURL(file) }
}
</script>

<template>
  <div class="flex flex-col">
    <label
      :for="id"
      class="group relative flex min-h-24 flex-1 cursor-pointer flex-col items-center justify-center gap-1.5 overflow-hidden rounded-input border border-dashed bg-surface px-3 text-center transition-colors hover:border-g-500 hover:bg-g-25 has-[:focus-visible]:border-g-500 has-[:focus-visible]:shadow-focus"
      :class="error ? 'border-danger-solid' : 'border-field'"
    >
      <input
        :id="id"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        class="sr-only"
        :aria-describedby="error ? `${id}-error` : undefined"
        @change="onChange"
      >
      <template v-if="model">
        <img
          :src="model.previewUrl"
          :alt="`${label} preview`"
          class="absolute inset-0 size-full object-cover"
        >
        <span class="absolute inset-x-0 bottom-0 bg-ink/60 px-2 py-1 text-xs font-semibold text-white">Change</span>
      </template>
      <template v-else>
        <IconUpload class="text-soft group-hover:text-g-700" />
        <span class="text-xs leading-[normal] text-soft">
          {{ label }}<template v-if="hint"> · {{ hint }}</template>
        </span>
      </template>
    </label>
    <p
      v-if="error"
      :id="`${id}-error`"
      class="mt-1.5 text-caption text-danger"
    >
      {{ error }}
    </p>
  </div>
</template>
