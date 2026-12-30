<script setup lang="ts">
import type { EarningsEntry } from '#shared/types/vendor-api'

/**
 * One payout: when it was paid, where to, and the orders it paid (GET …/earnings/payouts/{id}).
 * Shows only what the API sends; the PDF waits for the API ("Coming soon").
 */
const props = withDefaults(defineProps<{
  payout: EarningsEntry | null
  shopName?: string
  /** "+254 711 ••• 444" */
  account?: string
  minorUnits?: number
  showShop?: boolean
}>(), { shopName: '', account: '', minorUnits: 2, showShop: false })
const open = defineModel<boolean>('open', { default: false })
const { comingSoon } = useVendorToast()

const p = computed(() => props.payout)
const { orders, hasMore, status, moreStatus, load, loadMore } = usePayoutDetails(p)

const money = (minor: string | number) => formatMinor(minor, p.value?.currency ?? 'KES', props.minorUnits)
const title = computed(() => (p.value
  ? `Payout · ${new Date(p.value.effectiveAt).toLocaleDateString('en-GB', { timeZone: NAIROBI_TIME_ZONE, weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '')}`
  : 'Payout'))
const subtitle = computed(() => (p.value
  ? [formatPayoutTime(p.value.effectiveAt), props.showShop ? props.shopName : '', props.account].filter(Boolean).join(' · ')
  : ''))
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`
</script>

<template>
  <BaseDrawer
    v-model:open="open"
    :title="title"
  >
    <template v-if="p">
      <div class="-mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <BaseTag :tone="payoutStatus(p.state).tone">
          {{ payoutStatus(p.state).label }}
        </BaseTag>
        <p class="text-[15px] text-soft">
          {{ subtitle }}
        </p>
      </div>

      <!-- The orders it paid -->
      <div
        v-if="status === 'loading'"
        class="mt-6 flex flex-col gap-3"
        aria-busy="true"
        aria-label="Loading the orders"
      >
        <span
          v-for="n in 3"
          :key="n"
          class="block h-12 animate-pulse rounded-input bg-chip"
        />
      </div>
      <div
        v-else-if="status === 'error'"
        class="mt-6 flex flex-col items-start gap-3 rounded-card border border-line px-5 py-4"
        role="alert"
      >
        <p class="text-[15px] text-ink">
          We couldn't load the orders in this payout.
        </p>
        <BaseButton
          variant="secondary"
          size="sm"
          @click="load()"
        >
          Try again
        </BaseButton>
      </div>
      <template v-else-if="status === 'ready'">
        <p class="mt-6 text-sm font-semibold text-soft">
          {{ plural(orders.length, 'order') }}{{ hasMore ? ' so far' : '' }}
        </p>
        <section
          v-for="o in orders"
          :key="o.id"
          class="mt-4"
          :aria-label="`Order ${o.orderNumber ?? ''}`"
        >
          <h3 class="border-b border-line pb-3 text-[15px] font-bold text-soft">
            {{ o.orderNumber ? `Order ${o.orderNumber}` : payoutStatus(o.kind).label }} · {{ formatPayoutTime(o.effectiveAt) }}
          </h3>
          <ul>
            <li
              v-for="(line, i) in o.lines ?? []"
              :key="i"
              class="flex items-center gap-4 border-b border-line py-3.5 text-[15px]"
            >
              <span class="w-7 shrink-0 font-bold text-soft">{{ line.quantity }}×</span>
              <span class="min-w-0 flex-1 text-ink">{{ line.name }}</span>
              <span class="shrink-0 font-bold text-ink">{{ money(line.quantity * line.unitMinor) }}</span>
            </li>
            <li
              v-if="o.packagingMinor"
              class="flex items-center gap-4 border-b border-line py-3.5 text-[15px]"
            >
              <span
                class="w-7 shrink-0"
                aria-hidden="true"
              />
              <span class="flex-1 text-soft">Packaging</span>
              <span class="font-bold text-ink">{{ money(o.packagingMinor) }}</span>
            </li>
            <li class="flex items-center justify-between gap-4 py-3 text-[15px]">
              <span class="text-soft">Order total</span>
              <span
                class="font-bold"
                :class="Number(o.amountMinor) < 0 ? 'text-danger-solid' : 'text-ink'"
              >{{ money(o.amountMinor) }}</span>
            </li>
          </ul>
        </section>
        <BaseButton
          v-if="hasMore"
          variant="secondary"
          size="sm"
          block
          class="mt-2"
          :loading="moreStatus === 'loading'"
          @click="loadMore()"
        >
          {{ moreStatus === 'error' ? 'Try again' : 'Load more orders' }}
        </BaseButton>
      </template>

      <p class="mt-4 flex items-center justify-between gap-4 rounded-card border border-line px-5 py-4 text-[17px] font-bold text-ink">
        <span>{{ p.state === 'paid_out' ? 'Paid to you' : 'To be paid to you' }}</span>
        <span>{{ money(Math.abs(Number(p.amountMinor))) }}</span>
      </p>
    </template>

    <template #footer>
      <BaseButton
        block
        @click="comingSoon('Download payout PDF')"
      >
        <IconDownload />
        Download payout PDF
      </BaseButton>
    </template>
  </BaseDrawer>
</template>
