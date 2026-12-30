<script setup lang="ts">
import type { ImageUpload, PayoutAccountDraft, PayoutFrequency } from '~/composables/useRegistration'
import type { ShopPayout, VendorShop } from '~/composables/useVendorAccount'
import type { CreateShopBody, ShopImageType, ShopPin } from '#shared/types/vendor-api'

/**
 * "Add a shop" (POST /vendor/shops; the new shop goes to review) or "Edit shop".
 * TODO: editing still only changes this visit's data until the edit-shop API is built.
 */
const props = withDefaults(defineProps<{ shop?: VendorShop | null }>(), { shop: null })
const emit = defineEmits<{ saved: [name: string, added: boolean] }>()
const open = defineModel<boolean>('open', { default: false })

const { account, shops, updateShop } = useVendorAccount()
const { options } = useOnboarding()
const { currencies, kesMethods, frequencies } = usePayoutChoices(() => options.data.value)
const { uploadImage, create } = useNewShop()
const session = useVendorSession()

const isEdit = computed(() => Boolean(props.shop))
const areas = computed(() => (options.data.value?.areas ?? []).map(a => a.name))
/** Shops whose payout account a new shop can reuse. */
const reusable = computed(() => shops.value.filter((s): s is VendorShop & { payout: ShopPayout } => Boolean(s.canReusePayout && s.apiId && s.payout) && s.id !== props.shop?.id))
const frequencyLabel = (payout: ShopPayout) => PAYOUT_FREQUENCIES.find(f => f.value === payout.frequency)?.title ?? payout.frequency

interface Form {
  name: string
  nameEdited: boolean
  area: string
  landmark: string
  pin: ShopPin | null
  phone: string
  logo: ImageUpload | null
  cover: ImageUpload | null
  /** A shop's apiId ("Same as") or 'new'. */
  payoutChoice: string
  account: PayoutAccountDraft
  frequency: PayoutFrequency
}

const form = ref<Form>(blankForm())
const fileIds = ref<Partial<Record<ShopImageType, string>>>({})
const uploading = ref(0)
const errors = ref<Record<string, string>>({})
const saveError = ref('')
const saveErrorRef = ref<HTMLElement | null>(null)
const submitted = ref(false)
const pending = ref(false)

function blankForm(): Form {
  return {
    name: '',
    nameEdited: false,
    area: '',
    landmark: '',
    pin: null,
    phone: '',
    logo: null,
    cover: null,
    payoutChoice: reusable.value[0]?.apiId ?? 'new',
    account: emptyPayoutAccount(),
    frequency: 'instant',
  }
}

const asUpload = (url: string): ImageUpload | null => (url ? { fileName: '', previewUrl: url } : null)

// Fresh form each time the panel opens.
watch(open, (value) => {
  if (!value) return
  errors.value = {}
  saveError.value = ''
  submitted.value = false
  fileIds.value = {}
  const shop = props.shop
  form.value = shop
    ? {
        ...blankForm(),
        name: shop.name,
        nameEdited: true,
        area: shop.area,
        landmark: shop.landmark,
        phone: shop.phone,
        logo: asUpload(shop.logoUrl),
        cover: asUpload(shop.coverUrl),
        payoutChoice: 'new',
        account: { ...emptyPayoutAccount(), ...(shop.payout ? { currency: shop.payout.currency } : {}) },
      }
    : blankForm()
})

// Suggest "Brand + Area" for new shops until the vendor types their own name.
watch(() => form.value.area, (area) => {
  if (!isEdit.value && !form.value.nameEdited) form.value.name = [account.value.brandName, area].filter(Boolean).join(' ')
})

const newAccount = computed(() => describePayTo(form.value.account, account.value.ownerName))

/** New shops upload the logo and cover straight away; their ids are sent with the shop. */
async function uploadPhoto(kind: 'logo' | 'cover', file: File) {
  const type: ShopImageType = kind === 'logo' ? 'shop_logo' : 'shop_cover'
  uploading.value++
  const result = await uploadImage(type, file)
  uploading.value--
  if (!result.ok) return result.message
  fileIds.value[type] = result.fileId
}

function validate() {
  const f = form.value
  const e: Record<string, string> = {}
  if (!f.name.trim()) e.name = 'Enter a name for this shop.'
  if (!f.area) e.area = 'Choose the area.'
  if (!f.landmark.trim()) e.landmark = 'Add a landmark so riders can find you.'
  if (!f.phone.trim()) e.phone = 'Enter the shop\'s phone number.'
  else if (!isKenyanMobile(f.phone)) e.phone = 'Enter a Kenyan mobile number, like 733 551 902.'
  if (uploading.value) e.photos = 'Wait for the photos to finish uploading.'
  // Editing without a new account keeps the current one.
  if (f.payoutChoice === 'new' && !newAccount.value && !isEdit.value) e.payTo = 'Add the account we should pay this shop into.'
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
  if (pending.value) return
  submitted.value = true
  saveError.value = ''
  errors.value = validate()
  const first = Object.keys(errors.value)[0]
  if (first) {
    document.getElementById(first === 'payTo' ? 'shop-form-account-payTo' : `shop-form-${first}`)?.focus()
    return
  }
  pending.value = true
  try {
    if (props.shop) saveEdit(props.shop)
    else if (!(await saveNew())) return
    open.value = false
  }
  finally {
    pending.value = false
  }
}

