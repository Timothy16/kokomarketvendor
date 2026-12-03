<script setup lang="ts">
import type { Order } from '~/composables/useOrders'

/** Order panel: progress, rider or customer, items (change / out of stock), money note, timeline and the next step. */
const props = defineProps<{ order: Order | null }>()
const open = defineModel<boolean>('open', { default: false })

const { requestRider, markReady, shopName, orders } = useOrders()
const { changeId, swap, deliveredId, incomingId } = useOrderDialogs()
const { shops } = useVendorAccount()
const { comingSoon } = useVendorToast()

const o = computed(() => props.order)
const lines = computed(() => o.value?.lines.filter(l => l.qty > 0) ?? [])
const removed = computed(() => o.value?.lines.filter(l => l.qty === 0) ?? [])
const editable = computed(() => o.value?.status === 'new' || o.value?.status === 'preparing')
const isPickup = computed(() => o.value?.fulfilment === 'Pickup')

const description = computed(() => {
  const x = o.value
  if (!x) return ''
  const placed = `Placed ${orderClock(x.placedAt)}`
  if (x.status === 'declined') return `${placed} · Declined`
  if (x.status === 'done' && x.doneAt) return `${placed} · ${isPickup.value ? 'Collected' : 'Delivered'} ${orderClock(x.doneAt)}`
  if (x.status === 'ready' && x.readyAt) return `${placed} · Ready since ${orderClock(x.readyAt)}`
  if (x.readyBy) return `${placed} · Ready by ${orderClock(x.readyBy)}`
  return placed
})

const steps = computed(() => {
  const x = o.value
  if (!x) return []
  const labels = isPickup.value ? ['Received', 'Preparing', 'Ready', 'Collected'] : ['Received', 'Preparing', 'With rider', 'Delivered']
  const reached = { new: 0, preparing: 1, ready: isPickup.value ? 2 : 1, done: 3, declined: 0 }[x.status]
  return labels.map((label, i) => ({ label, state: i < reached ? 'done' : i === reached ? 'current' : 'todo' as 'done' | 'current' | 'todo' }))
})

