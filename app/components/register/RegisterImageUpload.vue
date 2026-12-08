<script setup lang="ts">
import type { ImageUpload } from '~/composables/useRegistration'

const props = withDefaults(defineProps<{
  id: string
  label: string
  hint?: string
  /** Accepted content types. */
  types?: string[]
  maxBytes?: number
  /**
   * Sends the file to the server as soon as it's picked; return a message when it fails.
   * Without it the image is only previewed locally.
   */
  upload?: (file: File) => Promise<string | undefined>
}>(), {
  hint: '',
  types: () => ['image/jpeg', 'image/png', 'image/webp'],
  maxBytes: 5 * 1024 * 1024,
  upload: undefined,
})

const model = defineModel<ImageUpload | null>({ default: null })
const error = ref('')
const uploading = ref(false)
/** Shown while uploading, before the model changes. */
const pendingPreview = ref('')

const typeNames = computed(() => props.types.map(t => t.split('/')[1]!.replace('jpeg', 'JPG').toUpperCase()).join(', ').replace(/, ([^,]*)$/, ' or $1'))
const preview = computed(() => pendingPreview.value || model.value?.previewUrl || '')

async function onChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file || uploading.value) return
  if (!props.types.includes(file.type)) {
    error.value = `Use a ${typeNames.value} image.`
    return
  }
  if (file.size > props.maxBytes) {
    error.value = `This image is over ${Math.round(props.maxBytes / 1024 / 1024)} MB.`
    return
  }
  error.value = ''
  const url = URL.createObjectURL(file)
  if (props.upload) {
    pendingPreview.value = url
    uploading.value = true
    const problem = await props.upload(file)
    uploading.value = false
    pendingPreview.value = ''
    if (problem) {
      // Keep the earlier image.
      URL.revokeObjectURL(url)
      error.value = problem
      return
    }
  }
  if (model.value?.previewUrl) URL.revokeObjectURL(model.value.previewUrl)
  model.value = { fileName: file.name, previewUrl: url }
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
        :accept="types.join(',')"
        class="sr-only"
        :disabled="uploading"
        :aria-describedby="error ? `${id}-error` : undefined"
        @change="onChange"
      >
      <template v-if="preview">
        <img
          :src="preview"
          :alt="`${label} preview`"
          class="absolute inset-0 size-full object-cover"
          :class="{ 'opacity-60': uploading }"
        >
        <span class="absolute inset-x-0 bottom-0 bg-ink/60 px-2 py-1 text-xs font-semibold text-white">{{ uploading ? 'Uploading…' : 'Change' }}</span>
      </template>
      <template v-else-if="model">
        <!-- Uploaded earlier (before a refresh): no local preview, just the name. -->
        <IconCheckCircleSolid class="text-g-500" />
        <span class="max-w-full truncate text-xs font-semibold leading-[normal] text-ink">{{ model.fileName }}</span>
        <span class="text-xs text-g-700">Change</span>
      </template>
      <template v-else>
        <IconUpload class="text-soft group-hover:text-g-700" />
        <span class="text-xs leading-[normal] text-soft">
          {{ label }}<template v-if="hint"> · {{ hint }}</template>
        </span>
      </template>
      <span
        class="sr-only"
        aria-live="polite"
      >{{ uploading ? `Uploading ${label}` : '' }}</span>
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
