<script setup lang="ts">
import type { Order } from '~/composables/useOrders'

/**
 * One order on the live board. The order number opens it (the whole card is the tap target);
 * the buttons inside act straight away.
 */
const props = defineProps<{ order: Order, now: number, showShop?: boolean }>()

const { accept, requestRider, markReady, shopName } = useOrders()
const { openOrder, declineId, deliveredId } = useOrderDialogs()
const { comingSoon } = useVendorToast()

const o = computed(() => props.order)
const lines = computed(() => o.value.lines.filter(l => l.qty > 0))
const left = computed(() => acceptLeft(o.value, props.now))
const isDone = computed(() => o.value.status === 'done')

/** Card Accept: the suggested ready time, with a Koko rider for deliveries. */
function quickAccept() {
  accept(o.value.id, suggestedReady(o.value), true)
}

const tag = computed(() => {
  const x = o.value
  if (x.status === 'preparing' && x.readyBy) return { text: `Ready ${orderClockShort(x.readyBy)}`, cls: 'bg-warning-bg text-warning' }
  if (x.status === 'ready' && x.readyAt) return { text: `Ready ${orderClockShort(x.readyAt)}`, cls: 'bg-chip text-soft' }
  if (x.status === 'done' && x.doneAt) return { text: orderClockShort(x.doneAt), prefix: x.fulfilment === 'Pickup' ? 'Collected' : 'Delivered', cls: 'bg-chip text-soft' }
  return null
})

const where = computed(() => (o.value.fulfilment === 'Pickup' ? o.value.customer : o.value.area))
const lightButton = 'flex h-[42px] w-full items-center justify-center rounded-input bg-g-50 text-[15px] font-bold text-g-700 transition-colors hover:bg-g-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500'
</script>

