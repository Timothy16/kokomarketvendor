<script setup lang="ts">
import type { PayoutRecord } from '~/composables/useEarnings'

definePageMeta({ layout: 'vendor', vendorTitle: 'Earnings', approvalFeature: 'Earnings' })
useSeoMeta({ title: 'Payouts · Earnings · Koko Market for Business' })

const shop = useSettingsShop()
const { settings } = useShopSettings(shop)
const { payouts, retrying } = useEarnings(shop)
const { comingSoon } = useVendorToast()

// 8 per page, as in the design.
const PAGE_SIZE = 8
const page = ref(0)
const pageCount = computed(() => Math.max(1, Math.ceil(payouts.value.length / PAGE_SIZE)))
const rows = computed(() => payouts.value.slice(page.value * PAGE_SIZE, (page.value + 1) * PAGE_SIZE))
watch(() => shop.value.id, () => (page.value = 0))

/** The other payout method the retry banner offers ("Equity · 7731"). */
const fallback = computed(() => {
  const other = settings.value.methods.find(m => !m.main)
  return other ? `${other.provider.replace(' Bank', '')} · ${other.account.replace(/\D/g, '').slice(-4)}` : ''
})

const drawerOpen = ref(false)
const selected = ref<PayoutRecord | null>(null)
function view(p: PayoutRecord) {
  selected.value = p
  drawerOpen.value = true
}

const statementOpen = ref(false)

const th = 'h-[46px] px-4 text-left align-middle text-xs font-bold uppercase tracking-[0.03em] text-faint first:pl-6 last:pr-6'
const td = 'px-4 align-middle first:pl-6 last:pr-6'
const linkClass = 'rounded-sm text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500'
</script>

