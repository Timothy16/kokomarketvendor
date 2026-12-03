<script setup lang="ts">
import type { Order } from '~/composables/useOrders'

/** "Change order": reduce or remove what you can't make (never add). Shows the new total and the refund. */
const props = defineProps<{ order: Order | null }>()
const open = defineModel<boolean>('open', { default: false })
const { change } = useOrders()

const qty = ref<Record<string, number>>({})
const reason = ref('')
const error = ref('')

const lines = computed(() => props.order?.lines.filter(l => l.qty > 0) ?? [])

watch(open, (value) => {
  if (!value || !props.order) return
  qty.value = Object.fromEntries(lines.value.map(l => [l.id, l.qty]))
  reason.value = ''
  error.value = ''
})

const step = (id: string, by: number, max: number) => {
  qty.value[id] = Math.min(max, Math.max(0, (qty.value[id] ?? 0) + by))
  error.value = ''
}

const oldItems = computed(() => lines.value.reduce((n, l) => n + lineTotal(l), 0))
const newItems = computed(() => lines.value.reduce((n, l) => n + (qty.value[l.id] ?? l.qty) * lineUnit(l), 0))
const cut = computed(() => oldItems.value - newItems.value)
const packaging = computed(() => props.order?.packaging ?? 0)
const rate = computed(() => (props.order ? kokoRate(props.order) : 0))
const back = computed(() => Math.round(cut.value * (1 + rate.value)))
const changed = computed(() => cut.value > 0)

/** Reasons the customer sees, naming what was cut first. */
const reasons = computed(() => {
  const cutLines = lines.value.filter(l => (qty.value[l.id] ?? l.qty) < l.qty)
  const named = cutLines.flatMap(l => [`${l.name} has finished for today`, `We ran out of ${l.name.toLowerCase()}`])
  return [...named, 'Kitchen equipment problem', 'Other reason']
})
watch(reasons, (list) => {
  if (!list.includes(reason.value)) reason.value = list.length > 2 ? list[0]! : ''
})

function onSave() {
  if (!props.order || !changed.value) return
  if (newItems.value === 0) {
    error.value = 'To remove everything, decline the order instead.'
    return
  }
  if (!reason.value) {
    error.value = 'Pick a reason. The customer sees it.'
    return
  }
  change(props.order.id, { ...qty.value }, reason.value)
  open.value = false
}

const stepBtn = 'grid size-11 shrink-0 place-items-center rounded-sm border border-field bg-surface text-g-700 transition-colors hover:bg-g-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 disabled:cursor-not-allowed disabled:border-line disabled:text-faint disabled:hover:bg-surface sm:size-10'
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="`Change order ${order?.id ?? ''}`"
    description="Remove or reduce anything you can't make. You can't add items."
  >
    <ul class="rounded-card border border-line px-3.5 sm:px-5">
      <li
        v-for="l in lines"
        :key="l.id"
        class="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line py-3 last:border-0 sm:flex-nowrap"
      >
        <span
          class="min-w-0 flex-1 basis-full sm:basis-auto"
          :class="{ 'text-faint': qty[l.id] === 0 }"
        >
          <span
            class="block text-[16px]"
            :class="qty[l.id] === 0 ? 'line-through' : 'text-ink'"
          >{{ l.name }}</span>
          <span
            v-if="l.label || l.options.length"
            class="block text-sm"
            :class="qty[l.id] === 0 ? 'line-through' : 'text-soft'"
          >{{ l.options.length ? optionsSummary(l) : l.label }}</span>
        </span>
        <BaseTag
          v-if="qty[l.id] === 0"
          tone="danger"
        >
          Removed
        </BaseTag>
        <span
          class="flex items-center gap-2"
          :class="{ 'max-sm:ml-auto': qty[l.id] !== 0 }"
        >
          <button
            type="button"
            :class="stepBtn"
            :disabled="qty[l.id] === 0"
            :aria-label="`One less ${l.name}`"
            @click="step(l.id, -1, l.qty)"
          >
            <IconMinus />
          </button>
          <span
            class="w-7 text-center text-[17px] font-bold tabular-nums"
            :class="qty[l.id] === 0 ? 'text-danger' : 'text-ink'"
            aria-live="polite"
          >{{ qty[l.id] }}</span>
          <button
            type="button"
            :class="stepBtn"
            :disabled="(qty[l.id] ?? 0) >= l.qty"
            :aria-label="`One more ${l.name} (up to ${l.qty})`"
            @click="step(l.id, 1, l.qty)"
          >
            <IconPlus />
          </button>
        </span>
        <span
          class="w-[84px] shrink-0 text-right font-bold"
          :class="qty[l.id] === 0 ? 'text-faint line-through' : 'text-ink'"
        >{{ formatKsh((qty[l.id] === 0 ? l.qty : qty[l.id] ?? l.qty) * lineUnit(l)) }}</span>
      </li>
    </ul>

    <div
      v-if="changed"
      class="mt-5"
    >
      <BaseSelect
        id="change-reason"
        v-model="reason"
        label="Why? The customer sees this"
        placeholder="Pick a reason"
        :options="reasons"
      />

      <dl class="mt-4 rounded-card bg-app px-4 text-[15px] sm:px-5">
        <div class="flex items-center justify-between gap-4 border-b border-line py-3">
          <dt class="text-ink">
            You'll now receive
          </dt>
          <dd class="text-right">
            <strong class="text-ink">{{ formatKsh(newItems + packaging) }}</strong>
            <span class="ml-2 text-faint line-through">{{ formatKsh(oldItems + packaging) }}</span>
          </dd>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 font-semibold text-g-700">
          <dt>Back to the customer</dt>
          <dd>{{ formatKsh(back) }} ({{ formatKsh(cut) }} + Koko's {{ Math.round(rate * 100) }}%)</dd>
        </div>
      </dl>

      <p class="mt-4 flex items-start gap-3 rounded-card bg-g-25 p-4 text-[15px] leading-[1.45] text-ink">
        <IconWallet class="mt-0.5 shrink-0 text-g-700" />
        <span>The {{ formatKsh(back) }} goes into the customer's <strong>Koko Market wallet</strong> straight away, and we tell them on WhatsApp and in the app.</span>
      </p>
    </div>

    <p
      v-if="error"
      class="mt-3 text-caption text-danger"
      role="alert"
    >
      {{ error }}
    </p>
    <div class="h-4" />

    <template #footer>
      <BaseButton
        variant="secondary"
        class="w-[38%] shrink-0 sm:w-[200px]"
        @click="open = false"
      >
        Cancel
      </BaseButton>
      <BaseButton
        class="flex-1"
        :disabled="!changed"
        @click="onSave"
      >
        Save change
      </BaseButton>
    </template>
  </BaseModal>
</template>
