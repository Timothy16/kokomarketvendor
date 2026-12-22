import type {
  DocumentRequirement,
  OnboardingFile,
  OnboardingOptions,
  OnboardingSubmission,
  OnboardingSubmitted,
} from '#shared/types/vendor-api'

/** Shops are in Kenya for now (payouts can still go to a Nigerian bank). */
export const ONBOARDING_COUNTRY = 'KE'
export const ONBOARDING_MARKET = 'KE'

export type UploadResult = { ok: true, file: OnboardingFile } | { ok: false, message: string, superseded?: boolean }

/** Sign-up calls that fail because the sign-up cookie is gone. */
export const SIGNUP_ENDED = 'Your sign-up session has ended. Log in to carry on, or start again.'

/**
 * Sign-up data from the API: the options (categories, areas, documents, payout choices),
 * uploaded files, and the final submit. All of it needs the koko_vendor_signup cookie (or a login).
 */
export function useOnboarding() {
  const api = useApi()
  const nuxtApp = useNuxtApp()

  const options = useAsyncData(
    'onboarding-options',
    () => api<OnboardingOptions>('/vendor/onboarding/options', { query: { country: ONBOARDING_COUNTRY, market: ONBOARDING_MARKET } }),
    {
      server: false,
      lazy: true,
      // Loaded once per visit; every step shares it.
      getCachedData: key => nuxtApp.payload.data[key] ?? nuxtApp.static.data[key],
    },
  )

  const optionsError = computed(() => {
    const error = options.error.value
    if (!error) return ''
    return apiStatus(error) === 401 ? SIGNUP_ENDED : apiErrorMessage(error)
  })

  async function submit(body: OnboardingSubmission) {
    try {
      const data = await api<OnboardingSubmitted>('/vendor/onboarding/submit', { method: 'POST', body })
      return { ok: true as const, data }
    }
    catch (error) {
      const status = apiStatus(error)
      const message = status === 401
        ? SIGNUP_ENDED
        : status === 409
          ? (apiProblem(error).detail || 'Something changed since you started. Reload the page, check your details and submit again.')
          : apiErrorMessage(error)
      return { ok: false as const, message }
    }
  }

  return { options, optionsError, ...useOnboardingFiles(), submit }
}

/**
 * Files the vendor has uploaded (documents, shop logo and cover): list and upload.
 * Separate from useOnboarding so the session can load them without the options call.
 */
export function useOnboardingFiles() {
  const api = useApi()

  const files = useState<OnboardingFile[]>('onboarding-files', () => [])
  const filesLoaded = useState('onboarding-files-loaded', () => false)

  /** Files already uploaded (after a refresh, or coming back to a step). */
  async function loadFiles(force = false) {
    if (filesLoaded.value && !force) return files.value
    try {
      files.value = (await api<{ files: OnboardingFile[] }>('/vendor/onboarding/files')).files
      filesLoaded.value = true
    }
    catch {
      // Not fatal: the pickers just start empty.
    }
    return files.value
  }

  /** The latest upload of a type for the sign-up country. */
  function fileFor(type: string) {
    return files.value
      .filter(f => f.type === type && f.country === ONBOARDING_COUNTRY)
      .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))[0] ?? null
  }

  /**
   * Uploads one file as soon as it's picked (multipart: type, country, file), with progress.
   * Uploading the same type again replaces the earlier file.
   */
  function upload(type: string, file: File, onProgress?: (percent: number) => void): Promise<UploadResult> {
    return new Promise((resolve) => {
      const form = new FormData()
      form.append('type', type)
      form.append('country', ONBOARDING_COUNTRY)
      form.append('file', file)

      const xhr = new XMLHttpRequest()
      xhr.open('POST', '/api/v1/vendor/onboarding/files')
      xhr.withCredentials = true // credentials: 'include'
      xhr.responseType = 'json'
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) onProgress?.(Math.min(99, Math.round((event.loaded / event.total) * 100)))
      }
      xhr.onerror = () => resolve({ ok: false, message: 'The upload didn\'t go through. Check your connection and try again.' })
      xhr.onload = () => {
        const body = xhr.response as (OnboardingFile & { code?: string, detail?: string }) | null
        if (xhr.status >= 200 && xhr.status < 300 && body) {
          files.value = [...files.value.filter(f => !(f.type === body.type && f.country === body.country)), body]
          onProgress?.(100)
          resolve({ ok: true, file: body })
          return
        }
        if (body?.code === 'ONBOARDING_UPLOAD_SUPERSEDED') {
          loadFiles(true)
          resolve({ ok: false, superseded: true, message: 'A newer copy of this file was uploaded. We\'ve refreshed the list.' })
          return
        }
        const message = xhr.status === 401
          ? SIGNUP_ENDED
          : xhr.status === 409
            ? (body?.detail || 'This file can\'t be added right now. Reload the page and try again.')
            : xhr.status === 413
              ? 'This file is over 10 MB. Please upload a smaller copy.'
              : xhr.status === 415 || xhr.status === 400 || xhr.status === 422
                ? (body?.detail || 'We couldn\'t read this file. Use a PDF, JPG or PNG.')
                : 'The upload didn\'t go through. Please try again.'
        resolve({ ok: false, message })
      }
      xhr.send(form)
    })
  }

  /** Signed out: forget this vendor's files. */
  function clearFiles() {
    files.value = []
    filesLoaded.value = false
  }

  return { files, loadFiles, fileFor, upload, clearFiles }
}

/** Requirement help text, from the document kind. */
export const requirementHint = (r: DocumentRequirement) => DOCUMENT_HINTS[r.kind] ?? ''

/** "LIVE" categories can be picked, "COMING_SOON" show greyed out, "HIDDEN" aren't shown. */
export const visibleCategories = (options: OnboardingOptions | null | undefined) =>
  (options?.categories ?? []).filter(c => c.status === 'LIVE' || c.status === 'COMING_SOON')
