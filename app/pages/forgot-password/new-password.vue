<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Set a new password · Koko Market for Business' })

const { state, setNewPassword } = usePasswordReset()

// The code comes first.
if (!state.value.email || !state.value.code) await navigateTo('/forgot-password', { replace: true })
const password = ref('')
const confirm = ref('')
const errors = ref<{ password?: string, confirm?: string }>({})
/** Wrong or expired code: shown with a way back to the code step. */
const codeProblem = ref('')
const formError = ref('')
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
  codeProblem.value = ''
  formError.value = ''
  try {
    const result = await setNewPassword(password.value)
    if (!result.ok) {
      if (result.codeProblem) codeProblem.value = result.message
      else formError.value = result.message
      return
    }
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
        <p
          v-if="codeProblem"
          class="mt-5 rounded-input bg-danger-bg px-4 py-3 text-caption text-danger"
          role="alert"
        >
          {{ codeProblem }}
          <NuxtLink
            to="/forgot-password/verify"
            class="rounded-sm font-bold underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
          >Enter the code again</NuxtLink>
          or
          <NuxtLink
            to="/forgot-password"
            class="rounded-sm font-bold underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
          >get a new one</NuxtLink>.
        </p>
        <p
          v-if="formError"
          class="mt-5 rounded-input bg-danger-bg px-4 py-3 text-caption text-danger"
          role="alert"
        >
          {{ formError }}
        </p>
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
