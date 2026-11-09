/**
 * Tracks whether an image failed to load, so a fallback (initials, a tile) can show instead.
 * Covers the case where the error fires before hydration by also checking the image once mounted.
 * Usage: `const { failed, onError, imageRef } = useImageFallback(() => props.src)`.
 */
export function useImageFallback(src: MaybeRefOrGetter<string>) {
  const failed = ref(false)
  const imageRef = ref<HTMLImageElement | { $el?: HTMLImageElement } | null>(null)

  const element = () => {
    const value = imageRef.value
    return value instanceof HTMLImageElement ? value : value?.$el ?? null
  }

  function check() {
    const img = element()
    if (img?.complete && img.naturalWidth === 0) failed.value = true
  }

  watch(() => toValue(src), () => {
    failed.value = false
    nextTick(check)
  })
  onMounted(check)

  return { failed, imageRef, onError: () => (failed.value = true) }
}
