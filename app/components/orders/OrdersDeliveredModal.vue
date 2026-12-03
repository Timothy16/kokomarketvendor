<script setup lang="ts">
import type { Order } from '~/composables/useOrders'

/** "Mark as delivered?": for orders the shop's own rider delivers. The customer confirms; the money follows. */
const props = defineProps<{ order: Order | null }>()
const open = defineModel<boolean>('open', { default: false })
const { markDelivered } = useOrders()
const { shops } = useVendorAccount()

const method = computed(() => shops.value.find(s => s.id === props.order?.shopId)?.payout.method ?? 'account')

function onYes() {
  if (!props.order) return
  markDelivered(props.order.id)
  open.value = false
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="`Mark ${order?.id ?? ''} as delivered?`"
    description="Only do this once your rider has handed the order to the customer."
  >
    <template #icon>
      <span
        class="mb-4 ml-2 mt-2 grid size-14 place-items-center rounded-full bg-g-50 text-g-700 ring-8 ring-g-25 sm:size-16"
        aria-hidden="true"
      >
        <IconBox :size="26" />
      </span>
    </template>

    <ul
      v-if="order"
      class="mb-4 rounded-card border border-line px-4 sm:px-5"
    >
      <li class="flex items-start gap-3.5 border-b border-line py-4">
        <span
          class="grid size-10 shrink-0 place-items-center rounded-sm bg-g-500 text-white"
          aria-hidden="true"
        ><IconCheck /></span>
        <p class="text-[15px] leading-[1.4]">
          <span class="block font-bold text-ink">We ask the customer to confirm</span>
          <span class="block text-soft">"Did your order arrive?" in the Koko Market app</span>
        </p>
      </li>
      <li class="flex items-start gap-3.5 py-4">
        <span
          class="grid size-10 shrink-0 place-items-center rounded-sm bg-g-500 text-white"
          aria-hidden="true"
        ><IconWallet /></span>
        <p class="text-[15px] leading-[1.4]">
          <span class="block font-bold text-ink">{{ formatKsh(orderTotal(order)) }} is released to your {{ method }}</span>
          <span class="block text-soft">When they tap Yes, or automatically after 2 hours</span>
        </p>
      </li>
    </ul>

    <template #footer>
      <BaseButton
        variant="secondary"
        class="w-[38%] shrink-0 sm:w-[200px]"
        @click="open = false"
      >
        Not yet
      </BaseButton>
      <BaseButton
        class="flex-1"
        @click="onYes"
      >
        Yes, it's delivered
      </BaseButton>
    </template>
  </BaseModal>
</template>
