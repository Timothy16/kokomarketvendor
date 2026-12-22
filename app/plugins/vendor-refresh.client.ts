/** Keeps the vendor's data fresh: after each page change, and when the vendor comes back to the tab. */
export default defineNuxtPlugin(() => {
  const session = useVendorSession()

  useRouter().afterEach(() => session.refresh())

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') session.refresh()
  })
})
