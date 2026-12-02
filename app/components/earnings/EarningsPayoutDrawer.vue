<script setup lang="ts">
import type { PayoutRecord } from '~/composables/useEarnings'

/** Payout detail (from "View"): progress, receipt, the order, what was paid and what the customer paid. */
const props = defineProps<{ payout: PayoutRecord | null }>()
const open = defineModel<boolean>('open', { default: false })
const { comingSoon } = useVendorToast()

const p = computed(() => props.payout)
const itemsTotal = computed(() => p.value?.items.reduce((n, i) => n + i.qty * i.price, 0) ?? 0)
const kokoShare = computed(() => (p.value ? Math.round(itemsTotal.value * KOKO_RATE[p.value.fulfilment]) : 0))
const deliveryFee = computed(() => (p.value?.fulfilment === 'Delivery' ? DELIVERY_FEE : 0))
const customerPaid = computed(() => itemsTotal.value + kokoShare.value + (p.value?.packaging ?? 0) + deliveryFee.value)
const paid = computed(() => p.value?.status === 'paid')

const steps = computed(() => {
  if (!p.value) return []
  return [
    { label: `Delivered ${formatClock(p.value.deliveredAt)}`, done: true },
    { label: paid.value ? 'Processing' : 'Retrying', done: paid.value },
    { label: paid.value ? `Paid ${formatClock(p.value.at)}` : 'Paid', done: paid.value },
  ]
})
</script>

<template>
  <BaseDrawer
    v-model:open="open"
    :title="p?.id ?? 'Payout'"
  >
    <template v-if="p">
      <div class="-mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <BaseTag :tone="PAYOUT_STATUS[p.status].tone">
          {{ PAYOUT_STATUS[p.status].label }}
        </BaseTag>
        <p class="text-[15px] text-soft">
          {{ formatPayoutTime(p.at) }} · {{ p.method }} · +254 712 ••• {{ p.accountTail }}
        </p>
      </div>

      <!-- Progress -->
      <ol
        class="mt-6 grid grid-cols-3"
        aria-label="Payout progress"
      >
        <li
          v-for="(step, i) in steps"
          :key="i"
          class="relative flex flex-col items-center text-center"
        >
          <span
            v-if="i < steps.length - 1"
            class="absolute left-[calc(50%+22px)] right-[calc(-50%+22px)] top-[15px] h-0.5"
            :class="steps[i + 1]?.done ? 'bg-g-500' : 'bg-line'"
            aria-hidden="true"
          />
          <span
            class="relative grid size-8 place-items-center rounded-full"
            :class="step.done ? 'bg-g-500 text-white' : i === 1 ? 'border-2 border-warning-solid bg-warning-bg text-warning' : 'border-2 border-field bg-surface'"
            aria-hidden="true"
          >
            <IconCheck
              v-if="step.done"
              :size="14"
            />
            <IconClock
              v-else-if="i === 1"
              :size="15"
            />
          </span>
          <span
            class="mt-2 text-sm font-semibold"
            :class="step.done ? 'text-ink' : 'text-soft'"
          >
            {{ step.label }}<span class="sr-only"> ({{ step.done ? 'done' : 'not yet' }})</span>
          </span>
        </li>
      </ol>

      <p class="mt-6 flex items-center justify-between gap-4 rounded-input bg-app px-4 py-3.5 text-[15px]">
        <span class="text-soft">{{ p.method }} receipt</span>
        <span class="font-bold tracking-wide text-ink">{{ p.receipt || 'Not yet' }}</span>
      </p>

      <h3 class="mt-5 border-b border-line pb-3 text-[15px] font-bold text-soft">
        Order {{ p.orderId }} · {{ p.fulfilment }} · {{ p.customer }}
      </h3>
      <ul>
        <li
          v-for="item in p.items"
          :key="item.name"
          class="flex items-center gap-4 border-b border-line py-3.5 text-[15px]"
        >
          <span class="w-7 shrink-0 font-bold text-soft">{{ item.qty }}×</span>
          <span class="min-w-0 flex-1 text-ink">{{ item.name }}</span>
          <span class="shrink-0 font-bold text-ink">{{ formatKsh(item.qty * item.price) }}</span>
        </li>
        <li class="flex items-center gap-4 border-b border-line py-3.5 text-[15px]">
          <span
            class="w-7 shrink-0"
            aria-hidden="true"
          />
          <span class="flex-1 text-soft">Packaging</span>
          <span class="font-bold text-ink">{{ formatKsh(p.packaging) }}</span>
        </li>
        <li
          v-if="p.held"
          class="flex items-center gap-4 border-b border-line py-3.5 text-[15px]"
        >
          <span
            class="w-7 shrink-0"
            aria-hidden="true"
          />
          <span class="flex-1 text-soft">Held for a complaint</span>
          <span class="font-bold text-danger-solid">-{{ formatKsh(p.held) }}</span>
        </li>
      </ul>

      <p class="mt-4 flex items-center justify-between gap-4 rounded-card border border-line px-5 py-4 text-[17px] font-bold text-ink">
        <span>{{ paid ? 'Paid to you' : 'To be paid to you' }}</span>
        <span>{{ formatKsh(p.amount) }}</span>
      </p>

      <section
        class="mt-4 rounded-card bg-app px-5 py-4"
        aria-labelledby="customer-paid-title"
      >
        <h3
          id="customer-paid-title"
          class="border-b border-line pb-3 text-[15px] font-bold text-ink"
        >
          What the customer paid
        </h3>
        <dl class="text-[15px]">
          <div class="flex justify-between gap-4 border-b border-line py-3">
            <dt class="text-soft">
              Your prices
            </dt>
            <dd class="font-bold text-ink">
              {{ formatKsh(itemsTotal) }}
            </dd>
          </div>
          <div class="flex justify-between gap-4 border-b border-line py-3">
            <dt class="text-soft">
              Koko Market {{ p.fulfilment === 'Delivery' ? '10% (delivery)' : '5% (pickup)' }}
            </dt>
            <dd class="font-bold text-ink">
              {{ formatKsh(kokoShare) }}
            </dd>
          </div>
          <div class="flex justify-between gap-4 border-b border-line py-3">
            <dt class="text-soft">
              Packaging
            </dt>
            <dd class="font-bold text-ink">
              {{ formatKsh(p.packaging) }}
            </dd>
          </div>
          <div
            v-if="deliveryFee"
            class="flex justify-between gap-4 border-b border-line py-3"
          >
            <dt class="text-soft">
              Delivery fee · Koko rider
            </dt>
            <dd class="font-bold text-ink">
              {{ formatKsh(deliveryFee) }}
            </dd>
          </div>
          <div class="flex justify-between gap-4 pt-3">
            <dt class="font-bold text-ink">
              Customer paid
            </dt>
            <dd class="font-bold text-ink">
              {{ formatKsh(customerPaid) }}
            </dd>
          </div>
        </dl>
      </section>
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
