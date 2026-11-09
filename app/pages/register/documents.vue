<script setup lang="ts">
import type { DocumentKey } from '~/composables/useRegistration'

definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Business documents · Koko Market for Business' })

const { state, documentList, validateDocuments } = useRegistration()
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
  await navigateTo('/register/shop')
}
</script>

<!-- Still step 3 (Business) in the stepper: documents belong to the business. -->
<template>
  <RegisterShell
    step="business"
    title="Business documents"
    subtitle="Optional for now. Adding them can speed up your review. You can also add them later from Settings."
    back-to="/register/business"
    @submit="onSubmit"
  >
    <div class="flex flex-col gap-3">
      <RegisterDocumentRow
        v-for="doc in documentList"
        :id="`doc-${doc.key}`"
        :key="doc.key"
        :title="doc.title"
        :hint="doc.hint"
        optional
        :doc="state.documents[doc.key]"
        :error="errors[doc.key]"
        @select="onSelect(doc.key, $event)"
      />
      <p class="text-caption text-soft">
        PDF, JPG or PNG, up to 10 MB each.
      </p>
    </div>
  </RegisterShell>
</template>
