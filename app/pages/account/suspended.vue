<script setup lang="ts">
definePageMeta({ layout: 'account-status' })
useSeoMeta({ title: 'Store paused · Koko Market for Business' })

const { account } = useVendorAccount()
const reason = computed(() => account.value.reason || 'Our team will call you to explain and help you get going again.')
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
      </template>
    </AccountPanel>
  </div>
</template>
