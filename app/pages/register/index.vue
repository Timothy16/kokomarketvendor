<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useSeoMeta({
  title: 'Create your account · Koko Market for Business',
  description: 'Register your restaurant or foodstuff shop on Koko Market.',
})

const { state, validateAccount } = useRegistration()
const { register } = useSignupAuth()
const account = computed(() => state.value.account)
const strength = usePasswordStrength(computed(() => account.value.password))

const errors = ref<Record<string, string>>({})
const submitted = ref(false)
const pending = ref(false)
const formError = ref('')

watch(account, () => {
  if (submitted.value) errors.value = validateAccount()
}, { deep: true })

async function onSubmit() {
  submitted.value = true
  errors.value = validateAccount()
  const first = Object.keys(errors.value)[0]
  if (first) {
    document.getElementById(`account-${first}`)?.focus()
    return
  }
  pending.value = true
  formError.value = ''
  // New details mean a new code, so the email has to be verified again.
  account.value.emailVerified = false
  try {
    const result = await register({
      email: account.value.email.trim(),
      fullName: account.value.ownerName.trim(),
      phone: kenyanMobileE164(account.value.phone),
      password: account.value.password,
      termsAccepted: true,
    })
    if (!result.ok) {
      if (result.field) {
        errors.value = { ...errors.value, [result.field]: result.message }
        document.getElementById(`account-${result.field}`)?.focus()
      }
      else {
        formError.value = result.message
        await nextTick()
        document.getElementById('formError')?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      }
      return
    }
    await navigateTo('/register/verify')
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <RegisterShell
    step="account"
    title="Create your account"
    subtitle="This is the login for your business. You can share it with staff you trust."
    :loading="pending"
    @submit="onSubmit"
  >
    <div class="flex flex-col gap-4">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <BaseInput
          id="account-ownerName"
          v-model="account.ownerName"
          label="Owner's full name"
          autocomplete="name"
          :error="errors.ownerName"
        />
        <BasePhoneInput
          id="account-phone"
          v-model="account.phone"
          label="Phone number"
          :error="errors.phone"
        />
      </div>
      <BaseInput
        id="account-email"
        v-model="account.email"
        label="Email address"
        type="email"
        autocomplete="email"
        inputmode="email"
        autocapitalize="off"
        spellcheck="false"
        :error="errors.email"
      />
      <div>
        <BasePasswordInput
          id="account-password"
          v-model="account.password"
          label="Password"
          autocomplete="new-password"
          :hint="PASSWORD_HINT"
          :error="errors.password"
        />
        <BasePasswordStrength
          v-if="account.password"
          :strength="strength"
          class="mt-3.5"
        />
      </div>
      <BaseCheckbox
        id="account-acceptedTerms"
        v-model="account.acceptedTerms"
        :error="errors.acceptedTerms"
        class="mt-1"
      >
        I agree to the
        <NuxtLink
          to="/legal/seller-terms"
          target="_blank"
          class="rounded-sm font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
        >Koko Market seller terms</NuxtLink>
        and
        <NuxtLink
          to="/legal/privacy"
          target="_blank"
          class="rounded-sm font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
        >privacy policy</NuxtLink>.
      </BaseCheckbox>
      <p
        v-if="formError"
        id="formError"
        class="rounded-input bg-danger-bg px-4 py-3 text-caption text-danger"
        role="alert"
      >
        {{ formError }}
      </p>
      <BaseNote>
        Next, we'll email you a code to check the address is yours.
      </BaseNote>
    </div>
  </RegisterShell>
</template>