<template>
  <EarningsShell>
    <template #action>
      <BaseButton
        variant="secondary"
        size="md"
        class="shrink-0 max-sm:size-[42px] max-sm:p-0 sm:h-12"
        aria-label="Download statement"
        aria-haspopup="dialog"
        @click="statementOpen = true"
      >
        <IconDownload />
        <span class="hidden sm:inline">Download statement</span>
      </BaseButton>
    </template>

    <!-- A payout that hasn't gone through -->
    <section
      v-if="retrying"
      class="flex flex-col gap-4 rounded-card border border-warning-solid/40 bg-warning-bg p-4 sm:flex-row sm:items-center sm:gap-5 sm:px-6 sm:py-5"
      role="alert"
    >
      <div class="flex min-w-0 flex-1 items-start gap-3.5">
        <IconAlertTriangle
          :size="22"
          class="mt-0.5 shrink-0 text-warning"
        />
        <div>
          <p class="text-[16px] font-bold leading-[1.35] text-warning">
            Payout {{ retrying.id }} hasn't gone through yet
          </p>
          <p class="mt-0.5 text-[15px] leading-[1.5] text-warning">
            {{ retrying.method }} was down at {{ formatPayoutTime(retrying.at).replace(/^.*, /, '') }}. We'll keep trying every 15 minutes.
          </p>
        </div>
      </div>
      <BaseButton
        v-if="fallback"
        variant="secondary"
        size="md"
        class="w-full shrink-0 bg-surface sm:h-12 sm:w-auto"
        @click="comingSoon(`Send to ${fallback}`)"
      >
        Send to {{ fallback }} instead
      </BaseButton>
    </section>

    <!-- Table: tablets and up -->
    <div class="hidden overflow-x-auto rounded-card border border-line bg-surface md:block">
      <table class="w-full min-w-[860px] text-[15px] text-ink">
        <thead class="bg-table-head">
          <tr>
            <th :class="th">
              Payout
            </th>
            <th :class="th">
              Time
            </th>
            <th :class="th">
              Order
            </th>
            <th :class="th">
              Paid to
            </th>
            <th :class="[th, 'text-right']">
              Amount
            </th>
            <th :class="th">
              Status
            </th>
            <th :class="th">
              <span class="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="p in rows"
            :key="p.id"
            class="h-[70px] border-t border-line"
          >
            <td :class="[td, 'font-bold']">
              {{ p.id }}
            </td>
            <td :class="td">
              {{ formatPayoutTime(p.at) }}
            </td>
            <td :class="td">
              {{ p.orderId }}
            </td>
            <td :class="td">
              <span class="flex items-center gap-2.5 whitespace-nowrap">
                <span class="rounded-badge bg-pay-mpesa px-2 py-1 text-[10px] font-extrabold uppercase tracking-[0.04em] text-white">{{ p.method === 'M-Pesa' ? 'M-Pesa' : 'Bank' }}</span>
                {{ p.method }} · {{ p.accountTail }}
              </span>
            </td>
            <td :class="[td, 'text-right']">
              <span class="block font-bold">{{ formatKsh(p.amount) }}</span>
              <span
                v-if="p.held"
                class="block whitespace-nowrap text-sm text-soft"
              >{{ formatKsh(p.gross ?? 0) }} – {{ p.held.toLocaleString('en-KE') }} held</span>
            </td>
            <td :class="td">
              <BaseTag :tone="PAYOUT_STATUS[p.status].tone">
                {{ PAYOUT_STATUS[p.status].label }}
              </BaseTag>
            </td>
            <td :class="[td, 'text-right']">
              <button
                type="button"
                :class="linkClass"
                aria-haspopup="dialog"
                @click="view(p)"
              >
                View<span class="sr-only"> payout {{ p.id }}</span>
              </button>
            </td>
          </tr>
          <tr v-if="!rows.length">
            <td
              colspan="7"
              class="h-[70px] border-t border-line px-6 text-soft"
            >
              No payouts yet. They appear here once orders are delivered or collected.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Cards: phones. The whole card opens the payout. -->
    <ul class="flex flex-col gap-3 md:hidden">
      <li
        v-for="p in rows"
        :key="p.id"
      >
        <button
          type="button"
          class="block w-full rounded-card border border-line bg-surface p-4 text-left transition-colors active:bg-g-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
          aria-haspopup="dialog"
          @click="view(p)"
        >
          <span class="flex items-start justify-between gap-3">
            <span class="min-w-0">
              <span class="block font-bold text-ink">{{ p.id }}</span>
              <span class="block text-sm text-soft">{{ formatPayoutTime(p.at) }} · {{ p.orderId }}</span>
            </span>
            <span class="shrink-0 text-right">
              <span class="block font-bold text-ink">{{ formatKsh(p.amount) }}</span>
              <span
                v-if="p.held"
                class="block text-xs text-soft"
              >{{ formatKsh(p.gross ?? 0) }} – {{ p.held.toLocaleString('en-KE') }} held</span>
            </span>
          </span>
          <span class="mt-3 flex items-center gap-2.5 border-t border-line pt-3 text-sm text-ink">
            <span class="rounded-badge bg-pay-mpesa px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-white">{{ p.method === 'M-Pesa' ? 'M-Pesa' : 'Bank' }}</span>
            {{ p.method }} · {{ p.accountTail }}
            <BaseTag
              :tone="PAYOUT_STATUS[p.status].tone"
              class="ml-auto"
            >
              {{ PAYOUT_STATUS[p.status].label }}
            </BaseTag>
            <IconChevronRight class="text-faint" />
          </span>
        </button>
      </li>
      <li
        v-if="!rows.length"
        class="rounded-card border border-line bg-surface p-4 text-soft"
      >
        No payouts yet.
      </li>
    </ul>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <p class="text-sm leading-[1.5] text-soft sm:text-[15px]">
        Instant: each order is paid once it's delivered or collected. Change this in
        <NuxtLink
          to="/settings/payout"
          class="rounded-sm font-semibold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
        >Settings › Payout</NuxtLink>.
      </p>
      <nav
        v-if="pageCount > 1"
        class="flex shrink-0 items-center gap-5 self-end"
        aria-label="Pages"
      >
        <button
          v-if="page > 0"
          type="button"
          :class="[linkClass, 'flex items-center gap-1']"
          @click="page--"
        >
          <IconChevronLeft :size="16" />
          Previous
        </button>
        <button
          v-if="page < pageCount - 1"
          type="button"
          :class="[linkClass, 'flex items-center gap-1']"
          @click="page++"
        >
          Next page
          <IconArrowRight :size="16" />
        </button>
      </nav>
    </div>

    <EarningsPayoutDrawer
      v-model:open="drawerOpen"
      :payout="selected"
    />
    <EarningsStatementModal v-model:open="statementOpen" />
  </EarningsShell>
</template>
