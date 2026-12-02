<script setup lang="ts">
import type { BankAccount, KesMethod } from '~/composables/useRegistration'
import type { PayoutMethod, SettingsCurrency } from '~/composables/useShopSettings'

definePageMeta({ layout: 'vendor', vendorTitle: 'Settings' })
useSeoMeta({ title: 'Payout · Settings · Koko Market for Business' })

const shop = useSettingsShop()
const { settings } = useShopSettings(shop)
const { account, updateShop } = useVendorAccount()
const { show } = useVendorToast()

// As designed there is no Save button: each change applies straight away (on screen only).
// The "code sent to the owner's phone" step waits for the API.

function setCurrency(code: SettingsCurrency) {
  settings.value.currency = code
  if (code !== 'USD') updateShop(shop.value.id, { payout: { ...shop.value.payout, currency: code } })
  show(`Payouts in ${code}`)
}

const frequency = computed({
  get: () => shop.value.payout.frequency,
  set: (value) => {
    updateShop(shop.value.id, { payout: { ...shop.value.payout, frequency: value } })
    show(`Payout timing: ${PAYOUT_FREQUENCIES.find(f => f.value === value)?.title}`)
  },
})
const FREQUENCY_TEXT: Record<string, string> = { instant: 'After each delivered or collected order' }

function makeMain(id: string) {
  settings.value.methods.forEach(m => (m.main = m.id === id))
  const main = settings.value.methods.find(m => m.id === id)
  if (main) {
    updateShop(shop.value.id, { payout: { ...shop.value.payout, method: main.provider, account: main.account } })
    show(`${main.provider} is now the main payout method`)
  }
}

// Edit / Add method: the payout panel from registration.
const panelOpen = ref(false)
const editing = ref<PayoutMethod | null>(null)
const panelCurrency = computed(() => (settings.value.currency === 'NGN' ? 'NGN' : 'KES'))
const empty = (): BankAccount => ({ bank: '', accountNumber: '', accountName: '' })
const localPhone = (value: string) => digitsOnly(value).replace(/^254/, '')

function openPanel(method: PayoutMethod | null) {
  editing.value = method
  panelOpen.value = true
}

function onPanelSave(value: { kesMethod: KesMethod, mpesaPhone: string, kenyanBank: BankAccount, nigerianBank: BankAccount }) {
  const payTo = describePayTo({ currency: panelCurrency.value, ...value }, account.value.ownerName)
  if (!payTo) return
  const bank = panelCurrency.value === 'NGN' ? value.nigerianBank : value.kenyanBank
  const next: PayoutMethod = {
    id: editing.value?.id ?? `m${Date.now()}`,
    kind: payTo.kind,
    provider: payTo.method,
    account: payTo.kind === 'mpesa' ? formatKenyanMobile(value.mpesaPhone) : `•••• ${digitsOnly(bank.accountNumber).slice(-4)}`,
    holder: payTo.kind === 'mpesa' ? account.value.ownerName.toUpperCase() : bank.accountName.toUpperCase(),
    main: editing.value?.main ?? settings.value.methods.length === 0,
  }
  const list = settings.value.methods
  const i = list.findIndex(m => m.id === next.id)
  if (i === -1) list.push(next)
  else list.splice(i, 1, next)
  if (next.main) makeMain(next.id)
  show(editing.value ? 'Payout method updated' : 'Payout method added')
}
</script>

<template>
  <SettingsShell>
    <SettingsCard title="How this shop is paid">
      <template #action>
        <button
          type="button"
          class="flex shrink-0 items-center gap-1.5 rounded-sm text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
          aria-haspopup="dialog"
          @click="openPanel(null)"
        >
          <IconPlus :size="16" />
          Add method
        </button>
      </template>

      <fieldset class="mt-4">
        <legend class="mb-[7px] text-label leading-[normal] text-ink">
          Currency
        </legend>
        <div class="grid grid-cols-3 gap-2.5 sm:gap-3">
          <RegisterRadioCard
            v-for="currency in SETTINGS_CURRENCIES"
            :key="currency.code"
            :model-value="settings.currency"
            name="settings-currency"
            :value="currency.code"
            :indicator="false"
            class="h-14 justify-center sm:justify-start"
            @update:model-value="setCurrency($event)"
          >
            <span class="text-[15px] font-bold text-ink">{{ currency.code }}</span>
            <span class="ml-auto hidden truncate text-caption text-soft sm:inline">{{ currency.name }}</span>
          </RegisterRadioCard>
        </div>
      </fieldset>

      <div class="mt-5">
        <p class="mb-[7px] text-label leading-[normal] text-ink">
          Pay to
        </p>
        <ul class="flex flex-col gap-3">
          <li
            v-for="method in settings.methods"
            :key="method.id"
            class="flex flex-wrap items-center gap-x-3.5 gap-y-3 rounded-card border border-line px-4 py-3.5 sm:flex-nowrap sm:px-5 sm:py-4"
          >
            <BaseBrandMark
              :name="method.provider"
              :src="BRAND_LOGOS[method.provider] ?? ''"
              shape="circle"
              size="lg"
            />
            <div class="min-w-0 flex-1">
              <p class="break-words text-[16px] font-bold leading-[1.3] text-ink">
                {{ method.provider }} · {{ method.account }}
              </p>
              <p
                v-if="method.holder"
                class="mt-0.5 truncate text-sm uppercase text-soft"
              >
                {{ method.holder }}
              </p>
            </div>
            <div class="flex w-full items-center justify-end gap-4 sm:w-auto">
              <BaseTag
                v-if="method.main"
                tone="brand"
              >
                Main
              </BaseTag>
              <button
                v-else
                type="button"
                class="rounded-sm text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
                @click="makeMain(method.id)"
              >
                Make main<span class="sr-only">: {{ method.provider }}</span>
              </button>
              <button
                type="button"
                class="rounded-sm text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
                aria-haspopup="dialog"
                @click="openPanel(method)"
              >
                Edit<span class="sr-only">: {{ method.provider }}</span>
              </button>
            </div>
          </li>
        </ul>
      </div>

      <fieldset class="mt-5">
        <legend class="mb-[7px] text-label leading-[normal] text-ink">
          How often?
        </legend>
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <RegisterRadioCard
            v-for="option in PAYOUT_FREQUENCIES"
            :key="option.value"
            v-model="frequency"
            name="settings-frequency"
            :value="option.value"
            class="py-3.5 sm:min-h-[76px]"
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
    </SettingsCard>

    <RegisterPayoutPanel
      v-model:open="panelOpen"
      :currency="panelCurrency"
      :kes-method="editing?.kind === 'bank' ? 'bank' : 'mpesa'"
      :mpesa-phone="editing?.kind === 'mpesa' ? localPhone(editing.account) : ''"
      :kenyan-bank="editing?.kind === 'bank' && panelCurrency === 'KES' ? { ...empty(), bank: editing.provider } : empty()"
      :nigerian-bank="editing?.kind === 'bank' && panelCurrency === 'NGN' ? { ...empty(), bank: editing.provider } : empty()"
      @save="onPanelSave"
    />
  </SettingsShell>
</template>
