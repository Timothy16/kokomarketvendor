<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'How do you want to get paid? · Koko Market for Business' })

const { state, validatePayout } = useRegistration()
const payout = computed(() => state.value.payout)
const account = computed(() => state.value.account)

// M-Pesa defaults to the phone number from step 1.
if (!payout.value.mpesaPhone) payout.value.mpesaPhone = account.value.phone

const editingMpesa = ref(!isKenyanMobile(payout.value.mpesaPhone))
const errors = ref<Record<string, string>>({})
const submitted = ref(false)
const pending = ref(false)

const hasBank = computed(() => Boolean(payout.value.bank || payout.value.accountNumber || payout.value.accountName))
// TODO: replace with the bank's account-name lookup once the API exists.
const accountNameVerified = computed(() =>
  /^\d{8,16}$/.test(digitsOnly(payout.value.accountNumber)) && payout.value.accountName.trim().length > 2,
)

watch(payout, () => {
  if (submitted.value) errors.value = validatePayout()
  if (!hasBank.value) payout.value.bankIsMain = false
}, { deep: true })

function doneEditingMpesa() {
  if (isKenyanMobile(payout.value.mpesaPhone)) {
    editingMpesa.value = false
    delete errors.value.mpesaPhone
  }
  else {
    errors.value = { ...errors.value, mpesaPhone: 'Enter a Kenyan mobile number, like 712 345 678.' }
  }
}

async function onSubmit() {
  submitted.value = true
  errors.value = validatePayout()
  const first = Object.keys(errors.value)[0]
  if (first) {
    if (first === 'mpesaPhone') editingMpesa.value = true
    await nextTick()
    document.getElementById(`payout-${first}`)?.focus()
    return
  }
  pending.value = true
  try {
    // TODO: connect API: save payout methods.
    await new Promise(resolve => setTimeout(resolve, 600))
    await navigateTo('/register/review')
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <RegisterShell
    step="payout"
    title="How do you want to get paid?"
    subtitle="Add M-Pesa, a bank account or both. We pay in KES to your main method."
    back-to="/register/documents"
    continue-label="Save and continue"
    :loading="pending"
    @submit="onSubmit"
  >
    <div class="flex flex-col gap-3">
      <!-- M-Pesa -->
      <section
        class="rounded-card border border-line bg-surface px-4 py-3.5"
        aria-labelledby="mpesa-title"
      >
        <div class="flex items-center gap-3">
          <BaseBrandMark
            name="M-Pesa"
            :src="BRAND_LOGOS['M-Pesa']"
            size="lg"
          />
          <div class="min-w-0 flex-1">
            <h2
              id="mpesa-title"
              class="text-table font-bold leading-[1.3] text-ink"
            >
              M-Pesa<template v-if="!editingMpesa">
                · {{ formatKenyanMobile(payout.mpesaPhone) }}
              </template>
            </h2>
            <p
              v-if="account.ownerName"
              class="mt-0.5 text-xs text-soft"
            >
              Registered to {{ account.ownerName.toUpperCase() }}
            </p>
          </div>
          <BaseTag
            v-if="!payout.bankIsMain"
            tone="brand"
          >
            Main
          </BaseTag>
          <button
            v-if="!editingMpesa"
            type="button"
            class="rounded-sm px-1 text-label font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            aria-label="Edit M-Pesa number"
            @click="editingMpesa = true"
          >
            Edit
          </button>
        </div>
        <div
          v-if="editingMpesa"
          class="mt-4 flex items-start gap-3"
        >
          <BasePhoneInput
            id="payout-mpesaPhone"
            v-model="payout.mpesaPhone"
            label="M-Pesa number"
            :error="errors.mpesaPhone"
            class="flex-1"
            @keydown.enter.prevent="doneEditingMpesa"
          />
          <BaseButton
            variant="light"
            size="md"
            class="mt-[30px] shrink-0"
            @click="doneEditingMpesa"
          >
            Done
          </BaseButton>
        </div>
      </section>

      <!-- Bank account -->
      <section
        class="rounded-card border bg-surface px-4 py-3.5 transition-colors"
        :class="hasBank ? 'border-g-500' : 'border-line'"
        aria-labelledby="bank-title"
      >
        <div class="flex items-center gap-3 border-b border-line pb-3.5">
          <BaseBrandMark
            :name="payout.bank || 'Bank'"
            :src="BRAND_LOGOS[payout.bank] ?? ''"
            size="lg"
          />
          <div class="min-w-0 flex-1">
            <h2
              id="bank-title"
              class="text-table font-bold leading-[1.3] text-ink"
            >
              Bank account
            </h2>
            <p class="mt-0.5 text-xs text-soft">
              Optional second method
            </p>
          </div>
          <BaseTag
            v-if="payout.bankIsMain"
            tone="brand"
          >
            Main
          </BaseTag>
        </div>

        <div class="mt-3.5 flex flex-col gap-4">
          <div class="grid gap-4 sm:grid-cols-2">
            <BaseSelect
              id="payout-bank"
              v-model="payout.bank"
              label="Bank"
              placeholder="Choose your bank"
              :options="KENYAN_BANKS"
              :error="errors.bank"
            />
            <BaseInput
              id="payout-accountNumber"
              v-model="payout.accountNumber"
              label="Account number"
              inputmode="numeric"
              autocomplete="off"
              :error="errors.accountNumber"
            />
          </div>
          <BaseInput
            id="payout-accountName"
            v-model="payout.accountName"
            label="Account name"
            autocomplete="off"
            autocapitalize="characters"
            :error="errors.accountName"
            hint="The name must match your business or your ID."
          >
            <template
              v-if="accountNameVerified"
              #trailing
            >
              <span
                class="grid size-9 place-items-center"
                role="img"
                aria-label="Account name confirmed"
              >
                <IconCheckCircleSolid class="text-g-500" />
              </span>
            </template>
          </BaseInput>
          <BaseCheckbox
            id="payout-bankIsMain"
            v-model="payout.bankIsMain"
          >
            Make this my main payout method
          </BaseCheckbox>
        </div>
      </section>
    </div>
  </RegisterShell>
</template>
