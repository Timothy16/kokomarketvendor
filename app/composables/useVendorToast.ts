let hideTimer: ReturnType<typeof setTimeout> | undefined

/** Short message at the bottom of the vendor app ("Profile saved", "Coming soon…"). Rendered by VendorToast. */
export function useVendorToast() {
  const message = useState('vendor-toast', () => '')

  function show(text: string, ms = 3200) {
    message.value = text
    clearTimeout(hideTimer)
    hideTimer = setTimeout(() => (message.value = ''), ms)
  }

  const comingSoon = (what: string) => show(`${what}: coming soon.`)

  return { message, show, comingSoon }
}
