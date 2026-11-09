<script setup lang="ts">
import type { ImageUpload, MapPoint, PayoutAccountDraft } from '~/composables/useRegistration'
import type { ShopPayout, VendorShop } from '~/composables/useVendorAccount'

/** "Add a shop" (new location under the brand) or "Edit shop" for an existing one. */
const props = withDefaults(defineProps<{ shop?: VendorShop | null }>(), { shop: null })
const emit = defineEmits<{ saved: [id: string, added: boolean] }>()
const open = defineModel<boolean>('open', { default: false })

const { account, firstShop, addShop, updateShop } = useVendorAccount()

const isEdit = computed(() => Boolean(props.shop))
/** The first shop has no "same as" option: it is the account the others copy. */
const isFirst = computed(() => props.shop?.id === firstShop.value.id)
const frequencyLabel = (shop: VendorShop) => PAYOUT_FREQUENCIES.find(f => f.value === shop.payout.frequency)?.title ?? ''

interface Form {
  name: string
  nameEdited: boolean
  area: string
  landmark: string
  location: MapPoint | null
  locationMoved: boolean
  phone: string
  logo: ImageUpload | null
  cover: ImageUpload | null
  payoutChoice: 'same' | 'different'
  account: PayoutAccountDraft
}

const form = ref<Form>(blankForm())
const errors = ref<Record<string, string>>({})
const submitted = ref(false)
const pending = ref(false)

function blankForm(): Form {
  return {
    name: '',
    nameEdited: false,
    area: '',
    landmark: '',
    location: null,
    locationMoved: false,
    phone: '',
    logo: null,
    cover: null,
    payoutChoice: 'same',
    account: emptyPayoutAccount(),
  }
}

const asUpload = (url: string): ImageUpload | null => (url ? { fileName: '', previewUrl: url } : null)
const samePayout = (a: ShopPayout, b: ShopPayout) => a.method === b.method && a.account === b.account && a.currency === b.currency

// The map is heavy to start; wait until the panel has slid in so the motion stays smooth.
const mapReady = ref(false)
let mapTimer: ReturnType<typeof setTimeout> | undefined
watch(open, (value) => {
  clearTimeout(mapTimer)
  if (value) mapTimer = setTimeout(() => (mapReady.value = true), 650)
  else mapReady.value = false
})
onBeforeUnmount(() => clearTimeout(mapTimer))

// Fresh form each time the panel opens.
watch(open, (value) => {
  if (!value) return
  errors.value = {}
  submitted.value = false
  const shop = props.shop
  if (!shop) {
    form.value = blankForm()
    return
  }
  form.value = {
    ...blankForm(),
    name: shop.name,
    nameEdited: true,
    area: shop.area,
    landmark: shop.landmark,
    phone: shop.phone,
    logo: asUpload(shop.logoUrl),
    cover: asUpload(shop.coverUrl),
    payoutChoice: !isFirst.value && samePayout(shop.payout, firstShop.value.payout) ? 'same' : 'different',
    account: { ...emptyPayoutAccount(), currency: shop.payout.currency },
  }
})

// Suggest "Brand + Area" for new shops until the vendor types their own name.
watch(() => form.value.area, (area) => {
  if (!isEdit.value && !form.value.nameEdited) form.value.name = [account.value.brandName, area].filter(Boolean).join(' ')
})

/** The payout the shop will have, or null when a new account is needed but not set. */
const resultingPayout = computed<ShopPayout | null>(() => {
  const first = firstShop.value
  if (form.value.payoutChoice === 'same' && !isFirst.value) return { ...first.payout }
  const payTo = describePayTo(form.value.account, account.value.ownerName)
  if (payTo) {
    return {
      method: payTo.method,
      account: payTo.account,
      currency: form.value.account.currency,
      frequency: props.shop?.payout.frequency ?? first.payout.frequency,
    }
  }
  // Editing without picking a new account keeps the current one.
  return props.shop ? { ...props.shop.payout } : null
})

function validate() {
  const f = form.value
  const e: Record<string, string> = {}
  if (!f.name.trim()) e.name = 'Enter a name for this shop.'
  if (!f.area) e.area = 'Choose the area.'
  if (!f.landmark.trim()) e.landmark = 'Add a landmark so riders can find you.'
  if (!f.phone.trim()) e.phone = 'Enter the shop\'s phone number.'
  else if (!isKenyanMobile(f.phone)) e.phone = 'Enter a Kenyan mobile number, like 733 551 902.'
  if (!resultingPayout.value) e.payTo = 'Add the account we should pay this shop into.'
  return e
}

watch(form, () => {
  if (submitted.value) errors.value = validate()
}, { deep: true })

/** Enter in a text field saves, like a form. */
function onEnter(event: KeyboardEvent) {
  if ((event.target as HTMLElement).tagName !== 'INPUT') return
  event.preventDefault()
  onSave()
}

