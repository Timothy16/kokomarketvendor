<script setup lang="ts">
import type { DocumentKey } from '~/composables/useRegistration'

definePageMeta({ layout: 'account-status' })
useSeoMeta({ title: 'Documents need attention · Koko Market for Business' })

const { account } = useVendorAccount()
const { upload } = useDocumentUpload()

type AccountDocKey = Exclude<DocumentKey, 'permit'>
const docs = computed(() =>
  DOCUMENTS.filter((d): d is typeof d & { key: AccountDocKey } => d.key in account.value.documents),
)

const attentionCount = computed(() =>
  Object.values(account.value.documents).filter(d => d.status === 'rejected').length,
)

const bannerTitle = computed(() =>
  `${attentionCount.value} ${attentionCount.value === 1 ? 'document needs' : 'documents need'} your attention`,
)
const bannerText = computed(() =>
  `Upload ${attentionCount.value === 1 ? 'it' : 'them'} again and we'll continue checking right away.`,
)

function onSelect(key: AccountDocKey, file: File) {
  // TODO: connect API: re-check the replaced document after upload.
  upload(account.value.documents[key], file)
}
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
        <BaseTag :tone="attentionCount ? 'warning' : 'success'">
          {{ attentionCount ? 'Needs action' : 'In review' }}
        </BaseTag>
      </template>
      <div class="mt-5 flex flex-col gap-2.5 md:mb-2">
        <RegisterDocumentRow
          v-for="doc in docs"
          :id="`account-doc-${doc.key}`"
          :key="doc.key"
          :title="doc.title"
          :hint="doc.hint"
          :required="doc.required('restaurant') && account.documents[doc.key].status !== 'rejected'"
          :doc="account.documents[doc.key]"
          uploaded-note="Checked"
          @select="onSelect(doc.key, $event)"
        />
      </div>
    </AccountPanel>
  </div>
</template>
