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
