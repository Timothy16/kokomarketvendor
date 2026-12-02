<script setup lang="ts">
definePageMeta({ layout: 'vendor', vendorTitle: 'Settings' })
useSeoMeta({ title: 'Login · Settings · Koko Market for Business' })

const { comingSoon } = useVendorToast()
// TODO: connect API: the account's login email and signed-in devices.
const loginEmail = 'orders@kitchenette.co.ke'
const devices = ['Laptop', 'Adaeze\'s phone']
</script>

<!-- One login for all shops, so this tab is the same whichever shop is selected. -->
<template>
  <SettingsShell>
    <SettingsCard title="Login">
      <div class="mt-4">
        <BaseInput
          id="login-email"
          :model-value="loginEmail"
          label="Login email"
          type="email"
          autocomplete="email"
          readonly
        />
      </div>

      <div class="mt-4">
        <label
          for="login-password"
          class="mb-[7px] block text-label leading-[normal] text-ink"
        >Password</label>
        <div class="flex h-[54px] items-center gap-3 rounded-input border border-field bg-surface pl-[14px] pr-2">
          <input
            id="login-password"
            type="password"
            value="••••••••••"
            readonly
            tabindex="-1"
            aria-label="Password (hidden)"
            class="min-w-0 flex-1 bg-transparent text-[15.5px] text-ink outline-none"
          >
          <button
            type="button"
            class="shrink-0 rounded-sm px-2 py-1.5 text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            @click="comingSoon('Change password')"
          >
            Change<span class="sr-only"> password</span>
          </button>
        </div>
      </div>

      <p class="mt-3 flex items-start gap-2 text-sm leading-[1.5] text-soft">
        <IconInfo
          :size="16"
          class="mt-0.5 shrink-0"
        />
        One login for all your shops. If you share it with staff, change the password when someone leaves.
      </p>

      <div class="mt-5 flex flex-col gap-3 rounded-card border border-line p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div>
          <p class="text-[16px] font-bold leading-[1.3] text-ink">
            Signed in on {{ devices.length }} devices
          </p>
          <p class="mt-0.5 text-sm text-soft">
            {{ devices.join(' · ') }}
          </p>
        </div>
        <BaseButton
          variant="secondary"
          size="md"
          class="w-full shrink-0 sm:h-12 sm:w-auto"
          @click="comingSoon('Sign out other devices')"
        >
          Sign out others
        </BaseButton>
      </div>
    </SettingsCard>
  </SettingsShell>
</template>
