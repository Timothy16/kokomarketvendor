<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Enter the code · Koko Market for Business' })

const { state, verifyCode, requestCode } = usePasswordReset()

async function resend() {
  await requestCode(state.value.identifier)
}

async function onVerified() {
  await navigateTo('/forgot-password/new-password')
}
</script>

<template>
  <AuthCodeVerify
    :phone="state.maskedPhone || '+254 712 ••• 678'"
    back-to="/forgot-password"
    top-prompt="Remembered it?"
    :verify="verifyCode"
    :resend="resend"
    @verified="onVerified"
  />
</template>
