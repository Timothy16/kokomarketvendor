<script setup lang="ts">
import type { Order } from '~/composables/useOrders'

/** "Decline order?": a reason; for sold-out items, tick them to switch them off on the menu for today. */
const props = defineProps<{ order: Order | null }>()
const open = defineModel<boolean>('open', { default: false })

const { decline } = useOrders()
const { shops, firstShop } = useVendorAccount()
const shop = computed(() => shops.value.find(s => s.id === props.order?.shopId) ?? firstShop.value)
const { items, setItemOn } = useMenu(shop)

const SOLD_OUT = 'An item is sold out'
const reasons = computed(() => {
  const list = ['Too busy right now', SOLD_OUT, 'Closing soon']
  if (props.order?.fulfilment === 'Delivery') list.push(`Can't deliver to ${props.order.area}`)
  return list
})

const reason = ref('')
const soldOut = ref<string[]>([])
const error = ref('')

/** Everything in the order, including choices (a soup can run out on its own). */
const things = computed(() => {
  const names = new Set<string>()
  for (const l of props.order?.lines ?? []) {
    if (l.qty === 0) continue
    names.add(l.name)
    for (const x of l.options) names.add(x.name)
  }
  return [...names]
})

watch(open, (value) => {
  if (!value) return
  reason.value = ''
  soldOut.value = []
  error.value = ''
})

function toggle(name: string) {
  soldOut.value = soldOut.value.includes(name) ? soldOut.value.filter(n => n !== name) : [...soldOut.value, name]
}

/** The menu item a name refers to ("Egusi soup" → Egusi). */
function menuItemFor(name: string) {
  const n = name.toLowerCase()
  return items.value.find((i) => {
    const m = i.name.toLowerCase()
    return m === n || n.startsWith(`${m} `)
  })
}

function onDecline() {
  if (!props.order) return
  if (!reason.value) {
    error.value = 'Pick a reason. The customer sees it.'
    return
  }
  if (reason.value === SOLD_OUT && !soldOut.value.length) {
    error.value = 'Tick what\'s sold out.'
    return
  }
  let hidden = 0
  if (reason.value === SOLD_OUT) {
    // TODO: connect API: switch these items off for today.
    for (const name of soldOut.value) {
      const item = menuItemFor(name)
      if (item?.on) {
        setItemOn(item.id, false)
        hidden++
      }
    }
  }
  decline(props.order.id, reason.value, hidden)
  open.value = false
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="`Decline order ${order?.id ?? ''}?`"
    description="The customer gets a full refund straight away. Declining often can pause your shop."
  >
    <template #icon>
      <span
        class="mb-4 ml-2 mt-2 grid size-14 place-items-center rounded-full bg-danger-bg text-danger-solid ring-8 ring-danger-bg/50 sm:size-16"
        aria-hidden="true"
      >
        <IconX :size="28" />
      </span>
    </template>

    <fieldset>
      <legend class="sr-only">
        Reason
      </legend>
      <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
        <RegisterRadioCard
          v-for="r in reasons"
          :key="r"
          v-model="reason"
          name="decline-reason"
          :value="r"
          class="py-3.5 sm:items-start"
        >
          <span
            class="text-[15px] font-semibold"
            :class="reason === r ? 'text-g-700' : 'text-ink'"
          >{{ r }}</span>
        </RegisterRadioCard>
      </div>
    </fieldset>

    <div
      v-if="reason === SOLD_OUT"
      class="mt-5"
    >
      <p
        id="sold-out-label"
        class="mb-[7px] text-label leading-[normal] text-ink"
      >
        Which items are sold out?
      </p>
      <ul
        class="rounded-card border border-line px-3.5 sm:px-4"
        aria-labelledby="sold-out-label"
      >
        <li
          v-for="name in things"
          :key="name"
          class="border-b border-line last:border-0"
        >
          <label class="flex min-h-[50px] cursor-pointer items-center gap-3 py-2">
            <span class="relative grid size-5 shrink-0 place-items-center">
              <input
                type="checkbox"
                :checked="soldOut.includes(name)"
                class="peer absolute inset-0 size-5 cursor-pointer appearance-none rounded-badge border border-field bg-surface transition-colors checked:border-primary checked:bg-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/25"
                @change="toggle(name)"
              >
              <IconCheck
                :size="13"
                class="pointer-events-none relative text-white opacity-0 peer-checked:opacity-100"
              />
            </span>
            <span class="min-w-0 flex-1 text-[15px] text-ink">{{ name }}</span>
            <span
              v-if="soldOut.includes(name)"
              class="shrink-0 text-sm text-soft"
            >{{ menuItemFor(name) ? 'Hide for today' : 'Not on the menu' }}</span>
          </label>
        </li>
      </ul>
    </div>

    <p
      v-if="error"
      class="mt-3 text-caption text-danger"
      role="alert"
    >
      {{ error }}
    </p>
    <div class="h-4" />

    <template #footer>
      <BaseButton
        variant="secondary"
        class="w-[38%] shrink-0 sm:w-[200px]"
        @click="open = false"
      >
        Go back
      </BaseButton>
      <BaseButton
        variant="destructive"
        class="flex-1"
        @click="onDecline"
      >
        Decline and refund
      </BaseButton>
    </template>
  </BaseModal>
</template>
