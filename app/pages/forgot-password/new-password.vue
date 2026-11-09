<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Set a new password · Koko Market for Business' })

const { setNewPassword } = usePasswordReset()
const password = ref('')
const confirm = ref('')
const errors = ref<{ password?: string, confirm?: string }>({})
const pending = ref(false)
const strength = usePasswordStrength(password)

function validate() {
  const next: typeof errors.value = {}
  if (!password.value) next.password = 'Create a new password.'
  else if (strength.value.level < MIN_PASSWORD_LEVEL) next.password = 'Use at least 8 characters with a mix of letters and numbers.'
  if (confirm.value !== password.value) next.confirm = 'The passwords don\'t match.'
  errors.value = next
  return !Object.keys(next).length
}

async function onSubmit() {
  if (!validate()) {
    document.getElementById(errors.value.password ? 'new-password' : 'confirm-password')?.focus()
    return
  }
  pending.value = true
  try {
    await setNewPassword(password.value)
    await navigateTo({ path: '/login', query: { reset: '1' } })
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
        <h1 class="text-page-title leading-[1.12] text-ink md:text-h1 md:leading-[1.12]">
          Set a new password
        </h1>
        <p class="mt-2 text-body text-soft md:text-[15.5px] md:leading-normal">
          Choose a password you don't use anywhere else.
        </p>
        <div class="mt-7 flex flex-col gap-4">
          <div>
            <BasePasswordInput
              id="new-password"
              v-model="password"
              label="New password"
              autocomplete="new-password"
              :error="errors.password"
            />
            <BasePasswordStrength
              v-if="password"
              :strength="strength"
              class="mt-3.5"
            />
          </div>
          <BasePasswordInput
            id="confirm-password"
            v-model="confirm"
            label="Confirm new password"
            autocomplete="new-password"
            :error="errors.confirm"
          />
        </div>
        <BaseButton
          type="submit"
          :loading="pending"
          block
          class="mt-6"
        >
          Save new password
        </BaseButton>
      </form>
    </main>
  </div>
</template>
