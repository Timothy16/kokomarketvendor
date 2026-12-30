<script setup lang="ts">
import type { OrderRef } from '~/composables/useOrderDialogs'

/** Order panel: progress, rider and customer, items and money, timeline, and the allowed actions. */
const props = defineProps<{ order: OrderRef | null }>()
const open = defineModel<boolean>('open', { default: false })

const { details: o, loading, error, refresh } = useOrderDetails(toRef(props, 'order'), open)
const { comingSoon } = useVendorToast()
const { changing } = useOrderDialogs()

function openChange() {
  if (props.order && o.value) changing.value = { order: props.order, details: o.value }
}

const isPickup = computed(() => o.value?.type === 'pickup')
const outcome = computed(() => (o.value ? orderOutcome(o.value) : null))
const riderName = computed(() => {
  const r = o.value?.rider
  return typeof r === 'string' ? r : r?.name ?? ''
})
const riderPhone = computed(() => {
  const r = o.value?.rider
  return r && typeof r === 'object' ? r.phone ?? '' : ''
})

const description = computed(() => {
  const x = o.value
  if (!x) return ''
  // With All shops, say whose order it is first.
  const shop = props.order?.shopName ? `${props.order.shopName} · ` : ''
  const placed = `${shop}Placed ${orderClock(x.placedAt)}`
  if (x.state === 'cancelled') return `${placed} · ${outcome.value!.label}`
  if (x.state === 'done' && x.handedOverAt) return `${placed} · ${isPickup.value ? 'Collected' : 'Delivered'} ${orderClock(x.handedOverAt)}`
  if (x.state === 'with_rider') return `${placed} · With the rider`
  if (x.state === 'ready' && x.readyAt) return `${placed} · Ready since ${orderClock(x.readyAt)}`
  if (x.state === 'preparing' && x.readyBy) return `${placed} · Ready by ${orderClock(x.readyBy)}`
  if (x.state === 'new' && x.acceptBy) return `${placed} · Accept by ${orderClock(x.acceptBy)}`
  return placed
})

/** Received → Preparing → Ready → Collected / Delivered. */
const steps = computed(() => {
  const x = o.value
  if (!x || x.state === 'cancelled') return []
  const labels = ['Received', 'Preparing', 'Ready', isPickup.value ? 'Collected' : 'Delivered']
  const current = { new: 0, preparing: 1, ready: 2, with_rider: 3, done: 4 }[x.state]
  return labels.map((label, i) => ({ label, state: i < current ? 'done' : i === current ? 'current' : 'todo' as 'done' | 'current' | 'todo' }))
})

const cancelNote = computed(() => {
  const x = o.value
  if (!x || x.state !== 'cancelled') return ''
  if (x.closeReason === 'shop_declined') return `You declined this order${x.declineReason ? ` · ${declineReasonText(x.declineReason)}` : ''}.`
  if (x.closeReason === 'shop_no_answer') return 'Missed: it wasn\'t answered in time.'
  if (x.closeReason === 'customer_cancelled') return 'The customer cancelled this order.'
  return `Cancelled${x.closeReason ? ` · ${humanize(x.closeReason)}` : ''}.`
})

const tel = (phone: string) => `tel:${phone.replace(/\s/g, '')}`
</script>

