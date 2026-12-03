<script setup lang="ts">
import type { Order } from '~/composables/useOrders'

/**
 * All order pop-ups and the order panel, mounted once in the vendor layout.
 * A new order opens "New order" by itself on any page, with a chime (once the vendor has tapped the page,
 * as browsers require for sound).
 */
const { find, orders, scheduleSampleArrival } = useOrders()
const { panelId, incomingId, declineId, changeId, swap, deliveredId } = useOrderDialogs()
const { isApproved, shops } = useVendorAccount()

/** Keeps the last order while a dialog animates closed. */
function remembered(id: Ref<string | null>) {
  const last = ref<Order | null>(null)
  watch(id, (value) => {
    if (value) last.value = find(value) ?? null
  }, { immediate: true })
  const open = computed({
    get: () => Boolean(id.value),
    set: (value: boolean) => {
      if (!value) id.value = null
    },
  })
  return { last, open }
}

const panel = remembered(panelId)
const incoming = remembered(incomingId)
const declining = remembered(declineId)
const changing = remembered(changeId)
const delivering = remembered(deliveredId)

const swapOrderId = computed({
  get: () => swap.value?.orderId ?? null,
  set: (value: string | null) => {
    if (!value) swap.value = null
  },
})
const swapping = remembered(swapOrderId)
const swapLineId = ref<string | null>(null)
watch(swap, (value) => {
  if (value) swapLineId.value = value.lineId
})

// Decline from the New order pop-up: open Decline once the pop-up has closed.
function declineFromIncoming(id: string) {
  setTimeout(() => (declineId.value = id), 320)
}

// ---------- New orders: pop up by themselves, with a chime ----------
/** Orders already on screen when the app loaded don't pop up; ones that arrive later do. */
const seen = useState<string[]>('orders-seen', () => orders.value.filter(o => o.status === 'new').map(o => o.id))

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

const liveShop = computed(() => shops.value.some(s => s.status === 'live'))

onMounted(() => {
  window.addEventListener('pointerdown', unlockAudio, { once: true })
  window.addEventListener('keydown', unlockAudio, { once: true })
  if (isApproved.value && liveShop.value) scheduleSampleArrival()

  watch(() => orders.value.filter(o => o.status === 'new').map(o => o.id), (ids) => {
    const fresh = ids.filter(id => !seen.value.includes(id))
    if (!fresh.length || !isApproved.value) return
    seen.value = [...seen.value, ...fresh]
    chime()
    if (!incomingId.value) incomingId.value = fresh[0]!
  })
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
      @decline="declineFromIncoming"
    />
    <OrdersDeclineModal
      v-model:open="declining.open.value"
      :order="declining.last.value"
    />
    <OrdersChangeModal
      v-model:open="changing.open.value"
      :order="changing.last.value"
    />
    <OrdersSwapModal
      v-model:open="swapping.open.value"
      :order="swapping.last.value"
      :line-id="swapLineId"
    />
    <OrdersDeliveredModal
      v-model:open="delivering.open.value"
      :order="delivering.last.value"
    />
  </div>
</template>
