/** Seconds-based countdown, e.g. for "Resend in 0:42". */
export function useCountdown(seconds: number) {
  const remaining = ref(seconds)
  let timer: ReturnType<typeof setInterval> | undefined

  function stop() {
    if (timer) clearInterval(timer)
    timer = undefined
  }

  function restart() {
    stop()
    remaining.value = seconds
    timer = setInterval(() => {
      remaining.value = Math.max(0, remaining.value - 1)
      if (remaining.value === 0) stop()
    }, 1000)
  }

  const label = computed(() => {
    const m = Math.floor(remaining.value / 60)
    const s = String(remaining.value % 60).padStart(2, '0')
    return `${m}:${s}`
  })

  onMounted(restart)
  onBeforeUnmount(stop)

  return { remaining, label, done: computed(() => remaining.value === 0), restart }
}
