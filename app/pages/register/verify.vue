<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Check it\'s really you · Koko Market for Business' })

const { state } = useRegistration()
const { verify, resend } = useSignupAuth()
const account = computed(() => state.value.account)

// Email only for now; phone verification is hidden until the API sends SMS codes.
const email = computed(() => account.value.email.trim() || 'your email')

async function onSubmit() {
  if (!account.value.emailVerified) return
  await navigateTo('/register/business')
}
</script>

<template>
  <RegisterShell
    step="verify"
    title="Check it's really you"
    subtitle="Enter the 6-digit code we emailed you. This keeps your orders and payouts safe."
    back-to="/register"
    :continue-disabled="!account.emailVerified"
    @submit="onSubmit"
  >
    <RegisterVerifyCard
      channel="email"
      :status="account.emailVerified ? 'verified' : 'active'"
      :display="email"
      :value="account.email"
      :verify="verify"
      :resend="resend"
      :can-change="false"
      @verified="account.emailVerified = true"
    />
    <p
      v-if="!account.emailVerified"
      class="mt-3.5 text-caption text-soft"
    >
      Wrong email? Go back and fix it, and we'll send a new code.
    </p>
  </RegisterShell>
</template>
