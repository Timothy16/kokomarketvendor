<script setup lang="ts">
import type { OrderRef } from '~/composables/useOrderDialogs'

/** "Decline order?": pick a reason; the customer gets a full refund (POST …/decline). */
const props = defineProps<{ order: OrderRef | null, code: string }>()
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ declined: [order: OrderRef] }>()

const { run } = useOrderActions()
const reason = ref('')
const error = ref('')
const busy = ref(false)

watch(open, (value) => {
  if (!value) return
  reason.value = ''
  error.value = ''
})

async function onDecline() {
  if (!props.order || busy.value) return
  if (!reason.value) {
    error.value = 'Pick a reason.'
    return
  }
  busy.value = true
  error.value = ''
  const order = props.order
  const result = await run(order, 'decline', { reason: reason.value })
  busy.value = false
  if (!result.ok) {
    error.value = result.error
    return
  }
  open.value = false
  emit('declined', order)
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="`Decline order ${code}?`"
    description="The customer gets a full refund straight away. Declining often can pause your shop."
  >
    <template #icon>
      <span
        class="mb-4 ml-2 mt-2 grid size-14 place-items-center rounded-full bg-danger-bg text-danger-solid ring-8 ring-danger-bg/50 sm:size-16"
        aria-hidden="true"
      >
        <IconX :size="28" />
      </span>
    </template>

    <fieldset>
      <legend class="sr-only">
        Reason
      </legend>
      <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
        <RegisterRadioCard
          v-for="r in DECLINE_REASONS"
          :key="r.code"
          v-model="reason"
          name="decline-reason"
          :value="r.code"
          class="min-h-[54px] py-3"
          @update:model-value="error = ''"
        >
          <span
            class="text-[15px] font-semibold"
            :class="reason === r.code ? 'text-g-700' : 'text-ink'"
          >{{ r.label }}</span>
        </RegisterRadioCard>
      </div>
    </fieldset>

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
        Go back
      </BaseButton>
      <BaseButton
        variant="destructive"
        class="flex-1"
        :loading="busy"
        @click="onDecline"
      >
        Decline and refund
      </BaseButton>
    </template>
  </BaseModal>
</template>
