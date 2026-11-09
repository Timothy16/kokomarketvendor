export interface TickerOrder {
  id: string
  amount: string
}

/**
 * Cycles through example orders for the auth panel's notification card.
 * Does nothing for reduced-motion users and pauses while the tab is hidden.
 */
export function useOrderTicker(orders: readonly TickerOrder[], intervalMs = 4500) {
  const index = ref(0)
  /** Number of swaps since mount; 0 means the first order is still showing. */
  const tick = ref(0)
  let timer: ReturnType<typeof setInterval> | undefined

  const current = computed(() => orders[index.value]!)

  function stop() {
    if (timer) clearInterval(timer)
    timer = undefined
  }

  function start() {
    stop()
    timer = setInterval(() => {
      index.value = (index.value + 1) % orders.length
      tick.value++
    }, intervalMs)
  }

  function onVisibilityChange() {
    if (document.hidden) stop()
    else start()
  }

  onMounted(() => {
    if (orders.length < 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    document.addEventListener('visibilitychange', onVisibilityChange)
    start()
  })

  onBeforeUnmount(() => {
    stop()
    document.removeEventListener('visibilitychange', onVisibilityChange)
  })

  return { current, tick }
}
