<script setup lang="ts">
import type { ShopImageType, ShopProfile } from '#shared/types/vendor-api'

definePageMeta({ layout: 'vendor', vendorTitle: 'Settings' })
useSeoMeta({ title: 'Shop profile · Settings · Koko Market for Business' })

const shop = useSettingsShop()
const { profile, logoUrl, coverUrl, loading, failed, refresh, save, uploadImage } = useShopProfile(shop)
// The preview shows today's hours, prep time and pickup as customers will see them.
const { hours } = useShopHours(shop)
const { settings: delivery } = useShopDelivery(shop)
const { show } = useVendorToast()

// ---------- Details: edit a copy, the preview follows it live; sent on "Save profile" ----------
const draft = ref({ name: '', phone: '', landmark: '', about: '', cuisines: [] as string[] })
function fill(p: ShopProfile) {
  draft.value = {
    name: p.name,
    // "+254712345678" → "712345678" for the phone field.
    phone: p.shopPhone ? digitsOnly(p.shopPhone).replace(/^254/, '') : '',
    landmark: p.landmark ?? '',
    about: p.about ?? '',
    cuisines: [...p.cuisineTags],
  }
}
/** The shop the form was filled for. */
let filledFor = ''
watch(profile, (p) => {
  const id = shop.value.apiId ?? ''
  if (!p || filledFor === id) return
  fill(p)
  filledFor = id
}, { immediate: true })

function toggleCuisine(code: string) {
  const list = draft.value.cuisines
  const i = list.indexOf(code)
  if (i === -1) list.push(code)
  else list.splice(i, 1)
}

const errors = ref({ name: '', phone: '' })
const saving = ref(false)
const saveError = ref('')
async function onSave() {
  if (saving.value) return
  const d = draft.value
  errors.value = {
    name: d.name.trim() ? '' : 'Give your shop a name.',
    phone: !d.phone.trim() || isKenyanMobile(d.phone) ? '' : 'Enter a Kenyan mobile number, like 712 345 678.',
  }
  if (errors.value.name || errors.value.phone) return
  saving.value = true
  saveError.value = ''
  const result = await save({
    name: d.name.trim(),
    landmark: d.landmark.trim(),
    shopPhone: d.phone.trim() ? kenyanMobileE164(d.phone) : null,
    about: d.about.trim() || null,
    cuisineTags: [...d.cuisines],
  })
  saving.value = false
  if (!result.ok) {
    saveError.value = result.message
    return
  }
  fill(result.profile)
  show('Profile saved')
}

// ---------- Logo and cover: upload as soon as one is picked ----------
const fileInput = ref<HTMLInputElement | null>(null)
const picking = ref<ShopImageType>('shop_cover')
const uploading = ref<ShopImageType | null>(null)
const imageError = ref('')
function pickImage(type: ShopImageType) {
  if (uploading.value) return
  picking.value = type
  fileInput.value?.click()
}
async function onImage(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  imageError.value = ''
  uploading.value = picking.value
  const result = await uploadImage(picking.value, file)
  const type = uploading.value
  uploading.value = null
  if (!result.ok) {
    imageError.value = result.message
    return
  }
  show(type === 'shop_logo' ? 'Logo updated' : 'Cover photo updated')
}

// ---------- Preview ----------
const cuisineLabel = computed(() => profile.value?.cuisineTagOptions.find(o => o.code === draft.value.cuisines[0])?.label ?? '')
const closesToday = computed(() => {
  const today = new Date().toLocaleDateString('en-US', { timeZone: NAIROBI_TIME_ZONE, weekday: 'long' }).toLowerCase()
  const day = hours.value?.days.find(d => d.day === today)
  return day?.open && day.closesAt ? formatTime(day.closesAt, true) : ''
})
const previewFee = computed(() => {
  const d = delivery.value
  if (!d) return '—'
  return d.deliveryEnabled ? deliveryFeeText(d.deliveryFee).amount : 'Off'
})
</script>

