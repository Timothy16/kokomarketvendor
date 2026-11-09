<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Check it\'s really you · Koko Market for Business' })

const { state } = useRegistration()
const account = computed(() => state.value.account)

// Sample values so the page can be previewed on its own.
const phone = computed(() => account.value.phone || '712345678')
const email = computed(() => account.value.email || 'you@example.com')

const phoneStatus = computed(() => (account.value.phoneVerified ? 'verified' : 'active'))
const emailStatus = computed(() => {
  if (account.value.emailVerified) return 'verified'
  return account.value.phoneVerified ? 'active' : 'waiting'
})
const bothVerified = computed(() => account.value.phoneVerified && account.value.emailVerified)

async function verifyCode(code: string) {
  // TODO: connect API: verify the phone or email code.
  await new Promise(resolve => setTimeout(resolve, 600))
  return code.length === 6
}

async function resendCode() {
  // TODO: connect API: send a new code to the phone or email.
  await new Promise(resolve => setTimeout(resolve, 300))
}

async function onSubmit() {
  if (!bothVerified.value) return
  await navigateTo('/register/business')
}
</script>

<template>
  <RegisterShell
    step="verify"
    title="Check it's really you"
    subtitle="Enter the 6-digit codes we sent. This keeps your orders and payouts safe."
    back-to="/register"
    :continue-disabled="!bothVerified"
    @submit="onSubmit"
  >
    <div class="flex flex-col gap-3 sm:gap-4">
      <RegisterVerifyCard
        channel="phone"
        :status="phoneStatus"
        :display="maskKenyanMobile(phone)"
        :value="phone"
        :verify="verifyCode"
        :resend="resendCode"
        @update:value="account.phone = $event"
        @verified="account.phoneVerified = true"
      />
      <RegisterVerifyCard
        channel="email"
        :status="emailStatus"
        :display="email"
        :value="email"
        :verify="verifyCode"
        :resend="resendCode"
        @update:value="account.email = $event"
        @verified="account.emailVerified = true"
      />
    </div>
  </RegisterShell>
</template>
