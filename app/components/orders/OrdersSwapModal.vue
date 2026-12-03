<script setup lang="ts">
import type { Order } from '~/composables/useOrders'

/** "Item out of stock": suggest a replacement from the shop's groceries, or remove the item and refund. */
const props = defineProps<{ order: Order | null, lineId: string | null }>()
const open = defineModel<boolean>('open', { default: false })

const { sendSwap, removeLine } = useOrders()
const { shops, firstShop } = useVendorAccount()
const shop = computed(() => shops.value.find(s => s.id === props.order?.shopId) ?? firstShop.value)
const { items } = useMenu(shop)

const line = computed(() => props.order?.lines.find(l => l.id === props.lineId) ?? null)

/** Every grocery pack in stock, except the one that ran out. */
const candidates = computed(() => items.value
  .filter(i => i.kind === 'grocery' && i.on)
  .flatMap(i => i.packs.filter(p => p.inStock).map(p => ({ id: p.id, name: `${i.name} · ${p.size}`, price: p.price })))
  .filter(c => c.name !== line.value?.name))

const query = ref('')
const picked = ref('')
watch(open, (value) => {
  if (!value) return
  query.value = (line.value?.name.split(' · ')[0] ?? '').toLowerCase()
  picked.value = ''
})

const matches = computed(() => {
  const words = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return candidates.value.filter(c => words.every(w => c.name.toLowerCase().includes(w)))
})
watch(matches, (list) => {
  if (!list.some(c => c.id === picked.value)) picked.value = list[0]?.id ?? ''
}, { immediate: true })
const choice = computed(() => candidates.value.find(c => c.id === picked.value) ?? null)

function onSend() {
  if (!props.order || !line.value || !choice.value) return
  sendSwap(props.order.id, line.value.id, { name: choice.value.name, price: choice.value.price })
  open.value = false
}
function onRemove() {
  if (!props.order || !line.value) return
  removeLine(props.order.id, line.value.id)
  open.value = false
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    title="Item out of stock"
    :description="`Order ${order?.id ?? ''} · Suggest a swap. The customer has 10 minutes to approve.`"
  >
    <div
      v-if="line"
      class="grid grid-cols-1 items-center gap-2 sm:grid-cols-[1fr_auto_1fr] sm:gap-3"
    >
      <div class="flex items-center gap-3 rounded-card border border-line p-3.5">
        <MenuThumb
          kind="grocery"
          class="size-12 rounded-sm"
        />
        <p class="min-w-0">
          <span class="block text-overline uppercase text-faint">Out of stock</span>
          <span class="block truncate font-bold text-ink">{{ line.name }}</span>
          <span class="block text-sm text-soft">{{ formatKsh(lineUnit(line)) }}</span>
        </p>
      </div>
      <IconArrowRight class="mx-auto rotate-90 text-soft sm:rotate-0" />
      <div
        class="flex items-center gap-3 rounded-card border p-3.5"
        :class="choice ? 'border-[1.5px] border-g-500 bg-g-25' : 'border-dashed border-field'"
      >
        <MenuThumb
          kind="grocery"
          class="size-12 rounded-sm"
        />
        <p class="min-w-0">
          <span class="block text-overline uppercase text-g-700">Swap with</span>
          <span class="block truncate font-bold text-ink">{{ choice?.name ?? 'Pick below' }}</span>
          <span
            v-if="choice"
            class="block text-sm text-soft"
          >{{ formatKsh(choice.price) }}</span>
        </p>
      </div>
    </div>

    <p
      id="swap-pick-label"
      class="mb-[7px] mt-5 text-label leading-[normal] text-ink"
    >
      Pick a replacement
    </p>
    <div class="overflow-hidden rounded-card border border-line">
      <div class="relative border-b border-line">
        <label
          for="swap-search"
          class="sr-only"
        >Search your groceries</label>
        <IconSearch class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-soft" />
        <input
          id="swap-search"
          v-model="query"
          type="search"
          autocomplete="off"
          placeholder="Search your groceries"
          class="block h-12 w-full bg-surface pl-11 pr-4 text-base text-ink outline-none placeholder:text-placeholder focus-visible:bg-g-25 sm:text-[15px]"
        >
      </div>
      <ul
        class="max-h-[220px] overflow-y-auto"
        role="radiogroup"
        aria-labelledby="swap-pick-label"
      >
        <li
          v-for="c in matches"
          :key="c.id"
          class="border-b border-line last:border-0"
        >
          <label
            class="flex min-h-[56px] cursor-pointer items-center gap-3 px-4 py-2 transition-colors has-[:focus-visible]:bg-g-25"
            :class="{ 'bg-g-25': picked === c.id }"
          >
            <MenuThumb
              kind="grocery"
              class="size-9 rounded-sm"
            />
            <span class="min-w-0 flex-1 text-[15px] font-semibold text-ink">{{ c.name }}</span>
            <span class="shrink-0 text-sm text-soft">{{ formatKsh(c.price) }}</span>
            <input
              v-model="picked"
              type="radio"
              name="swap-pick"
              :value="c.id"
              class="size-5 shrink-0 cursor-pointer accent-g-500"
            >
          </label>
        </li>
        <li
          v-if="!matches.length"
          class="px-4 py-4 text-[15px] text-soft"
        >
          Nothing matches. Try another word.
        </li>
      </ul>
    </div>

    <p class="mb-4 mt-4 flex items-start gap-2 text-sm leading-[1.5] text-soft">
      <IconInfo class="mt-0.5 shrink-0" />
      If it costs less, the customer gets the difference back. If it costs more, they approve the new total.
    </p>

    <template #footer>
      <BaseButton
        variant="secondary"
        class="flex-1 max-sm:px-3"
        @click="onRemove"
      >
        <span class="sm:hidden">Remove & refund</span>
        <span class="hidden sm:inline">Remove item and refund</span>
      </BaseButton>
      <BaseButton
        class="flex-1 max-sm:px-3"
        :disabled="!choice"
        @click="onSend"
      >
        <span class="sm:hidden">Send swap</span>
        <span class="hidden sm:inline">Send swap to customer</span>
      </BaseButton>
    </template>
  </BaseModal>
</template>
