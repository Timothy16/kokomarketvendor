<script setup lang="ts">
import type { HistoryOutcome } from '~/composables/useOrders'
import type { OrderSummary } from '#shared/types/vendor-api'

definePageMeta({ layout: 'vendor', vendorTitle: 'Orders', approvalFeature: 'Orders' })
useSeoMeta({ title: 'Order history · Koko Market for Business' })

const scope = useOrdersScope()
const openOrder = useOpenOrder()
const { outcome, from, to, dateError } = useHistoryFilters()
const { orders, hasMore, status, moreStatus, load, loadMore } = useOrderHistory()

const OUTCOMES: { value: HistoryOutcome, label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]
const today = new Date().toLocaleDateString('en-CA', { timeZone: NAIROBI_TIME_ZONE })

const summary = (o: OrderSummary) => o.items.map(itemLine).join(', ')
const isCancelled = (o: OrderSummary) => o.state === 'cancelled'

const th = 'h-[46px] whitespace-nowrap px-4 text-left align-middle text-xs font-bold uppercase tracking-[0.03em] text-faint first:pl-6 last:pr-6'
const td = 'px-4 align-middle first:pl-6 last:pr-6'
const linkClass = 'rounded-sm text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500'
const segment = 'flex h-10 items-center justify-center rounded-input px-4 text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500'
const dateInput = 'block h-12 w-full min-w-0 rounded-card border bg-surface px-3 text-base text-ink outline-none focus:border-g-500 focus:shadow-focus sm:text-[15px]'
</script>

