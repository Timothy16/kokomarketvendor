<script setup lang="ts">
import type { BusinessDocumentRow } from '~/composables/useBusinessDocuments'

/** The business documents list, with loading and "couldn't load" states. */
defineProps<{
  rows: BusinessDocumentRow[]
  loading: boolean
  loadError: string
}>()

const emit = defineEmits<{
  select: [code: string, file: File]
  view: [code: string]
  retry: []
}>()
</script>

<template>
  <div>
    <div
      v-if="loadError"
      class="rounded-card border border-danger-solid/30 bg-row-problem p-4 sm:px-5"
      role="alert"
    >
      <p class="text-[15px] font-bold leading-[1.35] text-ink">
        We couldn't load your documents
      </p>
      <p class="mt-1 text-caption leading-[1.45] text-soft">
        {{ loadError }}
      </p>
      <BaseButton
        size="sm"
        variant="secondary"
        class="mt-3.5"
        @click="emit('retry')"
      >
        Try again
      </BaseButton>
    </div>

    <ul
      v-else-if="loading"
      class="flex flex-col gap-2.5"
      aria-busy="true"
      aria-label="Loading documents"
    >
      <li
        v-for="n in 4"
        :key="n"
        class="flex items-center gap-3 rounded-card border border-line px-3.5 py-3.5 sm:px-4 sm:py-4"
      >
        <span class="size-10 shrink-0 animate-pulse rounded-sm bg-chip" />
        <span class="flex-1">
          <span class="block h-3.5 w-2/3 animate-pulse rounded-full bg-chip" />
          <span class="mt-2 block h-3 w-1/3 animate-pulse rounded-full bg-chip" />
        </span>
      </li>
    </ul>

    <ul
      v-else
      class="flex flex-col gap-2.5"
    >
      <DocumentsRow
        v-for="doc in rows"
        :key="doc.code"
        :doc="doc"
        @select="emit('select', doc.code, $event)"
        @view="emit('view', doc.code)"
      />
    </ul>
  </div>
</template>