const payout = computed(() => {
  const shop = shops.value.find(s => s.id === o.value?.shopId)
  const p = shop?.payout
  if (!p) return { method: 'account', frequency: '' }
  return { method: p.method, frequency: { instant: 'Instant', daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' }[p.frequency] }
})

const minutesBefore = computed(() => {
  const x = o.value
  if (!x?.rider || !x.readyBy) return ''
  const diff = Math.round((new Date(x.readyBy).getTime() - new Date(x.rider.arrivesAt).getTime()) / 60_000)
  return diff > 0 ? `${diff} min before ready` : diff < 0 ? `${-diff} min after ready` : 'at ready time'
})

const tel = (phone: string) => `tel:${phone.replace(/\s/g, '')}`

const primary = computed(() => {
  const x = o.value
  if (!x) return null
  if (x.status === 'new') {
    return {
      label: 'Accept order',
      run: () => {
        open.value = false
        incomingId.value = x.id
      },
    }
  }
  if (x.status === 'preparing') {
    if (x.fulfilment === 'Delivery' && x.riderMode === 'koko' && !x.rider) return { label: 'Request rider', run: () => requestRider(x.id) }
    return { label: isPickup.value ? 'Ready for pickup' : 'Food is ready', run: () => markReady(x.id) }
  }
  if (x.status === 'ready') {
    if (isPickup.value) return { label: 'Mark collected', run: () => comingSoon('Mark collected') }
    if (x.riderMode === 'own') return { label: 'Mark delivered', run: () => (deliveredId.value = x.id) }
  }
  return null
})
</script>

<template>
  <BaseDrawer
    v-model:open="open"
    :title="o?.id ?? 'Order'"
    :description="description"
  >
    <template #aside>
      <OrdersTypeTag
        v-if="o"
        :type="o.fulfilment"
        class="self-start sm:mt-1.5"
      />
    </template>

    <template v-if="o">
      <p
        v-if="new Set(orders.map(x => x.shopId)).size > 1"
        class="-mt-1 mb-4 text-xs font-semibold uppercase tracking-[0.04em] text-g-700"
      >
        {{ shopName(o) }}
      </p>

      <!-- Progress -->
      <ol
        v-if="o.status !== 'declined'"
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
        class="rounded-input bg-danger-bg px-4 py-3 text-[15px] text-danger"
      >
        Declined: {{ o.declineReason }}. The customer got a full refund ({{ formatKsh(o.refunded) }}).
      </p>

      <!-- Rider (delivery) -->
      <template v-if="o.fulfilment === 'Delivery' && o.status !== 'declined' && o.status !== 'new'">
        <div
          v-if="o.riderMode === 'koko' && o.rider"
          class="mt-6 flex items-center gap-3.5 rounded-card border border-g-100 bg-g-25 p-4"
        >
          <span
            class="grid size-12 shrink-0 place-items-center rounded-full bg-g-900 text-sm font-bold text-g-300"
            aria-hidden="true"
          >{{ initialsOf(o.rider.name) }}</span>
          <p class="min-w-0 flex-1 text-[15px] leading-[1.4]">
            <span class="block text-sm text-soft">Koko rider</span>
            <span class="block font-bold text-ink">{{ o.rider.name }} · Bike {{ o.rider.bike }}</span>
            <span
              v-if="o.status === 'preparing'"
              class="block text-soft"
            >Arrives at your shop <strong class="text-g-700">{{ orderClock(o.rider.arrivesAt) }}</strong><template v-if="minutesBefore"> · {{ minutesBefore }}</template></span>
            <span
              v-else-if="o.status === 'ready'"
              class="block text-soft"
            >{{ o.rider.atShop ? 'At your shop now. Hand it over' : `Arrives ${orderClock(o.rider.arrivesAt)}` }}</span>
          </p>
          <a
            :href="tel(o.rider.phone)"
            class="grid size-11 shrink-0 place-items-center rounded-full bg-surface text-g-700 transition-colors hover:bg-g-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            :aria-label="`Call ${o.rider.name}`"
          >
            <IconPhoneCall />
          </a>
        </div>
        <div
          v-else-if="o.riderMode === 'koko' && o.status === 'preparing'"
          class="mt-6 rounded-card bg-warning-bg p-4 text-[15px]"
        >
          <p class="font-bold text-ink">
            No rider requested yet
          </p>
          <p class="text-warning">
            Request one so they arrive on time.
          </p>
        </div>
        <p
          v-else-if="o.riderMode === 'own'"
          class="mt-6 rounded-card border border-line p-4 text-[15px] leading-[1.45] text-soft"
        >
          <strong class="block text-ink">Your own rider delivers this order</strong>
          To {{ o.customer }} in {{ o.area }}.
        </p>
      </template>

      <!-- Customer (pickup) -->
      <div
        v-if="isPickup && o.status !== 'declined'"
        class="mt-6 flex items-center gap-3.5 rounded-card border border-line p-4"
      >
        <p class="min-w-0 flex-1 text-[15px] leading-[1.45]">
          <span class="block text-sm text-soft">Collecting</span>
          <span class="block font-bold text-ink">{{ o.customer }}</span>
          <span
            v-if="o.status === 'ready' && o.readyAt"
            class="block text-ink"
          >Told at {{ orderClock(o.readyAt) }} that it's ready<template v-if="o.customerReply"> · says "{{ o.customerReply }}"</template></span>
          <span
            v-else-if="o.status !== 'done'"
            class="block text-soft"
          >We tell them when you mark it ready.</span>
        </p>
        <a
          :href="tel(o.customerPhone)"
          class="grid size-11 shrink-0 place-items-center rounded-full bg-g-50 text-g-700 transition-colors hover:bg-g-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
          :aria-label="`Call ${o.customer}`"
        >
          <IconPhoneCall />
        </a>
      </div>

      <!-- Items -->
      <div class="mt-6 flex items-center justify-between gap-4">
        <h3 class="text-[17px] font-bold text-ink">
          Items
        </h3>
        <button
          v-if="editable && o.status !== 'new'"
          type="button"
          class="inline-flex items-center gap-1.5 rounded-sm px-1 py-1 text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
          aria-haspopup="dialog"
          @click="changeId = o.id"
        >
          <IconPencil :size="16" />
          Change order
        </button>
      </div>
      <div class="mt-3 rounded-card border border-line px-4 sm:px-5">
        <ul>
          <li
            v-for="l in lines"
            :key="l.id"
            class="flex gap-3 border-b border-line py-3.5 sm:gap-4"
          >
            <span class="w-7 shrink-0 font-bold text-ink">{{ l.qty }}×</span>
            <span class="min-w-0 flex-1">
              <span class="block text-[16px] text-ink">{{ l.name }}</span>
              <span
                v-if="l.options.length"
                class="mt-0.5 block text-sm font-semibold text-g-700"
              >With {{ l.options.map(x => `${x.name.toLowerCase()} (${formatKsh(x.price)})`).join(' · ') }}</span>
              <span
                v-else-if="l.label"
                class="mt-0.5 block text-sm text-soft"
              >{{ l.label }}</span>
              <span
                v-if="l.note"
                class="mt-1.5 inline-block rounded-sm bg-warning-bg px-2 py-0.5 text-sm font-semibold text-warning"
              >Note: {{ l.note }}</span>
              <span
                v-if="l.swap"
                class="mt-1.5 block text-sm text-warning"
              >Swap sent: {{ l.swap.name }} ({{ formatKsh(l.swap.price) }}). Waiting for the customer.</span>
              <button
                v-else-if="l.kind === 'grocery' && o.status === 'preparing'"
                type="button"
                class="mt-1 inline-flex rounded-sm text-sm font-semibold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
                aria-haspopup="dialog"
                @click="swap = { orderId: o.id, lineId: l.id }"
              >
                Item out of stock?
              </button>
            </span>
            <span class="shrink-0 font-bold text-ink">{{ formatKsh(lineTotal(l)) }}</span>
          </li>
          <li
            v-for="l in removed"
            :key="l.id"
            class="flex gap-3 border-b border-line py-3 text-faint sm:gap-4"
          >
            <span class="w-7 shrink-0">0×</span>
            <span class="min-w-0 flex-1 line-through">{{ l.name }}</span>
            <span class="shrink-0 text-sm">Removed</span>
          </li>
        </ul>
        <dl class="text-[15px]">
          <div class="flex justify-between gap-4 border-b border-line py-3 pl-10 sm:pl-11">
            <dt class="text-soft">
              Packaging
            </dt>
            <dd class="text-soft">
              {{ formatKsh(o.packaging) }}
            </dd>
          </div>
          <div
            v-if="o.refunded && o.status !== 'declined'"
            class="flex justify-between gap-4 border-b border-line py-3 pl-10 sm:pl-11"
          >
            <dt class="text-soft">
              Back to the customer
            </dt>
            <dd class="text-soft">
              {{ formatKsh(o.refunded) }}
            </dd>
          </div>
          <div class="flex justify-between gap-4 py-3.5 pl-10 text-[17px] font-bold text-ink sm:pl-11">
            <dt>{{ o.status === 'declined' ? 'You receive' : "You'll receive" }}</dt>
            <dd>{{ formatKsh(o.status === 'declined' ? 0 : orderTotal(o)) }}</dd>
          </div>
        </dl>
      </div>

      <p
        v-if="o.status !== 'declined' && o.status !== 'done'"
        class="mt-4 flex items-start gap-3 rounded-card bg-g-25 p-4 text-[15px] leading-[1.45] text-ink"
      >
        <IconLock class="mt-0.5 shrink-0 text-g-700" />
        <span>Customer has paid. <strong>Released to your {{ payout.method }}</strong> as soon as {{ isPickup ? 'they collect it' : 'the rider delivers' }}<template v-if="payout.frequency"> (your payout: {{ payout.frequency }})</template>.</span>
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
          <strong class="font-semibold text-ink">{{ orderClock(t.at) }}</strong> {{ t.text }}<template v-if="i < o.timeline.length - 1">
            ·
          </template>
        </template>
      </p>
    </template>

    <template #footer>
      <BaseButton
        variant="secondary"
        class="w-14 shrink-0 max-sm:px-0 sm:w-[190px]"
        aria-label="Print"
        @click="comingSoon('Print')"
      >
        <IconPrinter />
        <span class="hidden sm:inline">Print</span>
      </BaseButton>
      <BaseButton
        v-if="primary"
        class="flex-1"
        @click="primary.run()"
      >
        {{ primary.label }}
      </BaseButton>
      <p
        v-else-if="o?.status === 'ready'"
        class="flex flex-1 items-center justify-center rounded-btn bg-chip px-4 text-center text-[15px] font-semibold text-soft"
      >
        {{ o.rider?.atShop ? `${o.rider.name} is collecting` : 'Waiting for the rider' }}
      </p>
    </template>
  </BaseDrawer>
</template>
