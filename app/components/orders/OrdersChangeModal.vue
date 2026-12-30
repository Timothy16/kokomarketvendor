<script setup lang="ts">
import type { OrderDetails } from '#shared/types/vendor-api'
import type { OrderRef } from '~/composables/useOrderDialogs'

/**
 * "Change order": lower or remove what the kitchen can't make (never add; one item has to stay).
 * Sends only the changed items and the reason the customer sees (POST …/change).
 */
const props = defineProps<{ order: OrderRef | null, details: OrderDetails | null }>()
const open = defineModel<boolean>('open', { default: false })

const { run } = useOrderActions()
const OTHER = 'Other reason'

const qty = ref<Record<string, number>>({})
const reason = ref('')
const otherText = ref('')
const error = ref('')
const busy = ref(false)

/** Items still in the order (removed ones can't come back). */
const lines = computed(() => props.details?.items.filter(i => i.quantity > 0) ?? [])
const unit = (item: OrderDetails['items'][number]) => Number(item.total) / item.quantity
const now = (id: string, fallback: number) => qty.value[id] ?? fallback

watch(open, (value) => {
  if (!value) return
  qty.value = Object.fromEntries(lines.value.map(i => [i.id, i.quantity]))
  reason.value = ''
  otherText.value = ''
  error.value = ''
})

function step(id: string, by: number, max: number) {
  qty.value[id] = Math.min(max, Math.max(0, now(id, max) + by))
  error.value = ''
}

const cents = (n: number) => Math.round(n * 100) / 100
const cut = computed(() => cents(lines.value.reduce((sum, i) => sum + (i.quantity - now(i.id, i.quantity)) * unit(i), 0)))
const changedItems = computed(() => lines.value.filter(i => now(i.id, i.quantity) < i.quantity))
const nothingLeft = computed(() => lines.value.every(i => now(i.id, i.quantity) === 0))
const oldReceive = computed(() => Number(props.details?.money.youReceive ?? 0))
const newReceive = computed(() => cents(oldReceive.value - cut.value))

/** What the customer sees, naming what was cut first. */
const reasons = computed(() => [
  ...changedItems.value.flatMap(i => [`${i.name} has finished for today`, `We ran out of ${i.name.toLowerCase()}`]),
  OTHER,
])
watch(reasons, (list) => {
  if (!list.includes(reason.value)) reason.value = list.length > 1 ? list[0]! : ''
})
const message = computed(() => (reason.value === OTHER ? otherText.value.trim() : reason.value))

async function onSave() {
  if (!props.order || busy.value || !changedItems.value.length) return
  if (nothingLeft.value) {
    error.value = 'One item has to stay. To cancel everything, decline the order instead.'
    return
  }
  if (!message.value) {
    error.value = 'Tell the customer why. They see this.'
    return
  }
  busy.value = true
  error.value = ''
  const result = await run(props.order, 'change', {
    items: changedItems.value.map(i => ({ id: i.id, quantity: now(i.id, i.quantity) })),
    reason: message.value,
  })
  busy.value = false
  if (result.ok) open.value = false
  else error.value = result.error
}

const stepBtn = 'grid size-11 shrink-0 place-items-center rounded-sm border border-field bg-surface text-g-700 transition-colors hover:bg-g-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 disabled:cursor-not-allowed disabled:border-line disabled:text-faint disabled:hover:bg-surface sm:size-10'
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="`Change order ${details?.code ?? ''}`"
    description="Remove or reduce anything you can't make. You can't add items."
  >
    <ul class="rounded-card border border-line px-3.5 sm:px-5">
      <li
        v-for="item in lines"
        :key="item.id"
        class="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line py-3 last:border-0 sm:flex-nowrap"
      >
        <span
          class="min-w-0 flex-1 basis-full sm:basis-auto"
          :class="{ 'text-faint': qty[item.id] === 0 }"
        >
          <span
            class="block text-[16px]"
            :class="qty[item.id] === 0 ? 'line-through' : 'text-ink'"
          >{{ item.name }}<template v-if="item.size"> · {{ item.size }}</template></span>
          <span
            v-if="item.options.length"
            class="block text-sm"
            :class="qty[item.id] === 0 ? 'line-through' : 'text-soft'"
          >{{ item.options.map(x => x.name).join(', ') }}</span>
        </span>
        <BaseTag
          v-if="qty[item.id] === 0"
          tone="danger"
        >
          Removed
        </BaseTag>
        <span
          class="flex items-center gap-2"
          :class="{ 'max-sm:ml-auto': qty[item.id] !== 0 }"
        >
          <button
            type="button"
            :class="stepBtn"
            :disabled="qty[item.id] === 0"
            :aria-label="`One less ${item.name}`"
            @click="step(item.id, -1, item.quantity)"
          >
            <IconMinus />
          </button>
          <span
            class="w-7 text-center text-[17px] font-bold tabular-nums"
            :class="qty[item.id] === 0 ? 'text-danger' : 'text-ink'"
            aria-live="polite"
          >{{ qty[item.id] }}</span>
          <button
            type="button"
            :class="stepBtn"
            :disabled="now(item.id, item.quantity) >= item.quantity"
            :aria-label="`One more ${item.name} (up to ${item.quantity})`"
            @click="step(item.id, 1, item.quantity)"
          >
            <IconPlus />
          </button>
        </span>
        <span
          class="w-[92px] shrink-0 text-right font-bold"
          :class="qty[item.id] === 0 ? 'text-faint line-through' : 'text-ink'"
        >{{ formatAmount(String(cents((qty[item.id] === 0 ? item.quantity : now(item.id, item.quantity)) * unit(item)))) }}</span>
      </li>
    </ul>

    <div
      v-if="changedItems.length"
      class="mt-5 flex flex-col gap-4"
    >
      <BaseSelect
        id="change-reason"
        v-model="reason"
        label="Why? The customer sees this"
        placeholder="Pick a reason"
        :options="reasons"
      />
      <BaseTextarea
        v-if="reason === OTHER"
        id="change-reason-other"
        v-model="otherText"
        label="Your message"
        :rows="3"
        maxlength="200"
        placeholder="Sorry, we ran out of plantain."
      />

      <dl class="rounded-card bg-app px-4 text-[15px] sm:px-5">
        <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line py-3">
          <dt class="text-ink">
            You'll now receive
          </dt>
          <dd class="text-right">
            <strong class="text-ink">{{ formatAmount(String(newReceive)) }}</strong>
            <span class="ml-2 text-faint line-through">{{ formatAmount(String(oldReceive)) }}</span>
          </dd>
        </div>
        <div class="py-3 font-semibold text-g-700">
          <dt class="sr-only">
            Customer
          </dt>
          <dd>The customer gets back what they paid for the removed items.</dd>
        </div>
      </dl>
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
        :disabled="!changedItems.length"
        :loading="busy"
        @click="onSave"
      >
        Save change
      </BaseButton>
    </template>
  </BaseModal>
</template>
