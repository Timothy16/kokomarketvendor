<script setup lang="ts">
import type { OrdersBoard } from '#shared/types/vendor-api'

definePageMeta({ layout: 'vendor', vendorTitle: 'Orders', approvalFeature: 'Orders' })
useSeoMeta({ title: 'Orders · Koko Market for Business' })

const { board, loading, failed, stale, refresh } = useOrderBoard()
const now = useOrdersNow()

type ColumnKey = keyof OrdersBoard['columns']
const COLUMNS: { key: ColumnKey, title: string, short: string, dot: string, empty: string }[] = [
  { key: 'new', title: 'New', short: 'New', dot: 'bg-danger-solid', empty: 'No new orders. New ones pop up with a sound.' },
  { key: 'preparing', title: 'Preparing', short: 'Preparing', dot: 'bg-warning-solid', empty: 'Nothing cooking right now.' },
  { key: 'ready', title: 'Ready', short: 'Ready', dot: 'bg-info', empty: 'Nothing waiting to go out.' },
  { key: 'doneToday', title: 'Done today', short: 'Done', dot: 'bg-g-500', empty: 'Delivered and collected orders show here.' },
]

const columns = computed(() => COLUMNS.map(c => ({
  ...c,
  orders: board.value?.columns[c.key] ?? [],
  count: board.value?.counts[c.key] ?? 0,
})))

// Phones: one column at a time. Starts on New when there's something new.
const active = ref<ColumnKey>('new')
const userPicked = ref(false)
watch(() => board.value?.counts.new, (n) => {
  if (!userPicked.value && n !== undefined) active.value = n ? 'new' : 'preparing'
}, { immediate: true })
function pick(key: ColumnKey) {
  active.value = key
  userPicked.value = true
}
</script>

<template>
  <div class="flex flex-col gap-4 md:gap-5">
    <OrdersToolbar />

    <p
      v-if="stale"
      class="flex items-center gap-2 rounded-input bg-warning-bg px-4 py-2.5 text-sm text-warning"
      role="status"
    >
      <IconInfo
        :size="16"
        class="shrink-0"
      />
      Couldn't refresh the board. Trying again…
    </p>

    <!-- Couldn't load -->
    <div
      v-if="failed"
      class="flex flex-col items-center gap-3 rounded-card border border-line bg-surface px-5 py-10 text-center"
      role="alert"
    >
      <p class="text-[17px] font-bold text-ink">
        We couldn't load your orders
      </p>
      <p class="text-[15px] text-soft">
        Check your connection and try again.
      </p>
      <BaseButton
        variant="secondary"
        size="sm"
        @click="refresh()"
      >
        Try again
      </BaseButton>
    </div>

    <template v-else>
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
              {{ loading ? '–' : c.count }}
            </span>
            <span class="max-w-full truncate text-xs font-semibold">{{ c.short }}</span>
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
            <span class="grid h-6 min-w-[24px] place-items-center rounded-full bg-surface px-1.5 text-[13px] font-bold text-soft">{{ loading ? '–' : c.count }}</span>
          </h2>
          <h2 class="sr-only md:hidden">
            {{ c.title }}
          </h2>
          <ul
            v-if="loading"
            class="flex flex-col gap-3"
            aria-busy="true"
            :aria-label="`Loading ${c.title}`"
          >
            <li
              v-for="n in 2"
              :key="n"
              class="h-[150px] animate-pulse rounded-card bg-chip md:bg-surface"
            />
          </ul>
          <TransitionGroup
            v-else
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
              />
            </li>
          </TransitionGroup>
          <p
            v-if="!loading && !c.orders.length"
            class="rounded-card border border-dashed border-field px-4 py-6 text-center text-[15px] text-soft md:border-0 md:px-2"
          >
            {{ c.empty }}
          </p>
        </section>
      </div>
    </template>
  </div>
</template>
