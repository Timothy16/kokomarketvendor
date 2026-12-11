<script setup lang="ts">
import type { OrderStatus } from '~/composables/useOrders'

definePageMeta({ layout: 'vendor', vendorTitle: 'Orders', approvalFeature: 'Orders' })
useSeoMeta({ title: 'Orders · Koko Market for Business' })

const { inView } = useOrders()
const { matches } = useOrderFilters()
const { selectedShop } = useVendorAccount()
const now = useOrdersNow()

const today = (iso: string | null) => Boolean(iso) && new Date(iso!).toLocaleDateString('en-CA', { timeZone: NAIROBI_TIME_ZONE }) === new Date(now.value).toLocaleDateString('en-CA', { timeZone: NAIROBI_TIME_ZONE })
/** Shop name on each card only when the board mixes orders from more than one shop. */
const showShop = computed(() => !selectedShop.value && new Set(inView.value.map(o => o.shopId)).size > 1)

type Column = { key: Exclude<OrderStatus, 'declined'>, title: string, dot: string, empty: string }
const COLUMNS: Column[] = [
  { key: 'new', title: 'New', dot: 'bg-danger-solid', empty: 'No new orders. New ones pop up with a sound.' },
  { key: 'preparing', title: 'Preparing', dot: 'bg-warning-solid', empty: 'Nothing cooking right now.' },
  { key: 'ready', title: 'Ready', dot: 'bg-info', empty: 'Nothing waiting to go out.' },
  { key: 'done', title: 'Done today', dot: 'bg-g-500', empty: 'Delivered and collected orders show here.' },
]

const columns = computed(() => COLUMNS.map((c) => {
  let list = inView.value.filter(o => o.status === c.key && matches(o))
  if (c.key === 'done') list = list.filter(o => today(o.doneAt)).sort((a, b) => (b.doneAt ?? '').localeCompare(a.doneAt ?? ''))
  else list = list.sort((a, b) => a.placedAt.localeCompare(b.placedAt))
  return { ...c, orders: list }
}))

// Phones: one column at a time. Starts on New when there's something new.
const active = ref<Column['key']>('new')
const userPicked = ref(false)
watch(() => columns.value[0]!.orders.length, (n) => {
  if (!userPicked.value) active.value = n ? 'new' : 'preparing'
}, { immediate: true })
function pick(key: Column['key']) {
  active.value = key
  userPicked.value = true
}
</script>

<template>
  <div class="flex flex-col gap-4 md:gap-5">
    <OrdersToolbar />

    <!-- Phones: column tabs -->
    <div
      class="sticky top-16 z-10 -mx-4 bg-app px-4 py-2 md:hidden"
      role="tablist"
      aria-label="Order stages"
    >
      <div class="grid grid-cols-4 gap-1 rounded-card border border-line bg-surface p-1">
        <button
          v-for="c in columns"
          :id="`stage-tab-${c.key}`"
          :key="c.key"
          type="button"
          role="tab"
          :aria-selected="active === c.key"
          :aria-controls="`stage-${c.key}`"
          class="flex min-w-0 flex-col items-center justify-center rounded-input px-1 py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
          :class="active === c.key ? 'bg-g-50 text-g-700' : 'text-soft'"
          @click="pick(c.key)"
        >
          <span class="flex items-center gap-1.5 text-[17px] font-extrabold leading-tight">
            <span
              class="size-2 rounded-full"
              :class="c.dot"
              aria-hidden="true"
            />
            {{ c.orders.length }}
          </span>
          <span class="max-w-full truncate text-xs font-semibold">{{ c.key === 'done' ? 'Done' : c.title }}</span>
        </button>
      </div>
    </div>

    <!-- Board: one column on phones, scrolling columns on tablets, four columns on wide screens -->
    <div class="md:-mx-8 md:flex md:snap-x md:snap-mandatory md:gap-4 md:overflow-x-auto md:px-8 md:pb-2 xl:mx-0 xl:grid xl:grid-cols-4 xl:overflow-visible xl:px-0">
      <section
        v-for="c in columns"
        :id="`stage-${c.key}`"
        :key="c.key"
        class="md:w-[320px] md:shrink-0 md:snap-start md:rounded-panel md:bg-chip md:p-3 xl:w-auto xl:min-h-[calc(100dvh-260px)]"
        :class="active === c.key ? 'block' : 'hidden md:block'"
        role="tabpanel"
        :aria-labelledby="`stage-title-${c.key}`"
      >
        <h2
          :id="`stage-title-${c.key}`"
          class="mb-3 hidden items-center gap-2.5 px-1.5 pt-1 text-[17px] font-bold text-ink md:flex"
        >
          <span
            class="size-2.5 rounded-full"
            :class="c.dot"
            aria-hidden="true"
          />
          {{ c.title }}
          <span class="grid h-6 min-w-[24px] place-items-center rounded-full bg-surface px-1.5 text-[13px] font-bold text-soft">{{ c.orders.length }}</span>
        </h2>
        <h2 class="sr-only md:hidden">
          {{ c.title }}
        </h2>
        <TransitionGroup
          tag="ul"
          class="flex flex-col gap-3"
          enter-active-class="transition duration-500 ease-out-expo"
          enter-from-class="opacity-0 -translate-y-2"
          leave-active-class="transition duration-200 ease-in"
          leave-to-class="opacity-0"
        >
          <li
            v-for="o in c.orders"
            :key="o.id"
          >
            <OrdersCard
              :order="o"
              :now="now"
              :show-shop="showShop"
            />
          </li>
        </TransitionGroup>
        <p
          v-if="!c.orders.length"
          class="rounded-card border border-dashed border-field px-4 py-6 text-center text-[15px] text-soft md:border-0 md:px-2"
        >
          {{ c.empty }}
        </p>
      </section>
    </div>
  </div>
</template>
