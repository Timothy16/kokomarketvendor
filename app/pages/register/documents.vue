<script setup lang="ts">
import type { DocumentState } from '~/composables/useRegistration'

definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Business documents · Koko Market for Business' })

const { state, validateDocuments } = useRegistration()
const { options, optionsError, loadFiles, fileFor, upload } = useOnboarding()

/** The documents this country asks for, from the API's document policy. */
const requirements = computed(() => options.data.value?.documentPolicy.requirements ?? [])
const codes = computed(() => requirements.value.map(r => r.code))

const errors = ref<Record<string, string>>({})
const submitted = ref(false)

const uploadedState = (code: string): DocumentState | null => {
  const file = fileFor(code)
  return file ? { status: 'uploaded', fileName: file.fileName, sizeLabel: formatBytes(file.size), progress: 100, message: '' } : null
}

/** Each row's state: an upload in progress here, else the server's latest file, else empty. */
function syncFromServer() {
  for (const code of codes.value) {
    const current = state.value.documents[code]
    if (current?.status === 'uploading') continue
    state.value.documents[code] = uploadedState(code) ?? (current?.status === 'rejected' ? current : emptyDocument())
  }
}

onMounted(async () => {
  await loadFiles()
  syncFromServer()
})
watch(codes, syncFromServer)

watch(() => state.value.documents, () => {
  if (submitted.value) errors.value = validateDocuments(codes.value)
}, { deep: true })

async function onSelect(code: string, file: File) {
  const problem = checkDocumentFile(file)
  const previous = uploadedState(code)
  const { [code]: _, ...rest } = errors.value
  errors.value = rest
  if (problem) {
    showFailure(code, file.name, problem, previous)
    return
  }
  state.value.documents[code] = { status: 'uploading', fileName: file.name, sizeLabel: formatBytes(file.size), progress: 0, message: '' }
  const result = await upload(code, file, (percent) => {
    const doc = state.value.documents[code]
    if (doc) doc.progress = percent
  })
  if (result.ok) {
    state.value.documents[code] = uploadedState(code) ?? emptyDocument()
    return
  }
  if (result.superseded) {
    syncFromServer()
    errors.value = { ...errors.value, [code]: result.message }
    return
  }
  showFailure(code, file.name, result.message, previous)
}

/** A failed replacement keeps showing the earlier upload, with the problem underneath. */
function showFailure(code: string, fileName: string, message: string, previous: DocumentState | null) {
  if (previous) {
    state.value.documents[code] = previous
    errors.value = { ...errors.value, [code]: `${fileName}: ${message}` }
  }
  else {
    state.value.documents[code] = { status: 'rejected', fileName, sizeLabel: '', progress: 0, message }
  }
}

async function onSubmit() {
  submitted.value = true
  errors.value = validateDocuments(codes.value)
  const first = Object.keys(errors.value)[0]
  if (first) {
    document.getElementById(`doc-${rowId(first)}-note`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    return
  }
  await navigateTo('/register/shop')
}

/** "vendor:kra_pin_certificate" → "vendor-kra_pin_certificate", safe in an id. */
const rowId = (code: string) => code.replace(/[^\w-]/g, '-')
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
    <RegisterLoadProblem
      v-if="optionsError"
      :message="optionsError"
      @retry="options.refresh()"
    />
    <RegisterSkeleton
      v-else-if="!options.data.value"
      :rows="4"
      row-class="h-[72px]"
    />
    <div
      v-else
      class="flex flex-col gap-3"
    >
      <RegisterDocumentRow
        v-for="doc in requirements"
        :id="`doc-${rowId(doc.code)}`"
        :key="doc.code"
        :title="doc.label"
        :hint="requirementHint(doc)"
        :optional="!doc.requiredForApproval"
        :doc="state.documents[doc.code] ?? emptyDocument()"
        :error="errors[doc.code]"
        @select="onSelect(doc.code, $event)"
      />
      <p class="text-caption text-soft">
        PDF, JPG or PNG, up to 10 MB each. Files you don't submit are deleted after 30 days.
      </p>
    </div>
  </RegisterShell>
</template>
