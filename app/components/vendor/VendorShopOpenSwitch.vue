<script setup lang="ts">
import type { VendorShop } from '~/composables/useVendorAccount'

/**
 * Top bar "Shop open" switch for the selected live shop (GET …/hours, shared with Settings › Hours).
 * Off pauses it until it's turned back on; on resumes it.
 */
const props = defineProps<{ shop: VendorShop }>()

const { shops } = useVendorAccount()
const { hours, refresh, pause, resume } = useShopHours(() => props.shop)
const { show } = useVendorToast()

const paused = computed(() => hours.value?.availability.state === 'paused')
/** The state being sent, shown straight away. */
const sending = ref<boolean | null>(null)
const open = computed(() => sending.value ?? !paused.value)

// The "Receiving orders" pill reads the shop's open flag.
watch(paused, (value) => {
  const shop = shops.value.find(s => s.id === props.shop.id)
  if (shop) shop.open = !value
}, { immediate: true })

async function onToggle(on: boolean) {
  if (sending.value !== null || !hours.value) return
  sending.value = on
  const result = on ? await resume() : await pause('until_resumed')
  sending.value = null
  if (!result.ok) return show(result.message)
  show(on ? `${props.shop.name} is taking orders again` : `${props.shop.name} is paused`)
}

// A pause can end by itself; ask again when the vendor comes back to the tab.
function onVisible() {
  if (document.visibilityState === 'visible') refresh()
}
onMounted(() => document.addEventListener('visibilitychange', onVisible))
onBeforeUnmount(() => document.removeEventListener('visibilitychange', onVisible))
</script>

<template>
  <span class="flex items-center gap-2.5 rounded-full md:h-[42px] md:border md:border-line md:pl-4 md:pr-1.5">
    <span
      class="hidden size-2 rounded-full md:block"
      :class="open ? 'bg-g-500' : 'bg-faint'"
      aria-hidden="true"
    />
    <span
      class="hidden text-[15px] font-semibold text-ink md:inline"
      aria-hidden="true"
    >{{ open ? 'Shop open' : 'Shop paused' }}</span>
    <BaseSwitch
      :model-value="open"
      label="Shop open"
      :disabled="!hours || sending !== null"
      @update:model-value="onToggle"
    />
  </span>
</template>