<template>
  <article
    class="relative rounded-card bg-surface p-4 transition-shadow hover:shadow-auth-card xl:p-3.5"
    :class="[
      o.status === 'new' ? 'border-2 border-danger-solid' : 'border border-line',
      { 'opacity-60 hover:opacity-100': isDone },
    ]"
  >
    <!-- Header: the order number is the card's link -->
    <div class="flex items-start justify-between gap-2">
      <h3 class="min-w-0 flex-1">
        <button
          type="button"
          class="flex flex-wrap items-baseline gap-x-1.5 text-left text-[17px] font-bold text-ink after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-g-500"
          :aria-haspopup="'dialog'"
          @click="openOrder(o.id, o.status)"
        >
          <span class="whitespace-nowrap">{{ o.id }}</span>
          <span class="whitespace-nowrap text-sm font-normal text-soft">{{ orderClock(o.placedAt) }}</span>
        </button>
      </h3>
      <span
        v-if="o.status === 'new'"
        class="relative flex shrink-0 items-center gap-1 rounded-badge bg-danger-bg px-2 py-1 text-sm font-bold tabular-nums text-danger"
        :aria-label="`${left.label} left to accept`"
      >
        <IconClock :size="14" />
        {{ left.label }}
      </span>
      <span
        v-else-if="tag"
        class="relative flex shrink-0 items-center gap-1 whitespace-nowrap rounded-badge px-2 py-1 text-[13px] font-semibold"
        :class="tag.cls"
      >
        <IconClock :size="13" />
        <span
          v-if="'prefix' in tag"
          class="xl:sr-only 2xl:not-sr-only"
        >{{ tag.prefix }}</span>
        {{ tag.text }}
      </span>
    </div>

    <p
      v-if="showShop"
      class="mt-0.5 text-xs font-semibold uppercase tracking-[0.04em] text-g-700"
    >
      {{ shopName(o) }}
    </p>

    <!-- Items -->
    <ul class="mt-2.5 text-[15px] leading-[1.6] text-ink">
      <li
        v-for="l in lines"
        :key="l.id"
      >
        {{ l.qty }}× {{ l.name }}<span
          v-if="l.options.length"
          class="text-soft"
        > · {{ optionsSummary(l) }}</span>
        <span
          v-if="l.swap"
          class="block text-sm text-warning"
        >Swap sent: {{ l.swap.name }}, waiting for the customer</span>
      </li>
    </ul>

    <div class="mt-3 flex items-center gap-2">
      <OrdersTypeTag
        :type="o.fulfilment"
        size="sm"
      />
      <span class="min-w-0 flex-1 truncate text-[15px] text-soft">{{ where }}</span>
      <span class="shrink-0 text-[17px] font-bold text-ink">{{ formatKsh(orderTotal(o)) }}</span>
    </div>

    <!-- New: decline / accept -->
    <div
      v-if="o.status === 'new'"
      class="relative mt-3.5 flex gap-2.5"
    >
      <BaseButton
        variant="secondary"
        size="md"
        class="w-[42%] shrink-0"
        @click="declineId = o.id"
      >
        Decline
      </BaseButton>
      <BaseButton
        size="md"
        class="flex-1"
        @click="quickAccept"
      >
        Accept
      </BaseButton>
    </div>

    <!-- Preparing -->
    <template v-else-if="o.status === 'preparing'">
      <template v-if="o.fulfilment === 'Delivery' && o.riderMode === 'koko'">
        <div
          v-if="o.rider"
          class="relative mt-3.5 flex items-center gap-3 rounded-input bg-app p-3"
        >
          <span
            class="grid size-9 shrink-0 place-items-center rounded-full bg-g-900 text-xs font-bold text-g-300"
            aria-hidden="true"
          >{{ initialsOf(o.rider.name) }}</span>
          <p class="min-w-0 text-sm leading-[1.4]">
            <span class="block font-bold text-ink">{{ o.rider.name }} is coming</span>
            <span class="block text-soft">Arrives {{ orderClockShort(o.rider.arrivesAt) }}{{ o.readyBy && o.rider.arrivesAt <= o.readyBy ? ', before ready time' : '' }}</span>
          </p>
        </div>
        <div
          v-else
          class="relative mt-3.5 flex items-center gap-3 rounded-input bg-warning-bg p-3"
        >
          <span
            class="grid size-9 shrink-0 place-items-center rounded-full border border-dashed border-warning-solid bg-surface text-sm font-bold text-warning"
            aria-hidden="true"
          >?</span>
          <p class="min-w-0 text-sm leading-[1.4]">
            <span class="block font-bold text-ink">No rider requested yet</span>
            <span class="block text-warning">Request one so they arrive on time</span>
          </p>
        </div>
      </template>
      <BaseButton
        v-if="o.fulfilment === 'Delivery' && o.riderMode === 'koko' && !o.rider"
        size="md"
        class="relative mt-3 w-full"
        @click="requestRider(o.id)"
      >
        Request rider
      </BaseButton>
      <button
        v-else
        type="button"
        :class="[lightButton, 'relative mt-3']"
        @click="markReady(o.id)"
      >
        {{ o.fulfilment === 'Pickup' ? 'Ready for pickup' : 'Food is ready' }}
      </button>
    </template>

    <!-- Ready -->
    <template v-else-if="o.status === 'ready'">
      <div
        v-if="o.fulfilment === 'Delivery' && o.riderMode === 'koko' && o.rider"
        class="relative mt-3.5 flex items-center gap-3 rounded-input bg-app p-3"
      >
        <span
          class="grid size-9 shrink-0 place-items-center rounded-full bg-g-900 text-xs font-bold text-g-300"
          aria-hidden="true"
        >{{ initialsOf(o.rider.name) }}</span>
        <p class="min-w-0 text-sm leading-[1.4]">
          <span class="block font-bold text-ink">{{ o.rider.atShop ? `${o.rider.name} is at your shop` : `${o.rider.name} is coming` }}</span>
          <span class="block text-soft">{{ o.rider.atShop ? 'Hand it over. He confirms pickup in his app' : `Arrives ${orderClockShort(o.rider.arrivesAt)}` }}</span>
        </p>
      </div>
      <button
        v-else-if="o.fulfilment === 'Pickup'"
        type="button"
        :class="[lightButton, 'relative mt-3.5']"
        @click="comingSoon('Enter pickup code')"
      >
        Enter pickup code
      </button>
      <template v-else-if="o.riderMode === 'own'">
        <p class="relative mt-3.5 rounded-input bg-app p-3 text-sm leading-[1.4] text-soft">
          <span class="block font-bold text-ink">Your own rider is delivering</span>
          Mark it delivered once it's handed over
        </p>
        <button
          type="button"
          :class="[lightButton, 'relative mt-3']"
          aria-haspopup="dialog"
          @click="deliveredId = o.id"
        >
          Mark delivered
        </button>
      </template>
    </template>
  </article>
</template>
