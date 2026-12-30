<script setup lang="ts">
import type { OrderDetails } from '#shared/types/vendor-api'
import type { OrderRef } from '~/composables/useOrderDialogs'

/**
 * "Enter the pickup code" (Mark collected, pickup orders): the right code finishes the order
 * (POST …/collect). Five wrong codes lock it for 15 minutes; the order's `pickupCodeLockedUntil` says until when.
 */
const props = defineProps<{ order: OrderRef | null, code: string }>()
const open = defineModel<boolean>('open', { default: false })

const api = useApi()
const { run } = useOrderActions()
const now = useOrdersNow()
const pin = ref('')
const error = ref('')
const busy = ref(false)
const otp = ref<{ focus: () => void } | null>(null)

/** Locked until (server time, ms), from the order's details; 0 when not locked. */
const lockedUntil = ref(0)
const lockedAt = ref('')
const locked = computed(() => lockedUntil.value > now.value)

/** Reads the lock from the order (on open, and after a wrong code). */
async function loadLock(order: OrderRef) {
  try {
    const d = await api<OrderDetails>(`/vendor/shops/${order.shopId}/orders/${order.id}`)
    if (props.order?.id !== order.id) return
    const until = d.pickupCodeLockedUntil
    // Time left by the server's own clock, so a wrong device clock doesn't matter.
    lockedUntil.value = until ? now.value + new Date(until).getTime() - new Date(d.serverTime).getTime() : 0
    lockedAt.value = until ?? ''
  }
  catch {
    // The code can still be tried; the API answers if it's locked.
  }
}

watch(open, (value) => {
  if (!value || !props.order) return
  pin.value = ''
  error.value = ''
  lockedUntil.value = 0
  loadLock(props.order)
})

// The lock ended: let them try again.
watch(locked, (value, before) => {
  if (before && !value) {
    error.value = ''
    nextTick(() => otp.value?.focus())
  }
})

const ready = computed(() => /^\d{4}$/.test(pin.value))

async function onConfirm() {
  if (!props.order || busy.value || locked.value) return
  if (!ready.value) {
    error.value = 'Enter all 4 digits.'
    return
  }
  busy.value = true
  error.value = ''
  const order = props.order
  const result = await run(order, 'collect', { pickupCode: pin.value })
  busy.value = false
  if (result.ok) {
    open.value = false
    return
  }
  error.value = result.error
  pin.value = ''
  await loadLock(order)
  if (!locked.value) otp.value?.focus()
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="`Enter ${code}'s pickup code`"
    description="Ask the customer for the 4-digit code in their app."
  >
    <template #icon>
      <span
        class="mb-4 ml-2 mt-2 grid size-14 place-items-center rounded-full bg-g-50 text-g-700 ring-8 ring-g-50/50 sm:size-16"
        aria-hidden="true"
      >
        <IconShoppingBag :size="28" />
      </span>
    </template>

    <form
      id="collect-form"
      novalidate
      @submit.prevent="onConfirm"
    >
      <BaseOtpInput
        id="pickup-code"
        ref="otp"
        v-model="pin"
        label="4-digit pickup code"
        :length="4"
        autofocus
        :error="locked ? '' : error"
        :disabled="locked || busy"
        class="mx-auto max-w-[320px]"
        @update:model-value="error = ''"
      />
      <p
        v-if="locked"
        class="mt-3 flex items-start gap-2 rounded-input bg-danger-bg px-3.5 py-3 text-sm text-danger"
        role="alert"
      >
        <IconLock
          :size="16"
          class="mt-0.5 shrink-0"
        />
        <span>Too many wrong codes. Try again at {{ orderClock(lockedAt) }}.</span>
      </p>
    </form>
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
        type="submit"
        form="collect-form"
        class="flex-1"
        :loading="busy"
        :disabled="!ready || locked"
      >
        Confirm collected
      </BaseButton>
    </template>
  </BaseModal>
</template>
