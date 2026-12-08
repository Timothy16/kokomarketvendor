/**
 * Keeps the sign-up answers in this browser tab, so a refresh mid sign-up doesn't empty the forms.
 * Restored after hydration (the server render can't see sessionStorage), saved on every change.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const { state, save, restore } = useRegistration()
  let started = false
  nuxtApp.hook('app:suspense:resolve', () => {
    if (started) return
    started = true
    restore()
    watch(state, save, { deep: true })
  })
})