async function onSave() {
  submitted.value = true
  errors.value = validate()
  const first = Object.keys(errors.value)[0]
  if (first) {
    document.getElementById(first === 'payTo' ? 'shop-form-account-payTo' : `shop-form-${first}`)?.focus()
    return
  }
  pending.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 600))
    const f = form.value
    const details = {
      name: f.name.trim(),
      area: f.area,
      landmark: f.landmark.trim(),
      phone: f.phone,
      // TODO: upload the images and keep the returned URLs.
      logoUrl: f.logo?.previewUrl ?? '',
      coverUrl: f.cover?.previewUrl ?? '',
      payout: resultingPayout.value!,
    }
    if (props.shop) {
      updateShop(props.shop.id, details)
      emit('saved', props.shop.id, false)
    }
    else {
      emit('saved', addShop(details), true)
    }
    open.value = false
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <BaseDrawer
    v-model:open="open"
    :title="isEdit ? 'Edit shop' : 'Add a shop'"
  >
    <div
      class="flex flex-col gap-4"
      @keydown.enter="onEnter"
    >
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <BaseInput
          id="shop-form-name"
          v-model="form.name"
          label="Shop name"
          autocomplete="off"
          :placeholder="`${account.brandName} Lavington`"
          :error="errors.name"
          @input="form.nameEdited = true"
        />
        <BaseSelect
          id="shop-form-area"
          v-model="form.area"
          label="Area"
          placeholder="Choose the area"
          :options="NAIROBI_AREAS"
          :error="errors.area"
        />
      </div>

      <BaseInput
        id="shop-form-landmark"
        v-model="form.landmark"
        label="Landmark"
        autocomplete="off"
        placeholder="e.g. Next to Lavington Mall, James Gichuru Rd"
        :error="errors.landmark"
      />

      <RegisterShopMap
        v-if="mapReady"
        v-model:location="form.location"
        v-model:moved="form.locationMoved"
        :area="form.area"
        :landmark="form.landmark"
      />
      <div
        v-else
        class="h-40 rounded-input border border-line bg-chip sm:h-[146px]"
        aria-hidden="true"
      />

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <BasePhoneInput
          id="shop-form-phone"
          v-model="form.phone"
          label="Shop phone"
          placeholder="733 551 902"
          :error="errors.phone"
        />
        <RegisterShopPhotos
          id="shop-form-photos"
          v-model:logo="form.logo"
          v-model:cover="form.cover"
          label="Logo and cover"
        />
      </div>

      <fieldset
        v-if="!isFirst"
        class="mt-1"
      >
        <legend class="mb-[7px] text-label leading-[normal] text-ink">
          Payout for this shop
        </legend>
        <div class="flex flex-col gap-3">
          <RegisterRadioCard
            v-model="form.payoutChoice"
            name="shop-form-payout"
            value="same"
            class="py-3.5"
          >
            <span class="min-w-0 flex-1">
              <span class="block text-[15px] font-bold leading-[1.3] text-ink">Same as {{ firstShop.name }}</span>
              <span class="mt-0.5 block text-caption text-soft">
                {{ payoutAccountLabel(firstShop.payout) }} · {{ firstShop.payout.currency }} · {{ frequencyLabel(firstShop) }}
              </span>
            </span>
          </RegisterRadioCard>
          <RegisterRadioCard
            v-model="form.payoutChoice"
            name="shop-form-payout"
            value="different"
            class="py-3.5"
          >
            <span class="min-w-0 flex-1">
              <span class="block text-[15px] font-bold leading-[1.3] text-ink">A different account</span>
              <span class="mt-0.5 block text-caption text-soft">
                <template v-if="shop && !samePayout(shop.payout, firstShop.payout)">
                  Now: {{ payoutAccountLabel(shop.payout) }} · {{ shop.payout.currency }}
                </template>
                <template v-else>M-Pesa or bank, in KES or NGN</template>
              </span>
            </span>
          </RegisterRadioCard>
        </div>
      </fieldset>

      <div
        v-if="isFirst || form.payoutChoice === 'different'"
        class="rounded-card border border-line p-4"
      >
        <RegisterPayoutAccount
          id="shop-form-account"
          v-model="form.account"
          narrow
          :owner-name="account.ownerName"
          :error="errors.payTo"
        />
      </div>

      <BaseNote v-if="!isEdit">
        The new shop starts with an empty menu. We review new shops before they go live.
      </BaseNote>
    </div>

    <template #footer>
      <BaseButton
        variant="secondary"
        class="w-[108px] shrink-0 sm:w-[150px]"
        @click="open = false"
      >
        Cancel
      </BaseButton>
      <BaseButton
        class="flex-1"
        :loading="pending"
        @click="onSave"
      >
        {{ isEdit ? 'Save changes' : 'Add shop' }}
      </BaseButton>
    </template>
  </BaseDrawer>
</template>
