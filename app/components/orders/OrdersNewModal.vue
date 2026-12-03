<script setup lang="ts">
import type { Order } from '~/composables/useOrders'

/**
 * "New order": countdown to accept, items, ready-in time and the rider switch.
 * Phones: full-screen sheet with the buttons pinned. Wider screens: a centred pop-up.
 */
const props = defineProps<{ order: Order | null }>()
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ decline: [id: string] }>()

const dialog = ref<HTMLDialogElement | null>(null)
const titleId = useId()
const { visible, onCancel } = useDialogTransition(dialog, open)
const now = useOrdersNow()
const { accept } = useOrders()

const readyIn = ref<number>(20)
const withRider = ref(true)
watch(() => [open.value, props.order?.id], () => {
  if (open.value && props.order) {
    readyIn.value = suggestedReady(props.order)
    withRider.value = true
  }
}, { immediate: true })

const o = computed(() => props.order)
const left = computed(() => (o.value ? acceptLeft(o.value, now.value) : { ms: 0, label: '0:00' }))

// Countdown ring (SVG attributes, so no runtime class names).
const R = 44
const CIRC = 2 * Math.PI * R
const dash = computed(() => CIRC * Math.min(1, left.value.ms / ACCEPT_WINDOW_MS))

const lines = computed(() => o.value?.lines.filter(l => l.qty > 0) ?? [])
const riderBy = computed(() => orderClock(new Date(now.value + readyIn.value * 60_000).toISOString()))

function onAccept() {
  if (!o.value) return
  accept(o.value.id, readyIn.value, withRider.value)
  open.value = false
}
function onDecline() {
  if (!o.value) return
  const id = o.value.id
  open.value = false
  emit('decline', id)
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
        v-if="o"
        class="pointer-events-auto flex h-full w-full flex-col overflow-hidden bg-surface transition-[transform,opacity] will-change-transform sm:h-auto sm:max-h-[94dvh] sm:max-w-[860px] sm:rounded-modal"
        :class="visible
          ? 'translate-y-0 opacity-100 duration-700 ease-out-expo sm:scale-100'
          : 'translate-y-full duration-300 ease-in sm:translate-y-4 sm:scale-[0.97] sm:opacity-0'"
      >
        <!-- Dark header: countdown, amount, where -->
        <header class="relative flex items-center gap-4 bg-g-900 px-5 pb-5 pt-[max(20px,env(safe-area-inset-top))] text-white sm:gap-6 sm:px-9 sm:py-8">
          <div class="relative size-[84px] shrink-0 sm:size-[120px]">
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
          <div class="min-w-0 flex-1">
            <p class="text-overline uppercase text-g-300">
              New order · {{ o.id }}
            </p>
            <h2
              :id="titleId"
              class="mt-1 text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-[38px]"
            >
              {{ formatKsh(orderTotal(o)) }}
            </h2>
            <p class="mt-1 text-sm text-nav-text sm:text-[17px]">
              {{ o.fulfilment === 'Pickup' ? o.customer : o.area }} · placed {{ orderClock(o.placedAt) }} · paid
            </p>
            <span class="mt-2 inline-flex items-center gap-1.5 rounded-badge bg-g-800 px-2 py-1 text-[13px] font-bold">
              <IconBike
                v-if="o.fulfilment === 'Delivery'"
                :size="14"
              />
              <IconShoppingBag
                v-else
                :size="14"
              />
              {{ o.fulfilment }}
            </span>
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
          <!-- Items -->
          <div class="rounded-card border border-line px-4 sm:px-5">
            <ul>
              <li
                v-for="l in lines"
                :key="l.id"
                class="flex gap-3 border-b border-line py-3.5 sm:gap-5"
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
                    class="mt-2 inline-block rounded-sm bg-warning-bg px-2.5 py-1 text-sm font-semibold text-warning"
                  >Note: {{ l.note }}</span>
                </span>
                <span class="shrink-0 font-bold text-ink">{{ formatKsh(lineTotal(l)) }}</span>
              </li>
            </ul>
            <dl class="text-[15px]">
              <div class="flex justify-between gap-4 border-b border-line py-3 pl-10 sm:pl-12">
                <dt class="text-soft">
                  Items
                </dt>
                <dd class="text-soft">
                  {{ formatKsh(itemsTotal(o)) }}
                </dd>
              </div>
              <div class="flex justify-between gap-4 border-b border-line py-3 pl-10 sm:pl-12">
                <dt class="text-soft">
                  Packaging
                </dt>
                <dd class="text-soft">
                  {{ formatKsh(o.packaging) }}
                </dd>
              </div>
              <div class="flex justify-between gap-4 py-3.5 pl-10 text-[17px] font-bold text-ink sm:pl-12">
                <dt>You'll receive</dt>
                <dd>{{ formatKsh(orderTotal(o)) }}</dd>
              </div>
            </dl>
          </div>

          <!-- Ready in -->
          <fieldset class="mt-5">
            <div class="flex flex-wrap items-center gap-x-4 gap-y-2.5">
              <legend class="float-left text-[16px] font-bold text-ink">
                Ready in
              </legend>
              <div class="grid w-full grid-cols-4 gap-2 sm:flex sm:w-auto">
                <label
                  v-for="m in READY_IN_OPTIONS"
                  :key="m"
                  class="flex h-12 cursor-pointer items-center justify-center rounded-input border px-3 text-[15px] font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-g-500 sm:min-w-[90px]"
                  :class="readyIn === m ? 'border-g-500 bg-g-25 text-g-700' : 'border-line text-ink hover:border-field'"
                >
                  <input
                    v-model="readyIn"
                    type="radio"
                    name="ready-in"
                    :value="m"
                    class="sr-only"
                  >
                  {{ m }} min
                </label>
              </div>
              <p class="text-sm text-soft sm:ml-auto">
                Suggested from prep times
              </p>
            </div>
          </fieldset>

          <!-- Rider -->
          <div
            v-if="o.fulfilment === 'Delivery'"
            class="mt-4 flex items-center gap-3.5 rounded-card border border-line p-3.5 sm:p-4"
          >
            <span
              class="grid size-11 shrink-0 place-items-center rounded-sm bg-g-900 text-g-300"
              aria-hidden="true"
            >
              <IconBike :size="20" />
            </span>
            <p class="min-w-0 flex-1">
              <span
                id="request-rider-label"
                class="block text-[15px] font-bold leading-[1.35] text-ink sm:text-[16px]"
              >Request a Koko rider when I accept</span>
              <span class="mt-0.5 block text-sm leading-[1.4] text-soft">They'll arrive before {{ riderBy }}. You can also request later.</span>
            </p>
            <BaseSwitch
              v-model="withRider"
              aria-labelledby="request-rider-label"
            />
          </div>
        </div>

        <footer class="flex gap-3 border-t border-line px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-3.5 sm:px-9 sm:pb-8 sm:pt-5">
          <BaseButton
            variant="secondary"
            class="w-[34%] shrink-0 sm:w-[210px]"
            @click="onDecline"
          >
            Decline
          </BaseButton>
          <BaseButton
            class="flex-1"
            @click="onAccept"
          >
            Accept order
          </BaseButton>
        </footer>
      </div>
    </div>
  </dialog>
</template>
