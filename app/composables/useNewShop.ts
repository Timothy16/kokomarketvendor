import type { CreateShopBody, OnboardingFile, OnboardingSubmitted, ShopImageType } from '#shared/types/vendor-api'

/** "Add a shop": logo/cover uploads (POST /vendor/new-shop/files) and creating the shop (POST /vendor/shops). */
export function useNewShop() {
  const api = useApi()

  /** Uploads a logo or cover; the returned fileId goes in the new shop's fileIds. */
  async function uploadImage(type: ShopImageType, file: File) {
    const form = new FormData()
    form.append('type', type)
    form.append('file', file)
    try {
      const uploaded = await api<OnboardingFile>('/vendor/new-shop/files', { method: 'POST', body: form })
      return { ok: true as const, fileId: uploaded.fileId }
    }
    catch (error) {
      const status = apiStatus(error)
      const message = status === 413
        ? 'This image is over 10 MB. Please use a smaller one.'
        : status === 400 || status === 415 || status === 422
          ? (apiProblem(error).detail || 'Use a JPG or PNG image.')
          : apiErrorMessage(error)
      return { ok: false as const, message }
    }
  }

  /** The new shop goes to review: the answer's status is "pending". */
  async function create(body: CreateShopBody) {
    try {
      return { ok: true as const, data: await api<OnboardingSubmitted>('/vendor/shops', { method: 'POST', body }) }
    }
    catch (error) {
      return { ok: false as const, message: apiErrorMessage(error) }
    }
  }

  return { uploadImage, create }
}
