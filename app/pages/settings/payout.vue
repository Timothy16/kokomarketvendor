<script setup lang="ts">
import type { PayoutFrequency } from '~/composables/useRegistration'

definePageMeta({ layout: 'vendor', vendorTitle: 'Settings' })
useSeoMeta({ title: 'Payout · Settings · Koko Market for Business' })

const shop = useSettingsShop()
const { payout, loading, failed, refresh, setFrequency } = useShopPayout(shop)
const { options } = useOnboarding()
const { show } = useVendorToast()

/** "How often?" choices the API offers (as at sign-up), else all of them if those didn't load. */
const { frequencies: offered } = usePayoutChoices(() => options.data.value)
const frequencies = computed(() => (offered.value.length ? offered.value : PAYOUT_FREQUENCIES))
const FREQUENCY_TEXT: Record<string, string> = { instant: 'After each delivered or collected order' }

const currencyName = computed(() => SETTINGS_CURRENCIES.find(c => c.code === payout.value?.currency)?.name ?? '')
const provider = computed(() => (payout.value?.method === 'mpesa' ? 'M-Pesa' : 'Bank'))

async function onFrequency(value: string) {
  if (value === payout.value?.frequency) return
  const result = await setFrequency(value as PayoutFrequency)
  show(result.ok ? `Payout timing: ${frequencies.value.find(f => f.value === value)?.title ?? value}` : result.message)
}

const comingSoon = 'flex items-center gap-1.5 text-[15px] font-bold text-faint'
</script>

<template>
  <SettingsShell>
    <SettingsCard title="How this shop is paid">
      <!-- Loading -->
      <div
        v-if="loading"
        class="mt-4 flex flex-col gap-3"
        aria-busy="true"
        aria-label="Loading payout"
      >
        <span
          v-for="n in 3"
          :key="n"
          class="block h-[72px] animate-pulse rounded-card bg-chip"
        />
      </div>

      <!-- Couldn't load -->
      <div
        v-else-if="failed || !payout"
        class="mt-4 flex flex-col items-center gap-3 rounded-card border border-line px-5 py-10 text-center"
        role="alert"
      >
        <p class="text-[17px] font-bold text-ink">
          We couldn't load your payout details
        </p>
        <p class="text-[15px] text-soft">
          Check your connection and try again.
        </p>
        <BaseButton
          variant="secondary"
          size="sm"
          @click="refresh()"
        >
          Try again
        </BaseButton>
      </div>

      <template v-else>
        <div class="mt-4">
          <p class="mb-[7px] text-label leading-[normal] text-ink">
            Currency
          </p>
          <p class="text-[16px] font-bold text-ink">
            {{ payout.currency }}<span
              v-if="currencyName"
              class="font-normal text-soft"
            > · {{ currencyName }}</span>
          </p>
        </div>

        <div class="mt-5">
          <p class="mb-[7px] text-label leading-[normal] text-ink">
            Pay to
          </p>
          <div class="flex flex-wrap items-center gap-x-3.5 gap-y-3 rounded-card border border-line px-4 py-3.5 sm:flex-nowrap sm:px-5 sm:py-4">
            <BaseBrandMark
              :name="provider"
              :src="BRAND_LOGOS[provider] ?? ''"
              shape="circle"
              size="lg"
            />
            <p class="min-w-0 flex-1 break-words text-[16px] font-bold leading-[1.3] text-ink">
              {{ provider }} · {{ payout.maskedAccount }}
            </p>
            <span class="flex w-full items-center justify-end gap-2 sm:w-auto">
              <span
                :class="comingSoon"
                aria-disabled="true"
              >Edit</span>
              <BaseTag
                tone="warning"
                size="sm"
              >
                Coming soon
              </BaseTag>
            </span>
          </div>
          <div
            class="mt-3 flex min-h-12 items-center justify-center gap-2 rounded-card border border-dashed border-line px-4 py-3"
            aria-disabled="true"
          >
            <span :class="comingSoon">
              <IconPlus :size="16" />
              Add method
            </span>
            <BaseTag
              tone="warning"
              size="sm"
            >
              Coming soon
            </BaseTag>
          </div>
        </div>

        <fieldset class="mt-5">
          <legend class="mb-[7px] text-label leading-[normal] text-ink">
            How often?
          </legend>
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <RegisterRadioCard
              v-for="option in frequencies"
              :key="option.value"
              :model-value="payout.frequency"
              name="settings-frequency"
              :value="option.value"
              class="py-3.5 sm:min-h-[76px]"
              @update:model-value="onFrequency($event)"
            >
              <span class="min-w-0 flex-1">
                <span class="flex flex-wrap items-center gap-2 text-[16px] font-bold leading-[1.3] text-ink">
                  {{ option.title }}
                  <BaseTag
                    v-if="option.tag"
                    tone="brand"
                    size="sm"
                  >{{ option.tag }}</BaseTag>
                </span>
                <span class="mt-0.5 block text-sm leading-[1.4] text-soft">{{ FREQUENCY_TEXT[option.value] ?? option.description }}</span>
              </span>
            </RegisterRadioCard>
          </div>
        </fieldset>

        <p class="mt-4 flex items-start gap-2 text-sm leading-[1.5] text-soft sm:text-[15px]">
          <IconShield
            :size="16"
            class="mt-0.5 shrink-0"
          />
          Changing payout details needs a code sent to the owner's phone.
        </p>
      </template>
    </SettingsCard>
  </SettingsShell>
</template>
