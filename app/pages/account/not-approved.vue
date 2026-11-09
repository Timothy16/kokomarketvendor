<script setup lang="ts">
definePageMeta({ layout: 'account-status' })
useSeoMeta({ title: 'Store not approved · Koko Market for Business' })

const { account } = useVendorAccount()
const reason = computed(() =>
  account.value.reason
  || 'The business registration certificate is for a different business name than the one on the application.',
)
</script>

<template>
  <div class="mx-auto w-full max-w-[560px]">
    <AccountPanel
      title="We couldn't approve your store"
      description="Thanks for applying. We can't list this store on Koko Market right now."
    >
      <AccountReason :text="reason" />
      <template #tag>
        <BaseTag tone="danger">
          Not approved
        </BaseTag>
      </template>
      <template #actions>
        <BaseButton to="/register/business">
          Fix and apply again
        </BaseButton>
        <BaseButton
          variant="secondary"
          to="/support"
        >
          Contact support
        </BaseButton>
      </template>
    </AccountPanel>
  </div>
</template>
