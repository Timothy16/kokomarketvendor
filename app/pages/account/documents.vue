<script setup lang="ts">
definePageMeta({ layout: 'account-status' })
useSeoMeta({ title: 'Documents need attention · Koko Market for Business' })

// Opened from the overview when a document has a replacement requested.
const { rows, loading, loadError, attentionCount, retry, uploadDocument, viewDocument } = useBusinessDocuments()

const bannerTitle = computed(() =>
  `${attentionCount.value} ${attentionCount.value === 1 ? 'document needs' : 'documents need'} your attention`,
)
const bannerText = computed(() =>
  `Upload ${attentionCount.value === 1 ? 'a new copy' : 'new copies'} and we'll continue checking right away.`,
)
</script>

<template>
  <div class="mx-auto w-full max-w-status">
    <AccountAlertBanner
      v-if="attentionCount"
      class="mb-4"
      :title="bannerTitle"
      :description="bannerText"
    />

    <AccountPanel title="Documents">
      <template #tag>
        <BaseTag
          v-if="!loading && !loadError"
          :tone="attentionCount ? 'warning' : 'success'"
        >
          {{ attentionCount ? 'Needs action' : 'In review' }}
        </BaseTag>
      </template>
      <DocumentsList
        class="mt-5 md:mb-2"
        :rows="rows"
        :loading="loading"
        :load-error="loadError"
        @select="uploadDocument"
        @view="viewDocument"
        @retry="retry"
      />
      <BaseButton
        v-if="!loading && !loadError && !attentionCount"
        to="/dashboard"
        block
        class="mt-5"
      >
        Back to overview
      </BaseButton>
    </AccountPanel>
  </div>
</template>
