<script setup lang="ts">
definePageMeta({
  layout: 'vendor',
  vendorTitle: 'Business documents',
  vendorParent: { label: 'Settings', to: '/settings' },
})
useSeoMeta({ title: 'Business documents · Koko Market for Business' })

const { rows, loading, loadError, attentionCount, missingCount, retry, uploadDocument, viewDocument } = useBusinessDocuments()

const description = computed(() => {
  if (attentionCount.value) {
    return `${attentionCount.value === 1 ? 'One document needs' : `${attentionCount.value} documents need`} a new copy. Upload ${attentionCount.value === 1 ? 'it' : 'them'} and we'll check again right away.`
  }
  if (missingCount.value) return 'Documents are optional, but they help us approve your business faster.'
  return 'All your documents are uploaded. We\'ll let you know if we need anything else.'
})
</script>

<template>
  <div class="mx-auto w-full max-w-[760px]">
    <SettingsCard
      :description="loading || loadError ? '' : description"
    >
      <p class="mt-1 text-caption leading-[1.45] text-soft">
        PDF, JPG or PNG, up to 10 MB each.
      </p>
      <DocumentsList
        class="mt-5"
        :rows="rows"
        :loading="loading"
        :load-error="loadError"
        @select="uploadDocument"
        @view="viewDocument"
        @retry="retry"
      />
    </SettingsCard>
  </div>
</template>
