import type { VendorProfile } from '#shared/types/vendor-api'

export type BusinessDocumentState = 'missing' | 'uploading' | 'pending' | 'accepted' | 'replacement'

export interface BusinessDocumentRow {
  /** Upload type, e.g. "vendor:kra_pin_certificate". */
  code: string
  title: string
  hint: string
  state: BusinessDocumentState
  fileName: string
  /** "9 Dec 2026", when uploaded. */
  uploadedOn: string
  /** Why a new copy is needed (replacement requested). */
  reason: string
  progress: number
  /** Last upload or view problem on this row. */
  error: string
}

const dateLabel = (iso: string) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''

/**
 * Business documents after sign-up (Settings → Business documents, and "Documents need attention").
 * Which documents: the country's document policy (onboarding/options).
 * What's on file and its review: GET onboarding/files. Uploads: POST onboarding/files.
 * Pending or accepted documents can only be viewed; missing ones and replacement requests can be uploaded.
 */
export function useBusinessDocuments() {
  const { options, files, loadFiles, upload } = useOnboarding()
  const session = useVendorSession()
  const api = useApi()

  const uploading = ref<Record<string, { fileName: string, progress: number }>>({})
  const errors = ref<Record<string, string>>({})

  const requirements = computed(() => options.data.value?.documentPolicy.requirements ?? [])
  const latest = computed(() => new Map(documentFiles(files.value).map(f => [f.type, f])))

  const rows = computed<BusinessDocumentRow[]>(() => requirements.value.map((r) => {
    const file = latest.value.get(r.code)
    const busy = uploading.value[r.code]
    const state: BusinessDocumentState = busy
      ? 'uploading'
      : !file
          ? 'missing'
          : file.reviewStatus === 'replacement_requested'
            ? 'replacement'
            : file.reviewStatus === 'accepted' ? 'accepted' : 'pending'
    return {
      code: r.code,
      title: r.label,
      hint: requirementHint(r),
      state,
      fileName: busy?.fileName ?? file?.fileName ?? '',
      uploadedOn: dateLabel(file?.uploadedAt ?? ''),
      reason: state === 'replacement' ? file?.reviewReason || REPLACEMENT_FALLBACK : '',
      progress: busy?.progress ?? 0,
      error: errors.value[r.code] ?? '',
    }
  }))

  const loading = computed(() => options.status.value === 'pending' || (options.status.value === 'idle' && !options.data.value))
  const loadError = computed(() => (options.error.value ? apiErrorMessage(options.error.value) : ''))
  const attentionCount = computed(() => rows.value.filter(r => r.state === 'replacement').length)
  const missingCount = computed(() => rows.value.filter(r => r.state === 'missing').length)

  onMounted(() => loadFiles(true))

  function setError(code: string, message: string) {
    const { [code]: _, ...rest } = errors.value
    errors.value = message ? { ...rest, [code]: message } : rest
  }

  async function uploadDocument(code: string, file: File) {
    setError(code, '')
    const problem = checkDocumentFile(file)
    if (problem) {
      setError(code, `${file.name}: ${problem}`)
      return
    }
    uploading.value = { ...uploading.value, [code]: { fileName: file.name, progress: 0 } }
    const result = await upload(code, file, (percent) => {
      const busy = uploading.value[code]
      if (busy) busy.progress = percent
    })
    const { [code]: _, ...rest } = uploading.value
    uploading.value = rest
    if (result.ok) {
      // The account status ("needs action"), dashboard count and the list follow the new file.
      await session.load(true)
      return
    }
    if (result.message === SIGNUP_ENDED) {
      await session.expire()
      return
    }
    // A file already on file stays; the problem shows on the row.
    setError(code, result.superseded ? result.message : `${file.name}: ${result.message}`)
  }

  /**
   * Opens the file in a new tab. Its link expires after a few minutes, so a fresh one is fetched first.
   * The tab is opened straight away (in the click) so the browser doesn't block it as a pop-up.
   */
  async function viewDocument(code: string) {
    setError(code, '')
    const tab = window.open('', '_blank')
    let url = ''
    try {
      const me = await api<VendorProfile>('/vendor/me')
      url = me.businessDocuments?.find(d => d.type === code)?.url ?? ''
    }
    catch {
      // Handled below.
    }
    if (!url) {
      tab?.close()
      setError(code, 'We couldn\'t open this file just now. Please try again.')
      return
    }
    if (tab) {
      tab.opener = null
      tab.location.href = url
    }
    else {
      window.location.assign(url)
    }
  }

  return { rows, loading, loadError, attentionCount, missingCount, retry: () => options.refresh(), uploadDocument, viewDocument }
}
