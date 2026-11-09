<script setup lang="ts">
import type { DocumentKey } from '~/composables/useRegistration'

definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Upload your documents · Koko Market for Business' })

const { state, isDocumentRequired, validateDocuments } = useRegistration()
const { upload } = useDocumentUpload()

const errors = ref<Record<string, string>>({})
const submitted = ref(false)

watch(() => state.value.documents, () => {
  if (submitted.value) errors.value = validateDocuments()
}, { deep: true })

function onSelect(key: DocumentKey, file: File) {
  upload(state.value.documents[key], file)
}

async function onSubmit() {
  submitted.value = true
  errors.value = validateDocuments()
  const first = Object.keys(errors.value)[0]
  if (first) {
    document.getElementById(`doc-${first}-note`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    return
  }
  await navigateTo('/register/payout')
}
</script>

<template>
  <RegisterShell
    step="documents"
    title="Upload your documents"
    subtitle="We check these before your store goes live. PDF, JPG or PNG, up to 10 MB each."
    back-to="/register/business"
    @submit="onSubmit"
  >
    <div class="flex flex-col gap-2.5">
      <RegisterDocumentRow
        v-for="doc in DOCUMENTS"
        :id="`doc-${doc.key}`"
        :key="doc.key"
        :title="doc.title"
        :hint="doc.hint"
        :required="isDocumentRequired(doc.key)"
        :doc="state.documents[doc.key]"
        :error="errors[doc.key]"
        @select="onSelect(doc.key, $event)"
      />
    </div>
  </RegisterShell>
</template>