<template>
  <SettingsShell aside-first>
    <SettingsCard title="Shop profile">
      <!-- Loading -->
      <div
        v-if="loading"
        class="mt-4 flex flex-col gap-4"
        aria-busy="true"
        aria-label="Loading shop profile"
      >
        <span class="block h-[140px] animate-pulse rounded-input bg-chip sm:h-[160px]" />
        <span
          v-for="n in 3"
          :key="n"
          class="block h-[54px] animate-pulse rounded-input bg-chip"
        />
      </div>

      <!-- Couldn't load -->
      <div
        v-else-if="failed || !profile"
        class="mt-4 flex flex-col items-center gap-3 rounded-card border border-line px-5 py-10 text-center"
        role="alert"
      >
        <p class="text-[17px] font-bold text-ink">
          We couldn't load your shop profile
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
        <input
          ref="fileInput"
          type="file"
          accept="image/jpeg,image/png"
          class="hidden"
          @change="onImage"
        >
        <p class="mb-[7px] mt-4 text-label leading-[normal] text-ink">
          Cover photo and logo
        </p>
        <div class="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div class="relative h-[140px] flex-1 overflow-hidden rounded-input bg-g-100 sm:h-[160px]">
            <BaseCoverImage
              :src="coverUrl"
              alt="Cover photo"
              :width="570"
              :height="160"
            />
            <span
              v-if="uploading === 'shop_cover'"
              class="absolute inset-0 grid place-items-center bg-ink/40 text-[15px] font-bold text-white"
              aria-live="polite"
            >Uploading…</span>
            <button
              type="button"
              class="absolute bottom-3 right-3 rounded-sm bg-surface px-3 py-1.5 text-sm font-bold text-g-700 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 disabled:cursor-not-allowed disabled:text-faint"
              :disabled="uploading !== null"
              @click="pickImage('shop_cover')"
            >
              Change cover
            </button>
          </div>
          <div class="relative -mt-12 ml-4 self-start sm:mt-0 sm:ml-0 sm:self-auto">
            <span class="relative block rounded-full bg-surface p-1 sm:p-0">
              <BaseBrandMark
                :name="shop.name"
                :src="logoUrl"
                shape="circle"
                size="xl"
              />
              <span
                v-if="uploading === 'shop_logo'"
                class="absolute inset-0 grid place-items-center rounded-full bg-ink/40 text-xs font-bold text-white"
                aria-live="polite"
              >Uploading…</span>
            </span>
            <button
              type="button"
              class="absolute -bottom-1 -right-3 rounded-sm border border-line bg-surface px-2.5 py-1 text-sm font-bold text-g-700 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 disabled:cursor-not-allowed disabled:text-faint"
              aria-label="Change logo"
              :disabled="uploading !== null"
              @click="pickImage('shop_logo')"
            >
              Change
            </button>
          </div>
        </div>

        <p
          v-if="imageError"
          class="mt-2 text-caption text-danger"
          role="alert"
        >
          {{ imageError }}
        </p>
        <p
          v-else
          class="mt-2 text-caption text-soft"
        >
          JPG or PNG, up to 10 MB. A new photo shows straight away.
        </p>

        <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <BaseInput
            id="profile-name"
            v-model="draft.name"
            label="Shop name"
            autocomplete="off"
            :error="errors.name"
          />
          <BasePhoneInput
            id="profile-phone"
            v-model="draft.phone"
            label="Shop phone"
            note="shown to customers"
            :error="errors.phone"
          />
        </div>
        <p
          v-if="profile.area"
          class="mt-4 flex items-center gap-2 text-[15px] text-soft"
        >
          <IconMapPin
            :size="16"
            class="shrink-0"
          />
          Area: <span class="font-semibold text-ink">{{ profile.area }}</span>
        </p>
        <!-- Wrapped: BaseInput passes class to the <input> itself. -->
        <div class="mt-4">
          <BaseInput
            id="profile-landmark"
            v-model="draft.landmark"
            label="Landmark"
            note="riders and pickup customers use this to find you"
            autocomplete="off"
          >
            <template #leading>
              <IconMapPin :size="18" />
            </template>
          </BaseInput>
        </div>
        <div class="mt-4">
          <BaseTextarea
            id="profile-about"
            v-model="draft.about"
            label="About your shop"
            :rows="3"
            placeholder="What you cook and what customers love about it"
          />
        </div>

        <fieldset class="mt-5">
          <legend class="mb-2.5 text-label leading-[normal] text-ink">
            Cuisine tags
          </legend>
          <div class="flex flex-wrap gap-2.5">
            <button
              v-for="tag in profile.cuisineTagOptions"
              :key="tag.code"
              type="button"
              class="h-11 rounded-input border px-4 text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 sm:h-12 sm:px-5"
              :class="draft.cuisines.includes(tag.code) ? 'border-g-500 bg-g-25 text-g-700' : 'border-line bg-surface text-ink hover:border-field'"
              :aria-pressed="draft.cuisines.includes(tag.code)"
              @click="toggleCuisine(tag.code)"
            >
              {{ tag.label }}
            </button>
          </div>
        </fieldset>

        <p
          v-if="saveError"
          class="mt-4 rounded-input bg-danger-bg px-4 py-3 text-[15px] text-danger"
          role="alert"
        >
          {{ saveError }}
        </p>

        <SettingsSaveBar
          label="Save profile"
          :loading="saving"
          @save="onSave"
        />
      </template>
    </SettingsCard>

    <template #aside>
      <SettingsShopPreview
        v-if="profile"
        :name="draft.name"
        :cuisine="cuisineLabel"
        :landmark="draft.landmark"
        :closes-today="closesToday"
        :cover-url="coverUrl"
        :logo-url="logoUrl"
        :prep-minutes="hours?.defaultPrepMinutes ?? 15"
        :pickup-on="delivery?.pickupEnabled ?? true"
        :delivery-fee="previewFee"
      />
      <span
        v-else-if="loading"
        class="block h-[360px] animate-pulse rounded-card bg-chip"
        aria-hidden="true"
      />
    </template>
  </SettingsShell>
</template>
