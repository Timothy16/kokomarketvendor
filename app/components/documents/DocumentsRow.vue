<script setup lang="ts">
import type { BusinessDocumentRow } from '~/composables/useBusinessDocuments'
import { ACCEPTED_DOCUMENT_EXTENSIONS } from '~/composables/useDocumentUpload'

/**
 * One business document after sign-up.
 * In review / Accepted: file name, date and View. Needs a new file: the reason and Upload.
 * Not uploaded: hint, "Optional" and Upload.
 */
const props = defineProps<{ doc: BusinessDocumentRow }>()
const emit = defineEmits<{ select: [file: File], view: [] }>()

const input = ref<HTMLInputElement | null>(null)
const inputId = useId()

const TAGS = {
  missing: { label: 'Optional', tone: 'neutral' },
  uploading: { label: 'Uploading', tone: 'brand' },
  pending: { label: 'In review', tone: 'warning' },
  accepted: { label: 'Accepted', tone: 'success' },
  replacement: { label: 'Needs a new file', tone: 'danger' },
} as const

const tag = computed(() => TAGS[props.doc.state])
const onFile = computed(() => props.doc.state === 'pending' || props.doc.state === 'accepted')
const canUpload = computed(() => props.doc.state === 'missing' || props.doc.state === 'replacement')

function onChange(event: Event) {
  const el = event.target as HTMLInputElement
  const file = el.files?.[0]
  el.value = ''
  if (file) emit('select', file)
}
</script>

<template>
  <li
    class="rounded-card border px-3.5 py-3.5 transition-colors sm:px-4 sm:py-4"
    :class="{
      'border-danger-solid/30 bg-row-problem': doc.state === 'replacement',
      'border-g-100 bg-g-25': doc.state === 'accepted',
      'border-line bg-surface': doc.state !== 'replacement' && doc.state !== 'accepted',
    }"
  >
    <!-- Phones: the button wraps under the text so names and reasons get the full width. -->
    <div class="flex flex-wrap items-start gap-x-3 gap-y-3 sm:flex-nowrap sm:items-center sm:gap-x-3.5">
      <span
        class="grid size-10 shrink-0 place-items-center rounded-sm"
        :class="{
          'bg-danger-bg text-danger-solid': doc.state === 'replacement',
          'bg-surface text-g-700': doc.state === 'accepted',
          'bg-g-50 text-g-700': doc.state === 'pending' || doc.state === 'uploading',
          'bg-chip text-soft': doc.state === 'missing',
        }"
        aria-hidden="true"
      >
        <IconFile :size="18" />
      </span>

      <div class="min-w-0 flex-1 basis-[calc(100%-52px)] sm:basis-0">
        <p class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-bold leading-[1.3] text-ink">
          {{ doc.title }}
          <BaseTag
            :tone="tag.tone"
            size="sm"
          >
            {{ tag.label }}
          </BaseTag>
        </p>

        <p
          v-if="doc.state === 'uploading'"
          class="mt-1 truncate text-caption leading-[1.4] text-soft"
        >
          Uploading {{ doc.fileName }}
        </p>
        <p
          v-else-if="onFile"
          class="mt-1 flex min-w-0 text-caption leading-[1.4] text-soft"
        >
          <span class="truncate">{{ doc.fileName }}</span>
          <span
            v-if="doc.uploadedOn"
            class="shrink-0 whitespace-nowrap"
          >&nbsp;· {{ doc.uploadedOn }}</span>
        </p>
        <p
          v-else-if="doc.state === 'replacement'"
          class="mt-1 text-caption leading-[1.4] text-danger"
        >
          {{ doc.reason }}
        </p>
        <p
          v-else
          class="mt-1 text-caption leading-[1.4] text-soft"
        >
          {{ doc.hint || 'Not uploaded yet' }}
        </p>

        <BaseProgress
          v-if="doc.state === 'uploading'"
          :value="doc.progress"
          :label="`Uploading ${doc.title}`"
          class="mt-2"
        />
      </div>

      <input
        :id="inputId"
        ref="input"
        type="file"
        :accept="ACCEPTED_DOCUMENT_EXTENSIONS"
        class="sr-only"
        tabindex="-1"
        :aria-label="`Upload ${doc.title}`"
        @change="onChange"
      >

      <span
        v-if="doc.state === 'uploading'"
        class="hidden w-10 shrink-0 self-center text-right text-label font-semibold text-soft sm:block"
        aria-hidden="true"
      >{{ doc.progress }}%</span>

      <BaseButton
        v-else-if="onFile"
        variant="secondary"
        size="sm"
        class="ml-[52px] shrink-0 self-center sm:ml-0"
        :aria-label="`View ${doc.title}`"
        @click="emit('view')"
      >
        <IconEye :size="16" />
        View
      </BaseButton>

      <BaseButton
        v-else-if="canUpload"
        variant="light"
        size="sm"
        class="ml-[52px] shrink-0 self-center sm:ml-0"
        :aria-label="`${doc.state === 'replacement' ? 'Upload a new copy of' : 'Upload'} ${doc.title}`"
        @click="input?.click()"
      >
        <IconUpload :size="16" />
        {{ doc.state === 'replacement' ? 'Upload new file' : 'Upload' }}
      </BaseButton>
    </div>

    <p
      v-if="doc.error"
      class="ml-[52px] mt-1.5 text-caption text-danger sm:ml-[54px]"
      role="alert"
    >
      {{ doc.error }}
    </p>
  </li>
</template>
