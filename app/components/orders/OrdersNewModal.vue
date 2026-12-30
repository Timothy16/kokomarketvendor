<script setup lang="ts">
import type { OrderRef } from '~/composables/useOrderDialogs'

/**
 * "New order": countdown to accept, items and money. Accept and Decline aren't connected yet
 * ("Coming soon"); View order opens it on the live board.
 * Phones: full-screen sheet with the buttons pinned. Wider screens: a centred pop-up.
 */
const props = defineProps<{ order: OrderRef | null }>()
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ view: [order: OrderRef] }>()

const dialog = ref<HTMLDialogElement | null>(null)
const titleId = useId()
const { visible, onCancel } = useDialogTransition(dialog, open)
const now = useOrdersNow()
const { details: o, loading, error, refresh } = useOrderDetails(toRef(props, 'order'), open)

/** Still waiting for an answer (it may have been answered elsewhere since it arrived). */
const waiting = computed(() => o.value?.state === 'new')
const left = computed(() => acceptLeft(o.value?.acceptBy ?? null, now.value))

// Countdown ring (SVG attributes, so no runtime class names): time left of the whole accept window.
const R = 44
const CIRC = 2 * Math.PI * R
const dash = computed(() => {
  const x = o.value
  const windowMs = x?.acceptBy ? new Date(x.acceptBy).getTime() - new Date(x.placedAt).getTime() : 0
  return windowMs > 0 ? CIRC * Math.min(1, left.value.ms / windowMs) : 0
})

function onView() {
  if (!props.order) return
  const order = props.order
  open.value = false
  emit('view', order)
}
</script>

<template>
  <dialog
    ref="dialog"
    :aria-labelledby="titleId"
    class="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden bg-transparent p-0 text-ink backdrop:bg-transparent"
    @cancel="onCancel"
    @close="open = false"
  >
    <div
      class="absolute inset-0 bg-overlay transition-opacity ease-out"
      :class="visible ? 'opacity-100 duration-500' : 'opacity-0 duration-300'"
      aria-hidden="true"
      @click="open = false"
    />

    <div class="pointer-events-none absolute inset-0 flex items-end justify-center sm:items-center sm:p-6">
      <div
        v-if="order"
        class="pointer-events-auto flex h-full w-full flex-col overflow-hidden bg-surface transition-[transform,opacity] will-change-transform sm:h-auto sm:max-h-[94dvh] sm:max-w-[860px] sm:rounded-modal"
        :class="visible
          ? 'translate-y-0 opacity-100 duration-700 ease-out-expo sm:scale-100'
          : 'translate-y-full duration-300 ease-in sm:translate-y-4 sm:scale-[0.97] sm:opacity-0'"
      >
        <!-- Dark header: countdown, amount, where -->
        <header class="relative flex items-center gap-4 bg-g-900 px-5 pb-5 pt-[max(20px,env(safe-area-inset-top))] text-white sm:gap-6 sm:px-9 sm:py-8">
          <div
            v-if="o && waiting"
            class="relative size-[84px] shrink-0 sm:size-[120px]"
          >
            <svg
              viewBox="0 0 100 100"
              class="size-full -rotate-90"
              aria-hidden="true"
            >
              <circle
                cx="50"
                cy="50"
                :r="R"
                fill="none"
                stroke-width="7"
                class="stroke-g-800"
              />
              <circle
                cx="50"
                cy="50"
                :r="R"
                fill="none"
                stroke-width="7"
                stroke-linecap="round"
                :stroke-dasharray="`${dash} ${CIRC}`"
                class="stroke-g-300 transition-[stroke-dasharray] duration-1000 ease-linear"
              />
            </svg>
            <p class="absolute inset-0 flex flex-col items-center justify-center">
              <span
                class="text-[22px] font-extrabold tabular-nums leading-none sm:text-[30px]"
                role="timer"
                :aria-label="`${left.label} left to accept`"
              >{{ left.label }}</span>
              <span class="mt-1 text-[11px] text-muted-dark sm:text-xs">to accept</span>
            </p>
          </div>
          <div class="min-w-0 flex-1 pr-9 sm:pr-10">
            <p class="text-overline uppercase text-g-300">
              {{ !o || waiting ? 'New order' : orderOutcome(o).label }}<template v-if="o">
                · {{ o.code }}
              </template><template v-if="order?.shopName">
                · {{ order.shopName }}
              </template>
            </p>
            <h2
              :id="titleId"
              class="mt-1 text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-[38px]"
            >
              {{ o ? formatAmount(o.money.youReceive) : 'New order' }}
            </h2>
            <template v-if="o">
              <p class="mt-1 text-sm text-nav-text sm:text-[17px]">
                {{ o.type === 'pickup' ? o.customer.name : (o.area || o.customer.name) }} · placed {{ orderClock(o.placedAt) }} · paid
              </p>
              <span class="mt-2 inline-flex items-center gap-1.5 rounded-badge bg-g-800 px-2 py-1 text-[13px] font-bold">
                <IconBike
                  v-if="o.type === 'delivery'"
                  :size="14"
                />
                <IconShoppingBag
                  v-else
                  :size="14"
                />
                {{ typeLabel(o.type) }}
              </span>
            </template>
          </div>
          <button
            type="button"
            class="absolute right-3 top-[max(12px,env(safe-area-inset-top))] grid size-10 place-items-center rounded-full text-nav-text transition-colors hover:bg-g-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-300 sm:right-4 sm:top-4"
            aria-label="Close (the order stays in New)"
            @click="open = false"
          >
            <IconX />
          </button>
        </header>

        <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-9 sm:py-7">
          <div
            v-if="loading"
            class="flex flex-col gap-3"
            aria-busy="true"
            aria-label="Loading order"
          >
            <span class="block h-14 animate-pulse rounded-card bg-chip" />
            <span class="block h-14 animate-pulse rounded-card bg-chip" />
            <span class="block h-24 animate-pulse rounded-card bg-chip" />
          </div>
          <div
            v-else-if="error"
            class="flex flex-col items-center gap-3 px-5 py-8 text-center"
            role="alert"
          >
            <p class="text-[17px] font-bold text-ink">
              We couldn't load this order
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
            <p
              v-if="!waiting"
              class="mb-4 rounded-input bg-chip px-4 py-3 text-[15px] text-ink"
            >
              This order is no longer waiting for an answer.
            </p>
            <OrdersItems :order="o" />
          </template>
        </div>

        <footer class="border-t border-line px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-3.5 sm:px-9 sm:pb-8 sm:pt-5">
          <OrdersActions
            v-if="order"
            :order="order"
            :code="o?.code ?? ''"
            :actions="o?.actions ?? []"
            :type="o?.type ?? 'pickup'"
            :ready-time="o?.readyTime ?? null"
            size="lg"
            @done="open = false"
          >
            <template #after>
              <BaseButton
                variant="secondary"
                class="basis-full sm:flex-1 sm:basis-auto"
                @click="onView"
              >
                View order
              </BaseButton>
            </template>
          </OrdersActions>
        </footer>
      </div>
    </div>
  </dialog>
</template>