<template>
  <div class="flex flex-col gap-4 md:gap-5">
    <OrdersToolbar />

    <!-- Outcome and dates -->
    <div class="flex flex-col gap-3 lg:flex-row lg:items-end">
      <div
        class="grid grid-cols-3 gap-1 rounded-card border border-line bg-surface p-1 lg:flex"
        role="group"
        aria-label="Outcome"
      >
        <button
          v-for="o in OUTCOMES"
          :key="o.value"
          type="button"
          :class="[segment, outcome === o.value ? 'bg-g-50 text-g-700' : 'text-soft hover:text-ink']"
          :aria-pressed="outcome === o.value"
          @click="outcome = o.value"
        >
          {{ o.label }}
        </button>
      </div>
      <div class="grid grid-cols-2 gap-3 lg:ml-auto lg:w-[400px]">
        <div>
          <label
            for="history-from"
            class="mb-1.5 block text-sm font-semibold text-soft"
          >From</label>
          <input
            id="history-from"
            v-model="from"
            type="date"
            :max="to || today"
            :class="[dateInput, dateError ? 'border-danger-solid' : 'border-line']"
            :aria-invalid="Boolean(dateError)"
            aria-describedby="history-dates-error"
          >
        </div>
        <div>
          <label
            for="history-to"
            class="mb-1.5 block text-sm font-semibold text-soft"
          >To</label>
          <input
            id="history-to"
            v-model="to"
            type="date"
            :min="from || undefined"
            :max="today"
            :class="[dateInput, dateError ? 'border-danger-solid' : 'border-line']"
            :aria-invalid="Boolean(dateError)"
            aria-describedby="history-dates-error"
          >
        </div>
      </div>
    </div>
    <div
      v-if="dateError || from || to"
      class="-mt-1 flex flex-wrap items-center justify-end gap-x-4 gap-y-1"
    >
      <p
        id="history-dates-error"
        class="text-caption text-danger"
        role="alert"
      >
        {{ dateError }}
      </p>
      <button
        type="button"
        :class="[linkClass, 'text-sm']"
        @click="from = ''; to = ''"
      >
        Clear dates
      </button>
    </div>

    <!-- Couldn't load -->
    <div
      v-if="status === 'error'"
      class="flex flex-col items-center gap-3 rounded-card border border-line bg-surface px-5 py-10 text-center"
      role="alert"
    >
      <p class="text-[17px] font-bold text-ink">
        We couldn't load your order history
      </p>
      <p class="text-[15px] text-soft">
        Check your connection and try again.
      </p>
      <BaseButton
        variant="secondary"
        size="sm"
        @click="load()"
      >
        Try again
      </BaseButton>
    </div>

    <!-- Loading -->
    <ul
      v-else-if="status === 'loading' && !orders.length"
      class="flex flex-col gap-2.5"
      aria-busy="true"
      aria-label="Loading order history"
    >
      <li
        v-for="n in 4"
        :key="n"
        class="h-[68px] animate-pulse rounded-card bg-chip"
      />
    </ul>

    <template v-else>
      <!-- Table: tablets and up -->
      <div
        class="hidden overflow-x-auto rounded-card border border-line bg-surface transition-opacity md:block"
        :class="{ 'opacity-60': status === 'loading' }"
        :aria-busy="status === 'loading'"
      >
        <table
          class="w-full text-[15px] text-ink"
          :class="scope.all ? 'min-w-[960px]' : 'min-w-[820px]'"
        >
          <thead class="bg-table-head">
            <tr>
              <th :class="th">
                Order
              </th>
              <th
                v-if="scope.all"
                :class="th"
              >
                Shop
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
                Amount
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
              v-for="o in orders"
              :key="o.id"
              class="h-[68px] border-t border-line"
            >
              <td :class="[td, 'whitespace-nowrap font-bold']">
                {{ o.code }}
              </td>
              <td
                v-if="scope.all"
                :class="[td, 'max-w-[180px]']"
              >
                <span class="line-clamp-2">{{ o.shopName }}</span>
              </td>
              <td :class="[td, 'whitespace-nowrap text-soft']">
                {{ formatPayoutTime(o.placedAt) }}
              </td>
              <td :class="[td, 'max-w-[280px]']">
                <span class="line-clamp-2">{{ summary(o) }}</span>
              </td>
              <td :class="td">
                <OrdersTypeTag :type="o.type" />
              </td>
              <td
                :class="[td, 'whitespace-nowrap text-right font-bold', isCancelled(o) ? 'text-faint line-through' : '']"
              >
                {{ formatAmount(o.amount) }}
              </td>
              <td :class="td">
                <BaseTag :tone="orderOutcome(o).tone">
                  {{ orderOutcome(o).label }}
                </BaseTag>
                <span
                  v-if="orderOutcome(o).detail"
                  class="mt-1 block text-sm text-soft"
                >{{ orderOutcome(o).detail }}</span>
              </td>
              <td :class="[td, 'text-right']">
                <button
                  type="button"
                  :class="linkClass"
                  aria-haspopup="dialog"
                  @click="openOrder(o)"
                >
                  View<span class="sr-only"> order {{ o.code }}</span>
                </button>
              </td>
            </tr>
            <tr v-if="!orders.length">
              <td
                :colspan="scope.all ? 8 : 7"
                class="h-[70px] border-t border-line px-6 text-soft"
              >
                No past orders match.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Cards: phones -->
      <ul
        class="flex flex-col gap-2.5 transition-opacity md:hidden"
        :class="{ 'opacity-60': status === 'loading' }"
        :aria-busy="status === 'loading'"
      >
        <li
          v-for="o in orders"
          :key="o.id"
        >
          <button
            type="button"
            class="block w-full rounded-card border border-line bg-surface p-4 text-left transition-colors active:bg-g-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            aria-haspopup="dialog"
            @click="openOrder(o)"
          >
            <span class="flex items-start justify-between gap-3">
              <span class="min-w-0">
                <span class="block font-bold text-ink">{{ o.code }}</span>
                <span
                  v-if="scope.all && o.shopName"
                  class="flex items-center gap-1.5 text-sm font-semibold text-g-700"
                >
                  <IconStore
                    :size="14"
                    class="shrink-0"
                  />
                  <span class="min-w-0 truncate">{{ o.shopName }}</span>
                </span>
                <span class="block text-sm text-soft">{{ formatPayoutTime(o.placedAt) }}</span>
              </span>
              <span
                class="shrink-0 text-[16px] font-bold"
                :class="isCancelled(o) ? 'text-faint line-through' : 'text-ink'"
              >{{ formatAmount(o.amount) }}</span>
            </span>
            <span class="mt-2 line-clamp-2 block text-[15px] text-ink">{{ summary(o) }}</span>
            <span class="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
              <OrdersTypeTag :type="o.type" />
              <BaseTag :tone="orderOutcome(o).tone">
                {{ orderOutcome(o).label }}
              </BaseTag>
              <span
                v-if="orderOutcome(o).detail"
                class="text-sm text-soft"
              >{{ orderOutcome(o).detail }}</span>
              <IconChevronRight class="ml-auto text-faint" />
            </span>
          </button>
        </li>
        <li
          v-if="!orders.length"
          class="rounded-card border border-line bg-surface p-4 text-soft"
        >
          No past orders match.
        </li>
      </ul>

      <!-- Load more -->
      <div
        v-if="hasMore || moreStatus === 'error'"
        class="flex flex-col items-center gap-2"
      >
        <p
          v-if="moreStatus === 'error'"
          class="text-sm text-danger"
          role="alert"
        >
          Couldn't load more orders.
        </p>
        <BaseButton
          variant="secondary"
          size="md"
          :loading="moreStatus === 'loading'"
          class="w-full sm:w-auto sm:min-w-[200px]"
          @click="loadMore()"
        >
          {{ moreStatus === 'loading' ? 'Loading…' : moreStatus === 'error' ? 'Try again' : 'Load more' }}
        </BaseButton>
      </div>
    </template>
  </div>
</template>
