<script setup lang="ts">
import type { Order } from '~/composables/useOrders'

definePageMeta({ layout: 'vendor', vendorTitle: 'Orders', approvalFeature: 'Orders' })
useSeoMeta({ title: 'Order history · Koko Market for Business' })

const { inView, shopName } = useOrders()
const { matches } = useOrderFilters()
const { panelId } = useOrderDialogs()
const { selectedShop } = useVendorAccount()
const showShop = computed(() => !selectedShop.value && new Set(inView.value.map(o => o.shopId)).size > 1)

const PAGE_SIZE = 10
const page = ref(0)

const past = computed(() => inView.value
  .filter(o => (o.status === 'done' || o.status === 'declined') && matches(o))
  .sort((a, b) => b.placedAt.localeCompare(a.placedAt)))
const pageCount = computed(() => Math.max(1, Math.ceil(past.value.length / PAGE_SIZE)))
const rows = computed(() => past.value.slice(page.value * PAGE_SIZE, (page.value + 1) * PAGE_SIZE))
watch(() => past.value.length, () => (page.value = 0))

function status(o: Order) {
  if (o.status === 'declined') return { label: 'Declined', tone: 'danger' as const }
  if (o.refunded) return { label: 'Part refunded', tone: 'warning' as const }
  return { label: o.fulfilment === 'Pickup' ? 'Collected' : 'Delivered', tone: 'success' as const }
}
const summary = (o: Order) => o.lines.filter(l => l.qty > 0).map(l => `${l.qty}× ${l.name}`).join(', ')
const amount = (o: Order) => (o.status === 'declined' ? 0 : orderTotal(o))

const th = 'h-[46px] whitespace-nowrap px-4 text-left align-middle text-xs font-bold uppercase tracking-[0.03em] text-faint first:pl-6 last:pr-6'
const td = 'px-4 align-middle first:pl-6 last:pr-6'
const linkClass = 'rounded-sm text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500'
</script>

<template>
  <div class="flex flex-col gap-4 md:gap-5">
    <OrdersToolbar />

    <!-- Table: tablets and up -->
    <div class="hidden overflow-x-auto rounded-card border border-line bg-surface md:block">
      <table class="w-full min-w-[820px] text-[15px] text-ink">
        <thead class="bg-table-head">
          <tr>
            <th :class="th">
              Order
            </th>
            <th :class="th">
              Placed
            </th>
            <th :class="th">
              Items
            </th>
            <th :class="th">
              Type
            </th>
            <th :class="[th, 'text-right']">
              You received
            </th>
            <th :class="th">
              Status
            </th>
            <th :class="th">
              <span class="sr-only">View</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="o in rows"
            :key="o.id"
            class="h-[68px] border-t border-line"
          >
            <td :class="td">
              <span class="block font-bold">{{ o.id }}</span>
              <span
                v-if="showShop"
                class="block text-xs font-semibold uppercase text-g-700"
              >{{ shopName(o) }}</span>
            </td>
            <td :class="[td, 'whitespace-nowrap text-soft']">
              {{ formatPayoutTime(o.placedAt) }}
            </td>
            <td :class="[td, 'max-w-[280px]']">
              <span class="line-clamp-2">{{ summary(o) }}</span>
            </td>
            <td :class="td">
              <OrdersTypeTag :type="o.fulfilment" />
            </td>
            <td :class="[td, 'whitespace-nowrap text-right font-bold']">
              {{ formatKsh(amount(o)) }}
            </td>
            <td :class="td">
              <BaseTag :tone="status(o).tone">
                {{ status(o).label }}
              </BaseTag>
            </td>
            <td :class="[td, 'text-right']">
              <button
                type="button"
                :class="linkClass"
                aria-haspopup="dialog"
                @click="panelId = o.id"
              >
                View<span class="sr-only"> order {{ o.id }}</span>
              </button>
            </td>
          </tr>
          <tr v-if="!rows.length">
            <td
              colspan="7"
              class="h-[70px] border-t border-line px-6 text-soft"
            >
              No past orders match.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Cards: phones -->
    <ul class="flex flex-col gap-2.5 md:hidden">
      <li
        v-for="o in rows"
        :key="o.id"
      >
        <button
          type="button"
          class="block w-full rounded-card border border-line bg-surface p-4 text-left transition-colors active:bg-g-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
          aria-haspopup="dialog"
          @click="panelId = o.id"
        >
          <span class="flex items-start justify-between gap-3">
            <span class="min-w-0">
              <span class="block font-bold text-ink">{{ o.id }}</span>
              <span class="block text-sm text-soft">{{ formatPayoutTime(o.placedAt) }}<template v-if="showShop"> · {{ shopName(o) }}</template></span>
            </span>
            <span class="shrink-0 text-[16px] font-bold text-ink">{{ formatKsh(amount(o)) }}</span>
          </span>
          <span class="mt-2 line-clamp-2 block text-[15px] text-ink">{{ summary(o) }}</span>
          <span class="mt-3 flex items-center gap-2 border-t border-line pt-3">
            <OrdersTypeTag :type="o.fulfilment" />
            <BaseTag :tone="status(o).tone">
              {{ status(o).label }}
            </BaseTag>
            <IconChevronRight class="ml-auto text-faint" />
          </span>
        </button>
      </li>
      <li
        v-if="!rows.length"
        class="rounded-card border border-line bg-surface p-4 text-soft"
      >
        No past orders match.
      </li>
    </ul>

    <nav
      v-if="pageCount > 1"
      class="flex items-center justify-end gap-5"
      aria-label="Pages"
    >
      <button
        v-if="page > 0"
        type="button"
        :class="[linkClass, 'flex items-center gap-1 py-2']"
        @click="page--"
      >
        <IconChevronLeft :size="16" />
        Previous
      </button>
      <button
        v-if="page < pageCount - 1"
        type="button"
        :class="[linkClass, 'flex items-center gap-1 py-2']"
        @click="page++"
      >
        Next page
        <IconArrowRight :size="16" />
      </button>
    </nav>
  </div>
</template>