async function saveNew() {
  const f = form.value
  const body: CreateShopBody = {
    name: f.name.trim(),
    areaName: f.area,
    landmark: f.landmark.trim(),
    phone: kenyanMobileE164(f.phone),
    ...(f.pin ? { pin: f.pin } : {}),
    fileIds: Object.values(fileIds.value),
    payout: f.payoutChoice === 'new'
      ? { account: toPayoutBody(f.account, f.frequency) }
      : { sameAsShopId: f.payoutChoice },
  }
  const result = await create(body)
  if (!result.ok) {
    saveError.value = result.message
    nextTick(() => saveErrorRef.value?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
    return false
  }
  await session.load(true)
  emit('saved', body.name, true)
  return true
}

function saveEdit(shop: VendorShop) {
  const f = form.value
  const same = shops.value.find(s => s.apiId === f.payoutChoice)
  const payTo = newAccount.value
  const payout: ShopPayout | null = same?.payout
    ? { ...same.payout }
    : payTo
      ? { method: payTo.method, account: payTo.account, currency: f.account.currency, frequency: shop.payout?.frequency ?? 'instant' }
      : shop.payout
  updateShop(shop.id, {
    name: f.name.trim(),
    area: f.area,
    landmark: f.landmark.trim(),
    phone: f.phone,
    logoUrl: f.logo?.previewUrl ?? '',
    coverUrl: f.cover?.previewUrl ?? '',
    payout,
  })
  emit('saved', f.name.trim(), false)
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
          :placeholder="options.data.value ? 'Choose the area' : 'Loading areas…'"
          :options="areas"
          :error="errors.area"
        />
      </div>

      <ShopsLandmarkField
        id="shop-form-landmark"
        v-model="form.landmark"
        v-model:pin="form.pin"
        label="Landmark customers and riders know"
        placeholder="e.g. Lavington Mall, James Gichuru Rd"
        :error="errors.landmark"
      />

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <BasePhoneInput
          id="shop-form-phone"
          v-model="form.phone"
          label="Shop phone"
          placeholder="733 551 902"
          :error="errors.phone"
        />
        <div>
          <RegisterShopPhotos
            id="shop-form-photos"
            v-model:logo="form.logo"
            v-model:cover="form.cover"
            label="Logo and cover"
            :types="['image/jpeg', 'image/png']"
            :max-bytes="MAX_DOCUMENT_BYTES"
            :upload="isEdit ? undefined : uploadPhoto"
          />
          <p
            v-if="errors.photos"
            class="mt-1.5 text-caption text-danger"
          >
            {{ errors.photos }}
          </p>
        </div>
      </div>

      <fieldset
        v-if="reusable.length"
        class="mt-1"
      >
        <legend class="mb-[7px] text-label leading-[normal] text-ink">
          Payout for this shop
        </legend>
        <div class="flex flex-col gap-3">
          <RegisterRadioCard
            v-for="other in reusable"
            :key="other.id"
            v-model="form.payoutChoice"
            name="shop-form-payout"
            :value="other.apiId!"
            class="py-3.5"
          >
            <span class="min-w-0 flex-1">
              <span class="block text-[15px] font-bold leading-[1.3] text-ink">Same as {{ other.name }}</span>
              <span class="mt-0.5 block text-caption text-soft">
                {{ payoutAccountLabel(other.payout) }} · {{ other.payout.currency }} · {{ frequencyLabel(other.payout) }}
              </span>
            </span>
          </RegisterRadioCard>
          <RegisterRadioCard
            v-model="form.payoutChoice"
            name="shop-form-payout"
            value="new"
            class="py-3.5"
          >
            <span class="min-w-0 flex-1">
              <span class="block text-[15px] font-bold leading-[1.3] text-ink">A different account</span>
              <span class="mt-0.5 block text-caption text-soft">
                <template v-if="shop?.payout">Now: {{ payoutAccountLabel(shop.payout) }} · {{ shop.payout.currency }}</template>
                <template v-else>M-Pesa or a bank account</template>
              </span>
            </span>
          </RegisterRadioCard>
        </div>
      </fieldset>

      <div
        v-if="form.payoutChoice === 'new'"
        class="flex flex-col gap-5 rounded-card border border-line p-4"
      >
        <RegisterPayoutAccount
          id="shop-form-account"
          v-model="form.account"
          narrow
          :owner-name="account.ownerName"
          :error="errors.payTo"
          :currencies="currencies"
          :kes-methods="kesMethods"
        />
        <RegisterPayoutFrequency
          v-if="!isEdit"
          v-model="form.frequency"
          name="shop-form-frequency"
          :options="frequencies"
          narrow
        />
      </div>

      <p
        v-if="saveError"
        ref="saveErrorRef"
        class="rounded-input bg-danger-bg px-4 py-3 text-sm text-danger"
        role="alert"
      >
        {{ saveError }}
      </p>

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
