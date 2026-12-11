<script setup lang="ts">
definePageMeta({ layout: 'vendor', vendorTitle: 'Earnings', approvalFeature: 'Earnings' })
useSeoMeta({ title: 'Earnings · Koko Market for Business' })

const shop = useSettingsShop()
const { summary, sales, todayLabel, monthStart } = useEarnings(shop)

const FREQUENCY_LABEL = { instant: 'Instant', daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' } as const
const payoutChip = computed(() => {
  const p = shop.value.payout
  const tail = p.account.replace(/\D/g, '').slice(-3)
  return [FREQUENCY_LABEL[p.frequency], p.method, tail].filter(Boolean).join(' · ')
})
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`
</script>

<template>
  <EarningsShell>
    <!-- Today: paid / on the way / in a complaint / this month -->
    <ul
      class="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4 xl:gap-5"
      aria-label="Your money"
    >
      <li class="col-span-2 flex flex-col rounded-card bg-g-900 px-5 py-[18px] text-white sm:col-span-1 sm:px-6">
        <p class="flex items-center gap-2 text-[15px] text-nav-text">
          <IconWallet :size="17" />
          Paid today
        </p>
        <p class="mt-2 text-kpi leading-[1.15] text-white">
          {{ formatKsh(summary.paidToday) }}
        </p>
        <p class="mt-1.5 text-sm text-muted-dark">
          {{ plural(summary.paidTodayOrders, 'order') }}, each paid when delivered
        </p>
        <p class="mt-2.5 self-start rounded-badge bg-g-800 px-2.5 py-1 text-sm font-bold text-white">
          {{ payoutChip }}
        </p>
      </li>

      <li class="flex min-w-0 flex-col rounded-card border border-line bg-surface px-4 py-4 sm:px-5 sm:py-[18px]">
        <p class="flex items-center gap-2 text-sm text-soft sm:text-[15px]">
          <IconBike
            :size="17"
            class="shrink-0"
          />
          On the way
        </p>
        <p class="mt-auto pt-3 text-[24px] font-extrabold leading-[1.15] tracking-[-0.035em] text-warning sm:text-kpi sm:leading-[1.15]">
          {{ formatKsh(summary.onTheWay) }}
        </p>
        <p class="mt-1.5 text-caption leading-[1.35] text-soft sm:text-sm">
          {{ plural(summary.onTheWayOrders, 'order') }} · paid once delivered or collected
        </p>
      </li>

      <li class="flex min-w-0 flex-col rounded-card border border-line bg-surface px-4 py-4 sm:px-5 sm:py-[18px]">
        <p class="flex items-center gap-2 text-sm text-soft sm:text-[15px]">
          <IconFlag
            :size="17"
            class="shrink-0"
          />
          In a complaint
        </p>
        <p
          class="mt-auto pt-3 text-[24px] font-extrabold leading-[1.15] tracking-[-0.035em] sm:text-kpi sm:leading-[1.15]"
          :class="summary.held ? 'text-danger-solid' : 'text-ink'"
        >
          {{ formatKsh(summary.held) }}
        </p>
        <p class="mt-1.5 text-caption leading-[1.35] text-soft sm:text-sm">
          <NuxtLink
            v-if="summary.heldCount"
            to="/complaints"
            class="rounded-sm hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
          >{{ plural(summary.heldCount, 'case') }}</NuxtLink>
          <template v-else>
            No cases
          </template>
          · held until it's closed
        </p>
      </li>

      <li class="col-span-2 flex min-w-0 flex-col rounded-card border border-line bg-surface px-4 py-4 sm:col-span-1 sm:px-5 sm:py-[18px]">
        <p class="flex items-center gap-2 text-sm text-soft sm:text-[15px]">
          <IconCalendar
            :size="17"
            class="shrink-0"
          />
          Paid this month
        </p>
        <p class="mt-auto pt-3 text-[24px] font-extrabold leading-[1.15] tracking-[-0.035em] text-ink sm:text-kpi sm:leading-[1.15]">
          {{ formatKsh(summary.paidThisMonth) }}
        </p>
        <p class="mt-1.5 text-caption leading-[1.35] text-soft sm:text-sm">
          {{ monthStart }}
        </p>
      </li>
    </ul>

    <div class="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_400px] xl:gap-6">
      <EarningsSalesChart :days="sales" />

      <section
        class="rounded-card border border-line bg-surface p-5 sm:p-6"
        aria-labelledby="today-title"
      >
        <div class="flex items-baseline justify-between gap-4">
          <h2
            id="today-title"
            class="text-lg font-bold leading-[1.3] text-ink"
          >
            Today so far
          </h2>
          <p class="text-sm text-soft sm:text-[15px]">
            {{ todayLabel }}
          </p>
        </div>
        <dl class="mt-2">
          <div class="flex items-center justify-between gap-4 border-b border-line py-3.5">
            <dt>
              <span class="block text-[16px] text-ink">Item sales</span>
              <span class="block text-sm text-soft">{{ plural(summary.orders, 'order') }}, at your prices</span>
            </dt>
            <dd class="shrink-0 font-bold text-ink">
              {{ formatKsh(summary.itemSales) }}
            </dd>
          </div>
          <div class="flex items-center justify-between gap-4 border-b border-line py-3.5">
            <dt>
              <span class="block text-[16px] text-ink">Packaging</span>
              <span class="block text-sm text-soft">{{ summary.orders }} orders × KSh 100</span>
            </dt>
            <dd class="shrink-0 font-bold text-ink">
              {{ formatKsh(summary.packaging) }}
            </dd>
          </div>
          <div
            v-for="c in summary.deductions"
            :key="c.id"
            class="flex items-center justify-between gap-4 border-b border-line py-3.5"
          >
            <dt class="min-w-0">
              <span class="block text-[16px] text-ink">{{ c.status === 'refunded' ? 'Refunded for a complaint' : 'Held for a complaint' }}</span>
              <span class="block truncate text-sm text-soft">{{ c.id }} · {{ c.detail }}</span>
            </dt>
            <dd class="shrink-0 font-bold text-danger-solid">
              -{{ formatKsh(c.amount) }}
            </dd>
          </div>
          <div class="flex items-center justify-between gap-4 border-b-2 border-ink py-3.5">
            <dt>
              <span class="block text-[16px] text-ink">Koko Market 5% / 10% and delivery</span>
              <span class="block text-sm text-soft">Paid by customers, on top of your prices</span>
            </dt>
            <dd class="shrink-0 font-bold text-g-700">
              KSh 0
            </dd>
          </div>
          <div class="flex items-center justify-between gap-4 pb-1 pt-4">
            <dt class="text-lg font-bold text-ink">
              You earn
            </dt>
            <dd class="text-lg font-extrabold text-ink">
              {{ formatKsh(summary.youEarn) }}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  </EarningsShell>
</template>
