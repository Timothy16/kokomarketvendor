<script setup lang="ts">
definePageMeta({ layout: 'auth' })

const subtitle = 'Welcome back. Use the email or phone number you registered with.'

useSeoMeta({
  title: 'Log in · Koko Market for Business',
  description: subtitle,
  ogTitle: 'Log in · Koko Market for Business',
  ogDescription: subtitle,
})

const { values, errors, pending, formError, onBlur, submit } = useLoginForm()

const route = useRoute()
const passwordWasReset = computed(() => route.query.reset === '1')
const sessionEnded = computed(() => route.query.reason === 'expired')

const identifierField = ref<{ focus: () => void } | null>(null)
const passwordField = ref<{ focus: () => void } | null>(null)

async function onSubmit() {
  const result = await submit()
  if (result.firstInvalid === 'identifier') identifierField.value?.focus()
  else if (result.firstInvalid === 'password') passwordField.value?.focus()
}
</script>

<template>
  <div class="flex flex-1 flex-col">
    <AuthTopBar
      prompt="New to Koko Market?"
      link-label="Register your store"
      link-short-label="Register"
      to="/register"
    />

    <main
      class="flex flex-1 justify-center px-5 pb-8 pt-8 md:items-center md:px-10 md:pb-16 lg:px-8 lg:pb-0 lg:pt-[60px] xl:px-0"
    >
      <div class="w-full max-w-[560px]">
        <h1 class="text-page-title leading-[1.12] text-ink md:text-h1 md:leading-[1.12]">
          Log in to your store
        </h1>
        <p class="mt-2 text-body text-soft md:text-[15.5px] md:leading-normal">
          {{ subtitle }}
        </p>

        <p
          v-if="passwordWasReset"
          class="mt-5 flex items-center gap-2 rounded-input bg-success-bg px-4 py-3 text-caption font-semibold text-success"
          role="status"
        >
          <IconCheckCircleSolid class="shrink-0 text-g-500" />
          Your password has been changed. Log in with your new password.
        </p>

        <p
          v-if="sessionEnded && !passwordWasReset"
          class="mt-5 flex items-center gap-2 rounded-input bg-warning-bg px-4 py-3 text-caption font-semibold text-warning"
          role="status"
        >
          <IconClock class="shrink-0" />
          Your session ended. Please log in again.
        </p>

        <form
          class="mt-7"
          novalidate
          @submit.prevent="onSubmit"
        >
          <div class="flex flex-col gap-4">
            <BaseInput
              id="login-identifier"
              ref="identifierField"
              v-model="values.identifier"
              label="Email or phone number"
              name="username"
              type="text"
              autocomplete="username"
              inputmode="email"
              autocapitalize="off"
              autocorrect="off"
              spellcheck="false"
              required
              :error="errors.identifier"
              @blur="onBlur('identifier')"
            />
            <BasePasswordInput
              id="login-password"
              ref="passwordField"
              v-model="values.password"
              label="Password"
              name="password"
              autocomplete="current-password"
              required
              :error="errors.password"
              @blur="onBlur('password')"
            />
          </div>

          <div class="mt-2.5 flex justify-end">
            <NuxtLink
              to="/forgot-password"
              class="-m-1 rounded-sm p-1 text-label leading-[normal] text-g-700 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            >
              Forgot password?
            </NuxtLink>
          </div>

          <p
            v-if="formError"
            class="mt-4 rounded-input bg-danger-bg px-4 py-3 text-caption text-danger"
            role="alert"
          >
            {{ formError }}
          </p>

          <BaseButton
            class="mt-[22px]"
            type="submit"
            :loading="pending"
            block
          >
            {{ pending ? 'Logging in…' : 'Log in' }}
          </BaseButton>
        </form>

        <BaseButton
          class="mt-3.5"
          variant="outline"
          to="/register"
          block
        >
          <span class="text-sm font-normal text-soft">New to Koko Market?</span>
          <span class="-ml-1 text-sm">Register your store</span>
        </BaseButton>

        <p class="mt-12 text-center text-caption leading-[1.4] text-faint">
          <IconLock class="mr-1.5 inline-block align-[-1px]" />Kokosend will never ask for your password on WhatsApp or by phone
        </p>
      </div>
    </main>

    <section
      class="mx-5 mb-[max(24px,env(safe-area-inset-bottom))] rounded-card bg-g-25 p-5 md:hidden"
      aria-labelledby="why-koko"
    >
      <h2
        id="why-koko"
        class="mb-4 text-h3 leading-[normal] text-ink"
      >
        Why sell on Koko Market
      </h2>
      <AuthFeatureList tone="light" />
    </section>
  </div>
</template>
