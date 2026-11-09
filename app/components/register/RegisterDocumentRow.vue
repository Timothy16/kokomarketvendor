<script setup lang="ts">
import type { DocumentState } from '~/composables/useRegistration'
import { ACCEPTED_DOCUMENT_EXTENSIONS } from '~/composables/useDocumentUpload'

const props = withDefaults(
  defineProps<{
    id: string
    title: string
    hint: string
    /** Shows a grey "Optional" tag until the file is uploaded. */
    optional?: boolean
    doc: DocumentState
    /** Text shown under the title once uploaded; defaults to "file · size". */
    uploadedNote?: string
    error?: string
  }>(),
  { optional: false, uploadedNote: '', error: '' },
)

const emit = defineEmits<{ select: [file: File] }>()
const input = ref<HTMLInputElement | null>(null)

const note = computed(() => {
  const d = props.doc
  if (d.status === 'uploading') return `Uploading ${d.fileName}`
  if (d.status === 'uploaded') return props.uploadedNote || `${d.fileName} · ${d.sizeLabel}`
  if (d.status === 'rejected') return d.message
  return props.hint
})

const tone = computed(() => {
  if (props.doc.status === 'uploaded') return 'done'
  if (props.doc.status === 'rejected' || (props.error && props.doc.status === 'empty')) return 'problem'
  return 'plain'
})

function pick() {
  input.value?.click()
}

function onChange(event: Event) {
  const el = event.target as HTMLInputElement
  const file = el.files?.[0]
  el.value = ''
  if (file) emit('select', file)
}
</script>

<template>
  <div
    class="rounded-card border px-3.5 py-3.5 transition-colors sm:px-4 sm:py-[15px]"
    :class="{
      'border-g-100 bg-g-25': tone === 'done',
      'border-danger-solid/30 bg-row-problem': tone === 'problem',
      'border-line bg-surface': tone === 'plain',
    }"
  >
    <div class="flex items-center gap-3 sm:gap-3.5">
      <span
        class="grid size-10 shrink-0 place-items-center self-start rounded-sm sm:self-center"
        :class="{
          'bg-surface text-g-700': tone === 'done',
          'bg-danger-bg text-danger-solid': tone === 'problem',
          'bg-chip text-soft': tone === 'plain',
        }"
      >
        <IconFile :size="18" />
      </span>

      <div class="min-w-0 flex-1">
        <p class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-bold leading-[1.3] text-ink">
          {{ title }}
          <BaseTag
            v-if="optional && doc.status !== 'uploaded'"
            size="sm"
          >
            Optional
          </BaseTag>
        </p>
        <p
          :id="`${id}-note`"
          class="mt-1 text-caption leading-[1.4]"
          :class="doc.status === 'rejected' ? 'text-danger' : 'text-soft'"
        >
          {{ note }}
        </p>
        <BaseProgress
          v-if="doc.status === 'uploading'"
          :value="doc.progress"
          :label="`Uploading ${title}`"
          class="mt-2"
        />
      </div>

      <input
        :id="id"
        ref="input"
        type="file"
        :accept="ACCEPTED_DOCUMENT_EXTENSIONS"
        class="sr-only"
        tabindex="-1"
        :aria-label="`Upload ${title}`"
        @change="onChange"
      >

      <span
        v-if="doc.status === 'uploading'"
        class="w-10 shrink-0 text-right text-label font-semibold text-soft"
        aria-hidden="true"
      >{{ doc.progress }}%</span>

      <div
        v-else-if="doc.status === 'uploaded'"
        class="flex shrink-0 items-center gap-2 sm:gap-5"
      >
        <span class="flex items-center gap-1.5 text-sm font-bold text-success">
          <IconCheckCircleSolid
            :size="20"
            class="text-g-500"
          />
          <span class="hidden sm:inline">Uploaded</span>
          <span class="sr-only sm:hidden">Uploaded</span>
        </span>
        <button
          type="button"
          class="-mx-1.5 rounded-row px-1.5 py-1.5 text-label font-semibold text-soft hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
          :aria-label="`Replace ${title}`"
          @click="pick"
        >
          Replace
        </button>
      </div>

      <BaseButton
        v-else
        :variant="doc.status === 'rejected' ? 'primary' : 'light'"
        size="sm"
        class="shrink-0"
        :aria-label="`${doc.status === 'rejected' ? 'Upload again' : 'Upload'}: ${title}`"
        @click="pick"
      >
        <IconUpload :size="16" />
        <span :class="{ 'hidden sm:inline': doc.status === 'rejected' }">
          {{ doc.status === 'rejected' ? 'Upload again' : 'Upload' }}
        </span>
        <span
          v-if="doc.status === 'rejected'"
          class="sm:hidden"
        >Upload</span>
      </BaseButton>
    </div>

    <p
      v-if="error"
      class="ml-[52px] mt-1.5 text-caption text-danger sm:ml-[54px]"
    >
      {{ error }}
    </p>
  </div>
</template>
