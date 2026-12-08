<script setup lang="ts">
import type { ShopImageType } from '#shared/types/vendor-api'

definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Add your first shop · Koko Market for Business' })

const { state, validateShop } = useRegistration()
const { options, optionsError, loadFiles, fileFor, upload } = useOnboarding()
const shop = computed(() => state.value.shop)
const brand = computed(() => state.value.business.brandName.trim())

/** Areas Koko delivers in, from the API. */
const areas = computed(() => (options.data.value?.areas ?? []).map(a => a.name))
const imageTypes = computed(() => options.data.value?.uploads.shopImageContentTypes ?? ['image/jpeg', 'image/png'])
const maxBytes = computed(() => options.data.value?.uploads.maxFileBytes ?? MAX_DOCUMENT_BYTES)

const errors = ref<Record<string, string>>({})
const submitted = ref(false)

// Suggest "Brand + Area" as the shop name until the vendor types their own.
watch([brand, () => shop.value.areaName], ([brandName, area]) => {
  if (!shop.value.nameEdited) shop.value.name = [brandName, area].filter(Boolean).join(' ')
}, { immediate: true })

watch(shop, () => {
  if (submitted.value) errors.value = validateShop()
}, { deep: true })

// After a refresh, show the logo and cover that are already uploaded.
onMounted(async () => {
  await loadFiles()
  const logo = fileFor('shop_logo')
  const cover = fileFor('shop_cover')
  if (logo && !shop.value.logo) shop.value.logo = { fileName: logo.fileName, previewUrl: '' }
  if (cover && !shop.value.cover) shop.value.cover = { fileName: cover.fileName, previewUrl: '' }
})

async function uploadPhoto(kind: 'logo' | 'cover', file: File) {
  const type: ShopImageType = kind === 'logo' ? 'shop_logo' : 'shop_cover'
  const result = await upload(type, file)
  if (!result.ok) return result.message
}

async function onSubmit() {
  submitted.value = true
  errors.value = validateShop()
  const first = Object.keys(errors.value)[0]
  if (first) {
    document.getElementById(`shop-${first}`)?.focus()
    return
  }
  await navigateTo('/register/payout')
}
</script>

<template>
  <RegisterShell
    step="shop"
    title="Add your first shop"
    subtitle="One shop is one location. Got more branches? Add them after you sign up."
    back-to="/register/documents"
    @submit="onSubmit"
  >
    <div class="flex flex-col gap-4">
      <RegisterLoadProblem
        v-if="optionsError"
        :message="optionsError"
        @retry="options.refresh()"
      />

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <BaseInput
          id="shop-name"
          v-model="shop.name"
          label="Shop name"
          autocomplete="off"
          :placeholder="brand ? `${brand} Kilimani` : 'Kitchenette Kilimani'"
          hint="Customers see this name. Brand plus area works best."
          :error="errors.name"
          @input="shop.nameEdited = true"
        />
        <BaseSelect
          id="shop-areaName"
          v-model="shop.areaName"
          label="Area"
          :placeholder="options.data.value ? 'Choose the area' : 'Loading areas…'"
          :options="areas"
          :error="errors.areaName"
        />
      </div>

      <BaseInput
        id="shop-landmark"
        v-model="shop.landmark"
        label="Landmark customers and riders know"
        autocomplete="off"
        placeholder="e.g. Opposite Yaya Centre, Argwings Kodhek Rd"
        :error="errors.landmark"
      />

      <!-- The map pin is hidden until the API can save a location. -->

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <BasePhoneInput
          id="shop-phone"
          v-model="shop.phone"
          label="Shop phone"
          placeholder="722 104 330"
          :error="errors.phone"
        />
        <RegisterShopPhotos
          id="shop-photos"
          v-model:logo="shop.logo"
          v-model:cover="shop.cover"
          :types="imageTypes"
          :max-bytes="maxBytes"
          :upload="uploadPhoto"
        />
      </div>
    </div>
  </RegisterShell>
</template>
