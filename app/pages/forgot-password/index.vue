<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Reset your password · Koko Market for Business' })

const { requestCode } = usePasswordReset()
const identifier = ref('')
const error = ref('')
const pending = ref(false)
const field = ref<{ focus: () => void } | null>(null)

async function onSubmit() {
  if (!identifier.value.trim()) {
    error.value = 'Enter your email or phone number.'
    field.value?.focus()
    return
  }
  error.value = ''
  pending.value = true
  try {
    await requestCode(identifier.value.trim())
    await navigateTo('/forgot-password/verify')
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <div class="flex flex-1 flex-col">
    <AuthTopBar
      prompt="Remembered it?"
      link-label="Log in"
      to="/login"
    />
    <main class="flex flex-1 justify-center px-5 pb-8 pt-8 md:items-center md:px-10 md:pb-16 lg:px-8 lg:pb-0 lg:pt-[60px] xl:px-0">
      <form
        class="w-full max-w-[560px]"
        novalidate
        @submit.prevent="onSubmit"
      >
        <BaseButton
          variant="secondary"
          size="icon"
          to="/login"
          aria-label="Back to log in"
        >
          <IconChevronLeft />
        </BaseButton>
        <h1 class="mt-5 text-page-title leading-[1.12] text-ink md:text-h1 md:leading-[1.12]">
          Reset your password
        </h1>
        <p class="mt-2 text-body text-soft md:text-[15.5px] md:leading-normal">
          Enter the email or phone number you registered with. We'll send you a 6-digit code.
        </p>
        <BaseInput
          id="reset-identifier"
          ref="field"
          v-model="identifier"
          class="mt-7"
          label="Email or phone number"
          autocomplete="username"
          inputmode="email"
          autocapitalize="off"
          spellcheck="false"
          :error="error"
        />
        <BaseButton
          type="submit"
          :loading="pending"
          block
          class="mt-6"
        >
          Send code
        </BaseButton>
      </form>
    </main>
  </div>
</template>
