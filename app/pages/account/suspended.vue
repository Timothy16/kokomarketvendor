<script setup lang="ts">
definePageMeta({ layout: 'account-status' })
useSeoMeta({ title: 'Store paused · Koko Market for Business' })

const { account } = useVendorAccount()
const count = computed(() => account.value.flaggedOrderCount)
const reason = computed(() =>
  account.value.reason
  || `${count.value} orders were marked delivered but customers reported they didn't arrive. Our team will call you.`,
)
</script>

<template>
  <div class="mx-auto w-full max-w-[560px]">
    <AccountPanel
      title="Your store is paused"
      description="Customers can't see your store or order from it. Orders already accepted still need to be delivered."
    >
      <AccountReason :text="reason" />
      <template #tag>
        <BaseTag tone="neutral">
          <IconPauseCircle :size="12" />
          Suspended
        </BaseTag>
      </template>
      <template #actions>
        <BaseButton to="/support">
          Contact support
        </BaseButton>
        <!-- TODO: link to the filtered orders list once the dashboard exists. -->
        <BaseButton
          v-if="count"
          variant="secondary"
          to="/orders"
        >
          See the {{ count }} orders
        </BaseButton>
      </template>
    </AccountPanel>
  </div>
</template>
