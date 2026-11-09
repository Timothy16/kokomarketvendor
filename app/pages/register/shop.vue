<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Add your first shop · Koko Market for Business' })

const { state, validateShop } = useRegistration()
const shop = computed(() => state.value.shop)
const brand = computed(() => state.value.business.brandName.trim())

const errors = ref<Record<string, string>>({})
const submitted = ref(false)

// Suggest "Brand + Area" as the shop name until the vendor types their own.
watch([brand, () => shop.value.area], ([brandName, area]) => {
  if (!shop.value.nameEdited) shop.value.name = [brandName, area].filter(Boolean).join(' ')
}, { immediate: true })

watch(shop, () => {
  if (submitted.value) errors.value = validateShop()
}, { deep: true })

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
          id="shop-area"
          v-model="shop.area"
          label="Area"
          placeholder="Choose the area"
          :options="NAIROBI_AREAS"
          :error="errors.area"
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

      <RegisterShopMap
        v-model:location="shop.location"
        v-model:moved="shop.locationMoved"
        :area="shop.area"
        :landmark="shop.landmark"
      />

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
        />
      </div>
    </div>
  </RegisterShell>
</template>
