<script setup lang="ts">
/** "Download statement": date range, shop, format, email copy. The download itself waits for the API. */
const open = defineModel<boolean>('open', { default: false })
const { shops } = useVendorAccount()
const shop = useSettingsShop()
const { comingSoon } = useVendorToast()

type Preset = 'week' | 'last-month' | 'month' | 'custom'
const PRESETS: { value: Preset, label: string }[] = [
  { value: 'week', label: 'This week' },
  { value: 'last-month', label: 'Last month' },
  { value: 'month', label: 'This month' },
  { value: 'custom', label: 'Custom' },
]

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

function range(preset: Preset): [string, string] {
  const now = new Date()
  if (preset === 'week') {
    const monday = new Date(now)
    monday.setDate(now.getDate() - ((now.getDay() + 6) % 7))
    return [iso(monday), iso(now)]
  }
  if (preset === 'month') return [iso(new Date(now.getFullYear(), now.getMonth(), 1)), iso(now)]
  return [iso(new Date(now.getFullYear(), now.getMonth() - 1, 1)), iso(new Date(now.getFullYear(), now.getMonth(), 0))]
}

const form = ref({ preset: 'last-month' as Preset, from: '', to: '', shopId: '', format: 'pdf' as 'pdf' | 'csv', email: true })

watch(open, (value) => {
  if (!value) return
  const [from, to] = range('last-month')
  form.value = { preset: 'last-month', from, to, shopId: shop.value.id, format: 'pdf', email: true }
})

function pickPreset(preset: Preset) {
  form.value.preset = preset
  if (preset !== 'custom') [form.value.from, form.value.to] = range(preset)
}

const shopOptions = computed(() => shops.value.map(s => s.name))
const shopName = computed({
  get: () => shops.value.find(s => s.id === form.value.shopId)?.name ?? '',
  set: (name: string) => (form.value.shopId = shops.value.find(s => s.name === name)?.id ?? form.value.shopId),
})

function onDownload() {
  comingSoon('Download statement')
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    title="Download statement"
    description="Orders, packaging, refunds and payouts for the dates you pick."
  >
    <div
      class="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap"
      role="radiogroup"
      aria-label="Dates"
    >
      <button
        v-for="preset in PRESETS"
        :key="preset.value"
        type="button"
        role="radio"
        :aria-checked="form.preset === preset.value"
        class="h-12 rounded-input border px-4 text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
        :class="form.preset === preset.value ? 'border-g-500 bg-g-25 text-g-700' : 'border-line bg-surface text-ink hover:border-field'"
        @click="pickPreset(preset.value)"
      >
        {{ preset.label }}
      </button>
    </div>

    <div class="mt-4 grid grid-cols-2 gap-3">
      <div>
        <label
          for="statement-from"
          class="mb-[7px] block text-label leading-[normal] text-ink"
        >From</label>
        <input
          id="statement-from"
          v-model="form.from"
          type="date"
          :max="form.to"
          class="block h-[54px] w-full min-w-0 rounded-input border border-field bg-surface px-3 text-[15.5px] text-ink outline-none focus:border-[1.5px] focus:border-g-500 focus:shadow-focus"
          @input="form.preset = 'custom'"
        >
      </div>
      <div>
        <label
          for="statement-to"
          class="mb-[7px] block text-label leading-[normal] text-ink"
        >To</label>
        <input
          id="statement-to"
          v-model="form.to"
          type="date"
          :min="form.from"
          class="block h-[54px] w-full min-w-0 rounded-input border border-field bg-surface px-3 text-[15.5px] text-ink outline-none focus:border-[1.5px] focus:border-g-500 focus:shadow-focus"
          @input="form.preset = 'custom'"
        >
      </div>
    </div>

    <div class="mt-4">
      <BaseSelect
        id="statement-shop"
        v-model="shopName"
        label="Shop"
        :options="shopOptions"
      >
        <template #leading>
          <IconStore
            :size="18"
            class="text-g-700"
          />
        </template>
      </BaseSelect>
    </div>

    <fieldset class="mt-4">
      <legend class="mb-[7px] text-label leading-[normal] text-ink">
        Format
      </legend>
      <div class="grid grid-cols-2 gap-3">
        <RegisterRadioCard
          v-for="format in (['pdf', 'csv'] as const)"
          :key="format"
          v-model="form.format"
          name="statement-format"
          :value="format"
          :indicator="false"
          class="py-3"
        >
          <span class="grid size-10 shrink-0 place-items-center rounded-sm border border-line bg-surface text-xs font-extrabold uppercase text-ink">{{ format }}</span>
          <span class="min-w-0">
            <span class="block text-[16px] font-bold uppercase text-ink">{{ format }}</span>
            <span class="block text-sm leading-[1.35] text-soft">{{ format === 'pdf' ? 'To print or share' : 'For Excel' }}</span>
          </span>
        </RegisterRadioCard>
      </div>
    </fieldset>

    <BaseCheckbox
      id="statement-email"
      v-model="form.email"
      class="mb-4 mt-4"
    >
      Also email it to <strong class="font-semibold text-ink">orders@kitchenette.co.ke</strong>
    </BaseCheckbox>

    <template #footer>
      <BaseButton
        variant="secondary"
        class="w-[108px] shrink-0 sm:w-[180px]"
        @click="open = false"
      >
        Cancel
      </BaseButton>
      <BaseButton
        class="flex-1"
        @click="onDownload"
      >
        Download
      </BaseButton>
    </template>
  </BaseModal>
</template>
