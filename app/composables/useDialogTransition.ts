/** How long the close animation runs before the dialog is removed (matches `duration-300` on close). */
const CLOSE_MS = 320

// Dialogs can stack (photos modal over the shop drawer): unlock only when the last one closes.
let openCount = 0

/**
 * Animated open/close for a native <dialog> (drawers, modals, sheets).
 * - open: showModal(), then on the next frames `visible` turns true so CSS transitions run.
 * - close (button, overlay, Esc): `visible` turns false, the dialog closes after the animation.
 * - The page behind stops scrolling while it is open.
 * Reduced-motion users get instant changes from the global rule in main.css.
 */
export function useDialogTransition(dialog: Ref<HTMLDialogElement | null>, open: Ref<boolean>) {
  const visible = ref(false)
  let closeTimer: ReturnType<typeof setTimeout> | undefined

  let locked = false
  function lockScroll(lock: boolean) {
    if (lock === locked) return
    locked = lock
    openCount = Math.max(0, openCount + (lock ? 1 : -1))
    document.documentElement.classList.toggle('overflow-hidden', openCount > 0)
  }

  function show() {
    const el = dialog.value
    if (!el) return
    clearTimeout(closeTimer)
    if (!el.open) el.showModal()
    lockScroll(true)
    // Two frames: the first paints the closed state, the second starts the transition.
    requestAnimationFrame(() => requestAnimationFrame(() => (visible.value = true)))
  }

  function hide() {
    const el = dialog.value
    visible.value = false
    clearTimeout(closeTimer)
    closeTimer = setTimeout(() => {
      if (el?.open) el.close()
      lockScroll(false)
    }, CLOSE_MS)
  }

  watch(open, value => (value ? show() : hide()), { flush: 'post' })

  onMounted(() => {
    if (open.value) show()
  })

  onBeforeUnmount(() => {
    clearTimeout(closeTimer)
    lockScroll(false)
  })

  /** Esc fires "cancel": stop the instant close and animate out instead. */
  function onCancel(event: Event) {
    event.preventDefault()
    open.value = false
  }

  return { visible, onCancel }
}
