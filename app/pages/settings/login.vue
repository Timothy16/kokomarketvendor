<script setup lang="ts">
definePageMeta({ layout: 'vendor', vendorTitle: 'Settings' })
useSeoMeta({ title: 'Password · Settings · Koko Market for Business' })

const session = useVendorSession()
const { show } = useVendorToast()
const loginEmail = computed(() => session.me.value?.email ?? '')

const current = ref('')
const password = ref('')
const confirm = ref('')
const errors = ref<{ current?: string, password?: string, confirm?: string }>({})
const formError = ref('')
const pending = ref(false)
const strength = usePasswordStrength(password)

function validate() {
  const next: typeof errors.value = {}
  if (!current.value) next.current = 'Enter your current password.'
  if (!password.value) next.password = 'Create a new password.'
  else if (strength.value.level < MIN_PASSWORD_LEVEL) next.password = PASSWORD_HINT
  else if (password.value === current.value) next.password = 'Use a password different from your current one.'
  if (confirm.value !== password.value) next.confirm = 'The passwords don\'t match.'
  errors.value = next
  return !Object.keys(next).length
}

async function onChange() {
  if (pending.value) return
  formError.value = ''
  if (!validate()) {
    const first = errors.value.current ? 'current-password' : errors.value.password ? 'new-password' : 'confirm-password'
    document.getElementById(first)?.focus()
    return
  }
  pending.value = true
  const result = await session.changePassword(current.value, password.value)
  pending.value = false
  if (!result.ok) {
    formError.value = result.message
    return
  }
  current.value = password.value = confirm.value = ''
  show('Password changed')
}
</script>

<!-- One login for all shops, so this tab is the same whichever shop is selected. -->
<template>
  <SettingsShell>
    <SettingsCard title="Change password">
      <form
        novalidate
        @submit.prevent="onChange"
      >
        <div class="mt-4 flex flex-col gap-4">
          <BaseInput
            id="login-email"
            :model-value="loginEmail"
            label="Login email"
            type="email"
            autocomplete="username"
            readonly
          />
          <BasePasswordInput
            id="current-password"
            v-model="current"
            label="Current password"
            autocomplete="current-password"
            :error="errors.current"
          />
          <div>
            <BasePasswordInput
              id="new-password"
              v-model="password"
              label="New password"
              autocomplete="new-password"
              :hint="PASSWORD_HINT"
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

        <p class="mt-4 flex items-start gap-2 text-sm leading-[1.5] text-soft">
          <IconInfo
            :size="16"
            class="mt-0.5 shrink-0"
          />
          One login for all your shops. If you share it with staff, change the password when someone leaves.
        </p>

        <p
          v-if="formError"
          class="mt-4 rounded-input bg-danger-bg px-4 py-3 text-[15px] text-danger"
          role="alert"
        >
          {{ formError }}
        </p>

        <SettingsSaveBar
          label="Change password"
          :loading="pending"
          submit
        />
      </form>
    </SettingsCard>
  </SettingsShell>
</template>