<template>
  <BaseDrawer
    v-model:open="open"
    :title="o?.code ?? 'Order'"
    :description="description"
  >
    <template #aside>
      <OrdersTypeTag
        v-if="o"
        :type="o.type"
        class="self-start sm:mt-1.5"
      />
    </template>

    <!-- Loading -->
    <div
      v-if="loading"
      class="flex flex-col gap-4"
      aria-busy="true"
      aria-label="Loading order"
    >
      <span class="block h-16 animate-pulse rounded-card bg-chip" />
      <span class="block h-20 animate-pulse rounded-card bg-chip" />
      <span class="block h-48 animate-pulse rounded-card bg-chip" />
    </div>

    <!-- Couldn't load -->
    <div
      v-else-if="error"
      class="flex flex-col items-center gap-3 rounded-card border border-line px-5 py-10 text-center"
      role="alert"
    >
      <p class="text-[17px] font-bold text-ink">
        {{ error === 'missing' ? 'This order isn\'t available' : 'We couldn\'t load this order' }}
      </p>
      <p class="text-[15px] text-soft">
        {{ error === 'missing' ? 'It may belong to another shop.' : 'Check your connection and try again.' }}
      </p>
      <BaseButton
        v-if="error === 'failed'"
        variant="secondary"
        size="sm"
        @click="refresh()"
      >
        Try again
      </BaseButton>
    </div>

    <template v-else-if="o">
      <!-- Progress -->
      <ol
        v-if="steps.length"
        class="grid grid-cols-4"
        aria-label="Order progress"
      >
        <li
          v-for="(step, i) in steps"
          :key="step.label"
          class="relative flex flex-col items-center text-center"
        >
          <span
            v-if="i < steps.length - 1"
            class="absolute left-[calc(50%+18px)] right-[calc(-50%+18px)] top-[15px] h-0.5"
            :class="steps[i + 1]!.state !== 'todo' ? 'bg-g-500' : 'bg-line'"
            aria-hidden="true"
          />
          <span
            class="relative grid size-8 place-items-center rounded-full"
            :class="{
              'bg-g-500 text-white': step.state === 'done',
              'border-2 border-g-500 bg-surface': step.state === 'current',
              'border-2 border-field bg-surface': step.state === 'todo',
            }"
            aria-hidden="true"
          >
            <IconCheck
              v-if="step.state === 'done'"
              :size="14"
            />
            <span
              v-else-if="step.state === 'current'"
              class="size-3 rounded-full bg-g-500"
            />
          </span>
          <span
            class="mt-2 text-[13px] font-semibold sm:text-sm"
            :class="step.state === 'current' ? 'text-g-700' : step.state === 'done' ? 'text-ink' : 'text-faint'"
          >
            {{ step.label }}<span class="sr-only"> ({{ step.state === 'done' ? 'done' : step.state === 'current' ? 'now' : 'not yet' }})</span>
          </span>
        </li>
      </ol>
      <p
        v-else
        class="rounded-input px-4 py-3 text-[15px]"
        :class="outcome?.tone === 'danger' ? 'bg-danger-bg text-danger' : 'bg-chip text-ink'"
      >
        {{ cancelNote }}
      </p>

      <!-- Rider (delivery) -->
      <div
        v-if="riderName"
        class="mt-6 flex items-center gap-3.5 rounded-card border border-g-100 bg-g-25 p-4"
      >
        <span
          class="grid size-12 shrink-0 place-items-center rounded-full bg-g-900 text-g-300"
          aria-hidden="true"
        ><IconBike :size="20" /></span>
        <p class="min-w-0 flex-1 text-[15px] leading-[1.4]">
          <span class="block text-sm text-soft">Rider</span>
          <span class="block font-bold text-ink">{{ riderName }}</span>
        </p>
        <a
          v-if="riderPhone"
          :href="tel(riderPhone)"
          class="grid size-11 shrink-0 place-items-center rounded-full bg-surface text-g-700 transition-colors hover:bg-g-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
          :aria-label="`Call ${riderName}`"
        >
          <IconPhoneCall />
        </a>
      </div>

      <!-- Customer -->
      <div class="mt-6 flex items-center gap-3.5 rounded-card border border-line p-4">
        <p class="min-w-0 flex-1 text-[15px] leading-[1.45]">
          <span class="block text-sm text-soft">{{ isPickup ? 'Collecting' : 'Delivering to' }}</span>
          <span class="block font-bold text-ink">{{ o.customer.name }}</span>
          <span
            v-if="!isPickup && o.area"
            class="block text-soft"
          >{{ o.area }}</span>
        </p>
        <a
          v-if="o.customer.phone"
          :href="tel(o.customer.phone)"
          class="grid size-11 shrink-0 place-items-center rounded-full bg-g-50 text-g-700 transition-colors hover:bg-g-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
          :aria-label="`Call ${o.customer.name}`"
        >
          <IconPhoneCall />
        </a>
      </div>

      <!-- Items and money -->
      <div class="mt-6 flex items-center justify-between gap-3">
        <h3 class="text-[17px] font-bold text-ink">
          Items
        </h3>
        <button
          v-if="o.actions.includes('change')"
          type="button"
          class="flex items-center gap-1.5 rounded-sm text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
          aria-haspopup="dialog"
          @click="openChange"
        >
          <IconPencil :size="16" />
          Change order
        </button>
      </div>
      <OrdersItems
        :order="o"
        class="mt-3"
      />

      <p
        v-if="o.money.status === 'waiting'"
        class="mt-4 flex items-start gap-3 rounded-card bg-g-25 p-4 text-[15px] leading-[1.45] text-ink"
      >
        <IconLock class="mt-0.5 shrink-0 text-g-700" />
        <span>Customer has paid. <strong>Released to you</strong> as soon as {{ isPickup ? 'they collect it' : 'the rider delivers' }}.</span>
      </p>

      <!-- Timeline -->
      <h3 class="sr-only">
        History
      </h3>
      <p class="mt-5 text-sm leading-[1.9] text-soft sm:text-[15px]">
        <template
          v-for="(t, i) in o.timeline"
          :key="i"
        >
          <strong class="font-semibold text-ink">{{ orderClock(t.at) }}</strong> {{ timelineText(t.type) }}<template v-if="t.by">
            by {{ t.by }}
          </template><template v-if="t.note">
            ({{ t.note }})
          </template><template v-if="i < o.timeline.length - 1">
            ·
          </template>
        </template>
      </p>
    </template>

    <template #footer>
      <OrdersActions
        :order="order ?? { id: '', shopId: '', shopName: '' }"
        :code="o?.code ?? ''"
        :actions="o?.actions ?? []"
        :type="o?.type ?? 'pickup'"
        :ready-time="o?.readyTime ?? null"
        size="lg"
        class="min-w-0 flex-1"
      >
        <template #before>
          <BaseButton
            variant="secondary"
            class="w-14 shrink-0 max-sm:px-0 sm:w-[150px]"
            aria-label="Print"
            @click="comingSoon('Print')"
          >
            <IconPrinter />
            <span class="hidden sm:inline">Print</span>
          </BaseButton>
        </template>
      </OrdersActions>
    </template>
  </BaseDrawer>
</template>
