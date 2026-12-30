<script setup lang="ts">
import type { OrderDetails } from '#shared/types/vendor-api'
import type { OrderRef } from '~/composables/useOrderDialogs'
import type { OrderActionName } from '~/composables/useOrderActions'

/**
 * The buttons the API allows on an order (its `actions`).
 * Accept: with `readyTime` (panel, pop-up) the vendor picks a ready time above it; without (a board
 * card) it opens the order panel. Decline opens the confirm pop-up, Mark collected the pickup-code
 * pop-up. Food is ready goes straight away. Change order is a link in the panel, not here.
 * Slots `before` / `after` add buttons to the same row (Print, View order).
 */
const props = withDefaults(defineProps<{
  order: OrderRef
  code: string
  actions: string[]
  type: 'delivery' | 'pickup'
  readyTime?: OrderDetails['readyTime']
  size?: 'md' | 'lg'
}>(), { readyTime: null, size: 'md' })
const emit = defineEmits<{ done: [action: OrderActionName] }>()

const { run } = useOrderActions()
const { panel, declining, collecting } = useOrderDialogs()
const slots = useSlots()
const id = useId()

const ORDER = ['decline', 'accept', 'ready', 'collect']
const buttons = computed(() => ORDER.filter(a => props.actions.includes(a)))
const pickTime = computed(() => Boolean(props.readyTime?.choices.length) && buttons.value.includes('accept'))

const minutes = ref(0)
watch(() => props.readyTime, (rt) => {
  if (rt && !rt.choices.includes(minutes.value)) minutes.value = rt.choices.includes(rt.suggestedMinutes) ? rt.suggestedMinutes : rt.choices[0] ?? 0
}, { immediate: true })

const busy = ref('')
const error = ref('')
// A different order: forget the last error. (Kept when this order reloads after a failed action.)
watch(() => props.order.id, () => (error.value = ''))

async function send(action: 'accept' | 'ready', body?: Record<string, unknown>) {
  if (busy.value) return
  busy.value = action
  error.value = ''
  const result = await run(props.order, action, body)
  busy.value = ''
  if (result.ok) emit('done', action)
  else error.value = result.error
}

function onClick(action: string) {
  if (action === 'decline') declining.value = { order: props.order, code: props.code }
  else if (action === 'collect') collecting.value = { order: props.order, code: props.code }
  else if (action === 'accept' && pickTime.value) send('accept', { readyInMinutes: minutes.value })
  // A board card has no ready times: pick one in the panel.
  else if (action === 'accept') panel.value = props.order
  else if (action === 'ready') send('ready')
}

const chip = 'flex h-11 cursor-pointer items-center justify-center rounded-input border text-[15px] font-semibold transition-colors has-[:focus-visible]:shadow-focus'
</script>

<template>
  <div
    v-if="buttons.length || slots.before || slots.after"
    class="flex flex-col gap-3"
  >
    <!-- Ready time, above Accept -->
    <fieldset v-if="pickTime && readyTime">
      <legend class="mb-2 text-label leading-[normal] text-ink">
        Ready in
      </legend>
      <div class="grid grid-cols-4 gap-2">
        <label
          v-for="m in readyTime.choices"
          :key="m"
          :class="[chip, minutes === m ? 'border-[1.5px] border-g-500 bg-g-25 text-g-700' : 'border-field bg-surface text-ink hover:border-g-500']"
        >
          <input
            v-model="minutes"
            type="radio"
            :name="`${id}-ready`"
            :value="m"
            class="sr-only"
          >
          {{ m }} min
        </label>
      </div>
    </fieldset>

    <div class="flex flex-wrap gap-2.5 sm:flex-nowrap">
      <slot name="before" />
      <template
        v-for="action in buttons"
        :key="action"
      >
        <BaseButton
          :size="size"
          :variant="action === 'decline' ? 'secondary' : 'primary'"
          :loading="busy === action"
          :disabled="Boolean(busy) && busy !== action"
          class="min-w-0 flex-1 px-3"
          :aria-haspopup="action === 'decline' || action === 'collect' || (action === 'accept' && !pickTime) ? 'dialog' : undefined"
          @click="onClick(action)"
        >
          <!-- The chosen time is on the button from `sm`; on phones the chips above say it. -->
          <span
            v-if="action === 'accept' && pickTime"
            class="truncate"
          >Accept<span class="hidden sm:inline"> · {{ minutes }} min</span></span>
          <span
            v-else
            class="truncate"
          >{{ actionLabel(action, type) }}</span>
        </BaseButton>
      </template>
      <slot name="after" />
    </div>

    <p
      v-if="error"
      class="text-sm text-danger"
      role="alert"
    >
      {{ error }}
    </p>
  </div>
</template>
