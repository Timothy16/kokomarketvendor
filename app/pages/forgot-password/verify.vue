<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Enter the code · Koko Market for Business' })

const { state, verifyCode, requestCode } = usePasswordReset()

// Opened without an email (e.g. a new tab): start from the email step.
if (!state.value.email) await navigateTo('/forgot-password', { replace: true })

async function resend() {
  return requestCode(state.value.email)
}

async function onVerified() {
  await navigateTo('/forgot-password/new-password')
}
</script>

<template>
  <AuthCodeVerify
    :sent-to="state.email"
    back-to="/forgot-password"
    top-prompt="Remembered it?"
    :verify="verifyCode"
    :resend="resend"
    @verified="onVerified"
  />
</template>
