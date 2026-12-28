<script setup lang="ts">
import type { OrdersBoard } from '#shared/types/vendor-api'
import type { OrderRef } from '~/composables/useOrderDialogs'

/**
 * The order panel and the "New order" pop-up, mounted once in the vendor layout.
 * Every 15 seconds it checks how many orders wait for an answer (the menu badge): the selected live
 * shop's, or every shop's with All shops. An order not seen before pops up with a chime (once the
 * vendor has tapped the page, as browsers require for sound).
 */
const api = useApi()
const { panel: panelOrder, incoming: incomingOrder } = useOrderDialogs()
const { count, seen, arrival, notice } = useNewOrders()
const { isApproved, selectedShop, shops } = useVendorAccount()
const scope = useOrdersScope()

/** Keeps the last order while a dialog animates closed. */
function remembered(order: Ref<OrderRef | null>) {
  const last = ref<OrderRef | null>(order.value)
  watch(order, (value) => {
    if (value) last.value = value
  })
  const open = computed({
    get: () => Boolean(order.value),
    set: (value: boolean) => {
      if (!value) order.value = null
    },
  })
  return { last, open }
}
const panel = remembered(panelOrder)
const incoming = remembered(incomingOrder)

// "View order": open it on the live board.
async function viewOrder(order: OrderRef) {
  await navigateTo('/orders')
  setTimeout(() => (panelOrder.value = order), 320)
}

// ---------- New orders ----------
/** Whose new orders to watch: the selected live shop, or every shop (with All shops, once one is live). */
const watched = computed(() => {
  const s = scope.value
  if (!isApproved.value || !s.path) return null
  const live = s.all ? shops.value.some(shop => shop.status === 'live') : selectedShop.value?.status === 'live'
  return live ? s : null
})
const watchedKey = computed(() => watched.value?.key ?? '')
let lastCount: number | null = null
let checking = false

async function check() {
  const s = watched.value
  if (!s || checking) return
  checking = true
  try {
    // All shops: there's no count endpoint yet, so read the board's New column each time.
    if (s.all) {
      const board = await api<OrdersBoard>(s.path, { query: { type: 'all' } })
      if (s.key !== watchedKey.value) return
      count.value = board.counts.new
      notice(s, board.columns.new)
      return
    }
    const { new: n } = await api<{ new: number }>(`${s.path}/new-count`)
    if (s.key !== watchedKey.value) return
    count.value = n
    // First look at this shop: note what's there. Later: look again when the number goes up.
    const firstLook = !(s.key in seen.value)
    if ((firstLook && n > 0) || (!firstLook && n > (lastCount ?? 0))) {
      const board = await api<OrdersBoard>(s.path, { query: { type: 'all' } })
      if (s.key === watchedKey.value) notice(s, board.columns.new)
    }
    else if (firstLook) notice(s, [])
    lastCount = n
  }
  catch {
    // Try again on the next check.
  }
  finally {
    checking = false
  }
}

// A different shop (or All shops): close its orders and start again.
watch([() => scope.value.key, watchedKey], () => {
  panelOrder.value = null
  incomingOrder.value = null
  count.value = null
  lastCount = null
  check()
})

usePoll(check, NEW_COUNT_POLL_MS)

let audio: AudioContext | null = null
function unlockAudio() {
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') audio.resume()
  }
  catch {
    audio = null
  }
}
/** Two short notes. Silent if the browser hasn't allowed sound yet. */
function chime() {
  if (!audio || audio.state !== 'running') return
  const t = audio.currentTime
  for (const [i, freq] of [880, 1320].entries()) {
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.type = 'sine'
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.0001, t + i * 0.18)
    gain.gain.exponentialRampToValueAtTime(0.25, t + i * 0.18 + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.18 + 0.4)
    osc.connect(gain).connect(audio.destination)
    osc.start(t + i * 0.18)
    osc.stop(t + i * 0.18 + 0.45)
  }
}

watch(arrival, (value) => {
  if (!value || value.key !== watchedKey.value) return
  chime()
  if (!incomingOrder.value) incomingOrder.value = value.order
})

onMounted(() => {
  window.addEventListener('pointerdown', unlockAudio, { once: true })
  window.addEventListener('keydown', unlockAudio, { once: true })
  check()
})
</script>

<template>
  <div>
    <OrdersDrawer
      v-model:open="panel.open.value"
      :order="panel.last.value"
    />
    <OrdersNewModal
      v-model:open="incoming.open.value"
      :order="incoming.last.value"
      @view="viewOrder"
    />
  </div>
</template>
