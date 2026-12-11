<script setup lang="ts">
definePageMeta({ layout: 'vendor', vendorTitle: 'Complaints', approvalFeature: 'Complaints' })
useSeoMeta({ title: 'Complaints · Koko Market for Business' })

const { cases, openCases, closedCases } = useComplaints()

// As in the design: "Open" lists every case (open ones first), "Closed" only the closed ones.
const tab = ref<'open' | 'closed'>('open')
const ORDER = { 'needs-reply': 0, 'under-review': 1, 'refunded': 2, 'closed-paid': 3 } as const
const rows = computed(() => (tab.value === 'open' ? [...cases.value] : [...closedCases.value])
  .sort((a, b) => ORDER[a.status] - ORDER[b.status]))

const th = 'h-[46px] px-4 text-left align-middle text-xs font-bold uppercase tracking-[0.03em] text-faint first:pl-6 last:pr-6'
const td = 'px-4 align-middle first:pl-6 last:pr-6'
const linkClass = 'rounded-sm text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500'
const tabClass = (active: boolean) => [
  'h-10 flex-1 rounded-input px-4 text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 sm:flex-none',
  active ? 'bg-g-50 text-g-700' : 'text-soft hover:text-ink',
]
</script>

<template>
  <div class="mx-auto flex w-full max-w-[1200px] flex-col gap-4">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h2 class="text-[22px] font-extrabold leading-[1.2] tracking-[-0.03em] text-ink">
          Complaint cases
        </h2>
        <p class="text-[15px] text-soft">
          Money for these orders is held until each case is closed
        </p>
      </div>
      <div
        class="flex shrink-0 gap-1 rounded-card border border-line bg-surface p-1"
        role="group"
        aria-label="Show cases"
      >
        <button
          type="button"
          :class="tabClass(tab === 'open')"
          :aria-pressed="tab === 'open'"
          @click="tab = 'open'"
        >
          Open · {{ openCases.length }}
        </button>
        <button
          type="button"
          :class="tabClass(tab === 'closed')"
          :aria-pressed="tab === 'closed'"
          @click="tab = 'closed'"
        >
          Closed
        </button>
      </div>
    </div>

    <!-- Table: tablets and up -->
    <div class="hidden overflow-x-auto rounded-card border border-line bg-surface md:block">
      <table class="w-full min-w-[820px] text-[15px] text-ink">
        <thead class="bg-table-head">
          <tr>
            <th :class="th">
              Case
            </th>
            <th :class="th">
              Order
            </th>
            <th :class="th">
              Problem
            </th>
            <th :class="th">
              Amount
            </th>
            <th :class="th">
              Status
            </th>
            <th :class="th">
              Reply by
            </th>
            <th :class="th">
              <span class="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="c in rows"
            :key="c.id"
            class="h-[70px] border-t border-line"
            :class="{ 'bg-row-highlight': c.status === 'needs-reply' }"
          >
            <td :class="[td, 'font-bold']">
              {{ c.id }}
            </td>
            <td :class="td">
              {{ c.orderId }}
            </td>
            <td :class="td">
              <span class="block font-bold leading-[1.3]">{{ c.problem }}</span>
              <span class="block text-sm text-soft">{{ c.detail }}</span>
            </td>
            <td :class="[td, 'font-bold']">
              {{ formatKsh(c.amount) }}
            </td>
            <td :class="td">
              <ComplaintsStatusTag :status="c.status" />
            </td>
            <td :class="td">
              <span
                v-if="c.replyBy"
                class="flex items-center gap-1.5 font-bold text-warning"
              >
                <IconClock :size="16" />
                {{ timeLeft(c.replyBy) }} left
              </span>
              <span
                v-else
                class="text-soft"
              >—</span>
            </td>
            <td :class="[td, 'text-right']">
              <NuxtLink
                :to="`/complaints/${c.id}`"
                :class="linkClass"
              >
                Open<span class="sr-only"> case {{ c.id }}</span>
              </NuxtLink>
            </td>
          </tr>
          <tr v-if="!rows.length">
            <td
              colspan="7"
              class="h-[70px] border-t border-line px-6 text-soft"
            >
              No closed cases yet.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Cards: phones -->
    <ul class="flex flex-col gap-3 md:hidden">
      <li
        v-for="c in rows"
        :key="c.id"
      >
        <NuxtLink
          :to="`/complaints/${c.id}`"
          class="block rounded-card border p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
          :class="c.status === 'needs-reply' ? 'border-warning-solid/40 bg-row-highlight' : 'border-line bg-surface'"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <p class="font-bold leading-[1.3] text-ink">
                {{ c.problem }}
              </p>
              <p class="truncate text-sm text-soft">
                {{ c.detail }}
              </p>
            </div>
            <span class="shrink-0 font-bold text-ink">{{ formatKsh(c.amount) }}</span>
          </div>
          <div class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line pt-3 text-sm">
            <ComplaintsStatusTag :status="c.status" />
            <span
              v-if="c.replyBy"
              class="flex items-center gap-1 font-bold text-warning"
            >
              <IconClock :size="14" />
              {{ timeLeft(c.replyBy) }} left
            </span>
            <span class="ml-auto text-soft">{{ c.id }} · {{ c.orderId }}</span>
          </div>
        </NuxtLink>
      </li>
      <li
        v-if="!rows.length"
        class="rounded-card border border-line bg-surface p-4 text-soft"
      >
        No closed cases yet.
      </li>
    </ul>

    <p class="flex items-start gap-2 text-sm leading-[1.5] text-soft sm:text-[15px]">
      <IconInfo
        :size="16"
        class="mt-0.5 shrink-0"
      />
      If you don't reply in 24 hours, Koko Market decides using the customer's report. Problems caused by Koko riders never come off your payouts.
    </p>
  </div>
</template>
