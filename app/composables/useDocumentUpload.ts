import type { DocumentState } from './useRegistration'

export const ACCEPTED_DOCUMENT_TYPES = ['application/pdf', 'image/jpeg', 'image/png']
export const ACCEPTED_DOCUMENT_EXTENSIONS = '.pdf,.jpg,.jpeg,.png'
export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024

export function formatBytes(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

export function checkDocumentFile(file: File): string {
  if (!ACCEPTED_DOCUMENT_TYPES.includes(file.type)) return 'Use a PDF, JPG or PNG file.'
  if (file.size > MAX_DOCUMENT_BYTES) return 'This file is over 10 MB. Please upload a smaller copy.'
  return ''
}

/**
 * Uploads a document and reports progress into the given state object.
 * The network call is stubbed with simulated progress.
 */
export function useDocumentUpload() {
  const timers = new Set<ReturnType<typeof setInterval>>()
  onBeforeUnmount(() => timers.forEach(clearInterval))

  function upload(target: DocumentState, file: File) {
    const problem = checkDocumentFile(file)
    if (problem) {
      Object.assign(target, { status: 'rejected', fileName: file.name, sizeLabel: '', progress: 0, message: problem })
      return
    }
    Object.assign(target, { status: 'uploading', fileName: file.name, sizeLabel: formatBytes(file.size), progress: 0, message: '' })

    // TODO: connect upload API (e.g. presigned URL + XHR upload with progress events).
    const timer = setInterval(() => {
      target.progress = Math.min(100, target.progress + 8 + Math.round(Math.random() * 10))
      if (target.progress >= 100) {
        clearInterval(timer)
        timers.delete(timer)
        target.status = 'uploaded'
      }
    }, 160)
    timers.add(timer)
  }

  return { upload }
}
