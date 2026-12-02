<script setup lang="ts">
definePageMeta({ layout: 'vendor', vendorTitle: 'Settings' })
useSeoMeta({ title: 'Shop profile · Settings · Koko Market for Business' })

const shop = useSettingsShop()
const { settings, closesToday } = useShopSettings(shop)
const { updateShop } = useVendorAccount()
const { pending, save } = useSettingsSave()
const { comingSoon } = useVendorToast()
const cover = useImageFallback(() => shop.value.coverUrl)
const coverRef = cover.imageRef

// Edit a copy; the preview follows it live. Saved on "Save profile".
const draft = ref(fromShop())
function fromShop() {
  return {
    name: shop.value.name,
    phone: shop.value.phone,
    landmark: shop.value.landmark,
    about: settings.value.about,
    cuisines: [...settings.value.cuisines],
  }
}
watch(() => shop.value.id, () => (draft.value = fromShop()))

function toggleCuisine(tag: string) {
  const list = draft.value.cuisines
  const i = list.indexOf(tag)
  if (i === -1) list.push(tag)
  else list.splice(i, 1)
}

function onSave() {
  save('Profile saved', () => {
    const d = draft.value
    updateShop(shop.value.id, { name: d.name.trim() || shop.value.name, phone: d.phone, landmark: d.landmark.trim() })
    settings.value.about = d.about.trim()
    settings.value.cuisines = [...d.cuisines]
  })
}
</script>

<template>
  <SettingsShell aside-first>
    <SettingsCard title="Shop profile">
      <p class="mb-[7px] mt-4 text-label leading-[normal] text-ink">
        Cover photo and logo
      </p>
      <div class="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div class="relative h-[140px] flex-1 overflow-hidden rounded-input bg-g-100 sm:h-[160px]">
          <NuxtImg
            v-if="shop.coverUrl && !shop.coverUrl.startsWith('blob:') && !cover.failed.value"
            ref="coverRef"
            :src="shop.coverUrl"
            alt="Cover photo"
            width="570"
            height="160"
            densities="x1 x2"
            fit="cover"
            class="size-full object-cover"
            @error="cover.onError"
          />
          <span
            v-else
            class="grid size-full place-items-center text-g-500"
            aria-hidden="true"
          ><IconStore :size="28" /></span>
          <button
            type="button"
            class="absolute bottom-3 right-3 rounded-sm bg-surface px-3 py-1.5 text-sm font-bold text-g-700 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            @click="comingSoon('Change cover')"
          >
            Change cover
          </button>
        </div>
        <div class="relative -mt-12 ml-4 self-start sm:mt-0 sm:ml-0 sm:self-auto">
          <span class="block rounded-full bg-surface p-1 sm:p-0">
            <BaseBrandMark
              :name="shop.name"
              :src="shop.logoUrl"
              shape="circle"
              size="xl"
            />
          </span>
          <button
            type="button"
            class="absolute -bottom-1 -right-3 rounded-sm border border-line bg-surface px-2.5 py-1 text-sm font-bold text-g-700 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            aria-label="Change logo"
            @click="comingSoon('Change logo')"
          >
            Change
          </button>
        </div>
      </div>

      <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <BaseInput
          id="profile-name"
          v-model="draft.name"
          label="Shop name"
          autocomplete="off"
        />
        <BasePhoneInput
          id="profile-phone"
          v-model="draft.phone"
          label="Shop phone"
          note="shown to customers"
        />
      </div>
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
            v-for="tag in CUISINES"
            :key="tag"
            type="button"
            class="h-11 rounded-input border px-4 text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 sm:h-12 sm:px-5"
            :class="draft.cuisines.includes(tag) ? 'border-g-500 bg-g-25 text-g-700' : 'border-line bg-surface text-ink hover:border-field'"
            :aria-pressed="draft.cuisines.includes(tag)"
            @click="toggleCuisine(tag)"
          >
            {{ tag }}
          </button>
        </div>
      </fieldset>

      <SettingsSaveBar
        label="Save profile"
        :loading="pending"
        @save="onSave"
      />
    </SettingsCard>

    <template #aside>
      <SettingsShopPreview
        :name="draft.name"
        :cuisine="draft.cuisines[0] ?? ''"
        :landmark="draft.landmark"
        :closes-today="closesToday"
        :cover-url="shop.coverUrl"
        :logo-url="shop.logoUrl"
        :prep-minutes="settings.prepMinutes"
        :pickup-on="settings.pickupOn"
      />
    </template>
  </SettingsShell>
</template>
