<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Tell us about your business · Koko Market for Business' })

const { state, validateBusiness } = useRegistration()
const business = computed(() => state.value.business)

const errors = ref<Record<string, string>>({})
const submitted = ref(false)

watch(business, () => {
  if (submitted.value) errors.value = validateBusiness()
}, { deep: true })

async function onSubmit() {
  submitted.value = true
  errors.value = validateBusiness()
  const first = Object.keys(errors.value)[0]
  if (first) {
    document.getElementById(`business-${first}`)?.focus()
    return
  }
  await navigateTo('/register/documents')
}
</script>

<template>
  <RegisterShell
    step="business"
    title="Tell us about your business"
    subtitle="Customers see this on your store page."
    back-to="/register"
    @submit="onSubmit"
  >
    <div class="flex flex-col gap-4">
      <fieldset>
        <legend class="mb-[7px] text-label leading-[normal] text-ink">
          What do you sell?
        </legend>
        <div
          id="business-type"
          class="grid gap-3 sm:grid-cols-3"
          tabindex="-1"
        >
          <RegisterChoiceCard
            v-model="business.type"
            name="store-type"
            value="restaurant"
            title="Restaurant"
            description="Cooked meals"
          >
            <template #icon>
              <IconUtensils />
            </template>
          </RegisterChoiceCard>
          <RegisterChoiceCard
            v-model="business.type"
            name="store-type"
            value="groceries"
            title="Groceries & Minimart"
            description="Foodstuff, drinks"
          >
            <template #icon>
              <IconBasket />
            </template>
          </RegisterChoiceCard>
          <RegisterChoiceCard
            v-model="business.type"
            name="store-type"
            value="liquor"
            title="Liquor"
            description="Licence needed"
            disabled
            coming-soon
          >
            <template #icon>
              <IconBottle />
            </template>
          </RegisterChoiceCard>
        </div>
        <p
          v-if="errors.type"
          class="mt-1.5 text-caption text-danger"
        >
          {{ errors.type }}
        </p>
      </fieldset>

      <div class="grid gap-4 sm:grid-cols-2">
        <BaseInput
          id="business-name"
          v-model="business.name"
          label="Business name"
          autocomplete="organization"
          :error="errors.name"
        />
        <BaseSelect
          id="business-area"
          v-model="business.area"
          label="Area"
          placeholder="Choose your area"
          :options="NAIROBI_AREAS"
          :error="errors.area"
        />
      </div>

      <BaseInput
        id="business-address"
        v-model="business.address"
        label="Street address"
        autocomplete="street-address"
        placeholder="Road, building and a landmark"
        :error="errors.address"
      />

      <fieldset>
        <legend class="mb-[7px] text-label leading-[normal] text-ink">
          Logo and cover photo
        </legend>
        <div class="grid grid-cols-[minmax(0,172fr)_minmax(0,376fr)] gap-3">
          <RegisterImageUpload
            id="business-logo"
            v-model="business.logo"
            label="Logo"
          />
          <RegisterImageUpload
            id="business-cover"
            v-model="business.cover"
            label="Cover photo"
            hint="1200 × 600"
          />
        </div>
      </fieldset>
    </div>
  </RegisterShell>
</template>
