<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Verify your phone · Koko Market for Business' })

const { state } = useRegistration()
const phone = computed(() => maskKenyanMobile(state.value.account.phone || '712345678'))

async function verify(code: string) {
  // TODO: connect API: verify the registration code.
  await new Promise(resolve => setTimeout(resolve, 600))
  return code.length === 6
}

async function resend() {
  // TODO: connect API: resend the registration code.
  await new Promise(resolve => setTimeout(resolve, 300))
}

async function onVerified() {
  state.value.account.phoneVerified = true
  await navigateTo('/register/business')
}
</script>

<template>
  <AuthCodeVerify
    :phone="phone"
    back-to="/register"
    top-prompt="Already registered?"
    :verify="verify"
    :resend="resend"
    @verified="onVerified"
  />
</template>
