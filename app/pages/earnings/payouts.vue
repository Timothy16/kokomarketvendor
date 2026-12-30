<script setup lang="ts">
import type { EarningsEntry } from '#shared/types/vendor-api'

definePageMeta({ layout: 'vendor', vendorTitle: 'Earnings', approvalFeature: 'Earnings' })
useSeoMeta({ title: 'Payouts · Earnings · Koko Market for Business' })

const { selectedShop, shops } = useVendorAccount()
const { summary, shop } = useEarningsSummary()
const { payouts, hasMore, status, moreStatus, load, loadMore } = usePayouts()

const all = computed(() => !selectedShop.value)
const shopRow = (id: string) => summary.value?.shops.find(s => s.shopId === id)
const shopName = (id: string) => shopRow(id)?.name ?? shops.value.find(s => s.apiId === id)?.name ?? '—'
/** Where the shop's payouts go now (the API lists the account per shop, not per payout). */
const account = (id: string) => payoutAccount(shopRow(id)?.maskedAccount ?? null)
const amount = (p: EarningsEntry) => formatMinor(Math.abs(Number(p.amountMinor)), p.currency, shopRow(p.shopId)?.minorUnits ?? 2)

const drawerOpen = ref(false)
const selected = ref<EarningsEntry | null>(null)
function view(p: EarningsEntry) {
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
        <span class="hidden xl:inline">Download statement</span>
      </BaseButton>
    </template>

    <!-- Couldn't load -->
    <div
      v-if="status === 'error'"
      class="flex flex-col items-center gap-3 rounded-card border border-line bg-surface px-5 py-10 text-center"
      role="alert"
    >
      <p class="text-[17px] font-bold text-ink">
        We couldn't load your payouts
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

    <template v-else>
      <!-- Table: tablets and up -->
      <div
        class="hidden overflow-x-auto rounded-card border border-line bg-surface transition-opacity md:block"
        :class="status === 'loading' && payouts.length ? 'opacity-60' : ''"
        :aria-busy="status === 'loading'"
      >
        <table class="w-full min-w-[860px] text-[15px] text-ink">
          <thead class="bg-table-head">
            <tr>
              <th
                v-if="all"
                :class="th"
              >
                Shop
              </th>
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
              v-for="p in payouts"
              :key="p.id"
              class="h-[70px] border-t border-line"
            >
              <td
                v-if="all"
                :class="[td, 'font-semibold']"
              >
                {{ shopName(p.shopId) }}
              </td>
              <!-- The API has no short payout reference yet. -->
              <td :class="[td, 'font-bold text-faint']">
                —
              </td>
              <td :class="td">
                {{ formatPayoutTime(p.effectiveAt) }}
              </td>
              <td :class="td">
                <button
                  type="button"
                  :class="linkClass"
                  aria-haspopup="dialog"
                  @click="view(p)"
                >
                  See orders<span class="sr-only"> in the payout of {{ formatPayoutTime(p.effectiveAt) }}</span>
                </button>
              </td>
              <td :class="td">
                <span
                  v-if="account(p.shopId)"
                  class="flex items-center gap-2.5 whitespace-nowrap"
                >
                  <span
                    class="rounded-badge px-2 py-1 text-[10px] font-extrabold uppercase tracking-[0.04em]"
                    :class="account(p.shopId)!.mpesa ? 'bg-pay-mpesa text-white' : 'bg-chip text-ink'"
                  >{{ account(p.shopId)!.mpesa ? 'M-Pesa' : 'Bank' }}</span>
                  {{ account(p.shopId)!.short }}
                </span>
                <span
                  v-else
                  class="text-faint"
                >—</span>
              </td>
              <td :class="[td, 'text-right font-bold']">
                {{ amount(p) }}
              </td>
              <td :class="td">
                <BaseTag :tone="payoutStatus(p.state).tone">
                  {{ payoutStatus(p.state).label }}
                </BaseTag>
              </td>
              <td :class="[td, 'text-right']">
                <button
                  type="button"
                  :class="linkClass"
                  aria-haspopup="dialog"
                  @click="view(p)"
                >
                  View<span class="sr-only"> payout of {{ formatPayoutTime(p.effectiveAt) }}</span>
                </button>
              </td>
            </tr>
            <template v-if="status === 'loading' && !payouts.length">
              <tr
                v-for="n in 4"
                :key="n"
                class="h-[70px] border-t border-line"
              >
                <td
                  :colspan="all ? 8 : 7"
                  class="px-6"
                >
                  <span class="block h-4 w-full animate-pulse rounded-sm bg-chip" />
                </td>
              </tr>
            </template>
            <tr v-else-if="!payouts.length">
              <td
                :colspan="all ? 8 : 7"
                class="h-[70px] border-t border-line px-6 text-soft"
              >
                No payouts in these dates.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Cards: phones. The whole card opens the payout. -->
      <ul
        class="flex flex-col gap-3 md:hidden"
        :aria-busy="status === 'loading'"
      >
        <li
          v-for="p in payouts"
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
                <span class="block font-bold text-ink">{{ all ? shopName(p.shopId) : 'Payout' }}</span>
                <span class="block text-sm text-soft">{{ formatPayoutTime(p.effectiveAt) }} · See orders</span>
              </span>
              <span class="shrink-0 font-bold text-ink">{{ amount(p) }}</span>
            </span>
            <span class="mt-3 flex items-center gap-2.5 border-t border-line pt-3 text-sm text-ink">
              <template v-if="account(p.shopId)">
                <span
                  class="rounded-badge px-1.5 py-0.5 text-[10px] font-extrabold uppercase"
                  :class="account(p.shopId)!.mpesa ? 'bg-pay-mpesa text-white' : 'bg-chip text-ink'"
                >{{ account(p.shopId)!.mpesa ? 'M-Pesa' : 'Bank' }}</span>
                <span class="min-w-0 truncate">{{ account(p.shopId)!.short }}</span>
              </template>
              <BaseTag
                :tone="payoutStatus(p.state).tone"
                class="ml-auto"
              >
                {{ payoutStatus(p.state).label }}
              </BaseTag>
              <IconChevronRight class="shrink-0 text-faint" />
            </span>
          </button>
        </li>
        <template v-if="status === 'loading' && !payouts.length">
          <li
            v-for="n in 3"
            :key="n"
            class="h-[118px] animate-pulse rounded-card bg-chip"
          />
        </template>
        <li
          v-else-if="!payouts.length"
          class="rounded-card border border-line bg-surface p-4 text-soft"
        >
          No payouts in these dates.
        </li>
      </ul>

      <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <p class="text-sm leading-[1.5] text-soft sm:text-[15px]">
          {{ all ? 'Each shop has its own payout schedule.' : shop ? scheduleNote(shop) : '' }}
          {{ all ? 'Change it in' : 'Change this in' }}
          <NuxtLink
            to="/settings/payout"
            class="rounded-sm font-semibold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
          >Settings › Payout</NuxtLink>.
        </p>
        <BaseButton
          v-if="hasMore"
          variant="secondary"
          size="sm"
          class="w-full shrink-0 sm:w-auto sm:min-w-[200px]"
          :loading="moreStatus === 'loading'"
          @click="loadMore()"
        >
          {{ moreStatus === 'error' ? 'Try again' : 'Load more' }}
        </BaseButton>
      </div>
    </template>

    <EarningsPayoutDrawer
      v-model:open="drawerOpen"
      :payout="selected"
      :shop-name="selected ? shopName(selected.shopId) : ''"
      :account="selected ? account(selected.shopId)?.full ?? '' : ''"
      :minor-units="selected ? shopRow(selected.shopId)?.minorUnits ?? 2 : 2"
      :show-shop="all"
    />
    <EarningsStatementModal v-model:open="statementOpen" />
  </EarningsShell>
</template>
