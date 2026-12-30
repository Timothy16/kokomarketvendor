<script setup lang="ts">
import type { OrderSummary } from '#shared/types/vendor-api'

/** One order on the live board. The whole card opens the order panel; action buttons sit above it. */
const props = defineProps<{ order: OrderSummary, now: number }>()

const openOrder = useOpenOrder()
const scope = useOrdersScope()

const o = computed(() => props.order)
const left = computed(() => acceptLeft(o.value.acceptBy, props.now))
const isDone = computed(() => o.value.state === 'done')

const tag = computed(() => {
  const x = o.value
  if (x.state === 'preparing' && x.readyBy) return { text: `Ready ${orderClockShort(x.readyBy)}`, cls: 'bg-warning-bg text-warning' }
  if ((x.state === 'ready' || x.state === 'with_rider') && x.readyAt) return { text: `Ready ${orderClockShort(x.readyAt)}`, cls: 'bg-chip text-soft' }
  if (x.state === 'done' && x.handedOverAt) return { text: orderClockShort(x.handedOverAt), prefix: x.type === 'pickup' ? 'Collected' : 'Delivered', cls: 'bg-chip text-soft' }
  return null
})

const where = computed(() => (o.value.type === 'pickup' ? o.value.customer : o.value.area || o.value.customer))
const options = (item: OrderSummary['items'][number]) => item.options.map(optionName).join(', ').toLowerCase()
</script>

<template>
  <article
    class="relative rounded-card bg-surface p-4 transition-shadow hover:shadow-auth-card xl:p-3.5"
    :class="[
      o.state === 'new' ? 'border-2 border-danger-solid' : 'border border-line',
      { 'opacity-60 hover:opacity-100': isDone },
    ]"
  >
    <!-- Header: the order number is the card's link -->
    <div class="flex items-start justify-between gap-2">
      <h3 class="min-w-0 flex-1">
        <button
          type="button"
          class="flex flex-wrap items-baseline gap-x-1.5 text-left text-[17px] font-bold text-ink after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-g-500"
          aria-haspopup="dialog"
          @click="openOrder(o)"
        >
          <span class="whitespace-nowrap">{{ o.code }}</span>
          <span class="whitespace-nowrap text-sm font-normal text-soft">{{ orderClock(o.placedAt) }}</span>
        </button>
      </h3>
      <span
        v-if="o.state === 'new' && o.acceptBy"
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

    <!-- All shops: whose order it is -->
    <p
      v-if="scope.all && o.shopName"
      class="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-g-700"
    >
      <IconStore
        :size="14"
        class="shrink-0"
      />
      <span class="min-w-0 truncate">{{ o.shopName }}</span>
    </p>

    <!-- Items -->
    <ul class="mt-2.5 text-[15px] leading-[1.6] text-ink">
      <li
        v-for="(item, i) in o.items"
        :key="i"
      >
        {{ itemLine(item) }}<span
          v-if="item.options.length"
          class="text-soft"
        > · {{ options(item) }}</span>
      </li>
    </ul>

    <div class="mt-3 flex items-center gap-2">
      <OrdersTypeTag
        :type="o.type"
        size="sm"
      />
      <span class="min-w-0 flex-1 truncate text-[15px] text-soft">{{ where }}</span>
      <span class="shrink-0 text-[17px] font-bold text-ink">{{ formatAmount(o.amount) }}</span>
    </div>

    <!-- Delivery: who has it -->
    <p
      v-if="o.state === 'with_rider' && o.rider"
      class="relative mt-3.5 flex items-center gap-3 rounded-input bg-app p-3 text-sm leading-[1.4]"
    >
      <IconBike
        :size="18"
        class="shrink-0 text-g-700"
      />
      <span class="min-w-0"><span class="font-bold text-ink">With rider</span> · {{ o.rider }}</span>
    </p>
    <p
      v-else-if="o.state === 'ready' && o.type === 'delivery' && !o.actions.length"
      class="relative mt-3.5 rounded-input bg-app p-3 text-sm text-soft"
    >
      Waiting for the rider
    </p>

    <OrdersActions
      :order="orderRef(scope, o)"
      :code="o.code"
      :actions="o.actions"
      :type="o.type"
      class="relative mt-3.5"
    />
  </article>
</template>
