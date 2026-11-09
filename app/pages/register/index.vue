<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useSeoMeta({
  title: 'Create your account · Koko Market for Business',
  description: 'Register your restaurant or foodstuff shop on Koko Market.',
})

const { state, validateAccount } = useRegistration()
const account = computed(() => state.value.account)
const strength = usePasswordStrength(computed(() => account.value.password))

const errors = ref<Record<string, string>>({})
const submitted = ref(false)
const pending = ref(false)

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
  // New details mean new codes, so both have to be verified again.
  account.value.phoneVerified = false
  account.value.emailVerified = false
  try {
    // TODO: connect API: create the account and send codes to the phone (SMS) and email.
    await new Promise(resolve => setTimeout(resolve, 700))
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
      <BaseNote>
        Next, we'll send a code to your phone and email to check they're yours.
      </BaseNote>
    </div>
  </RegisterShell>
</template>
