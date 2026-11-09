<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Tell us about your business · Koko Market for Business' })

const { state, validateBusiness } = useRegistration()
const business = computed(() => state.value.business)

const errors = ref<Record<string, string>>({})
const submitted = ref(false)

const pickedBoth = computed(() =>
  business.value.sells.includes('restaurant') && business.value.sells.includes('groceries'),
)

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
    subtitle="You'll add your shop locations in the next step."
    back-to="/register/verify"
    @submit="onSubmit"
  >
    <div class="flex flex-col gap-4">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <BaseInput
          id="business-brandName"
          v-model="business.brandName"
          label="Brand name"
          autocomplete="organization"
          :error="errors.brandName"
        />
        <BaseSelect
          id="business-country"
          v-model="business.country"
          label="Country registered in"
          :options="COUNTRIES"
          :error="errors.country"
        >
          <template #leading>
            <BaseFlag :country="business.country" />
          </template>
        </BaseSelect>
      </div>

      <BaseInput
        id="business-registeredName"
        v-model="business.registeredName"
        label="Registered business name"
        optional
        autocomplete="off"
      />

      <fieldset class="mt-1">
        <legend class="mb-2.5 text-label leading-[normal] text-ink">
          What do you sell? <span class="font-normal text-soft">Pick all that apply</span>
        </legend>
        <div
          id="business-sells"
          class="grid grid-cols-1 gap-3 sm:grid-cols-3"
          tabindex="-1"
          :aria-describedby="errors.sells ? 'business-sells-error' : undefined"
        >
          <RegisterChoiceCard
            v-model="business.sells"
            value="restaurant"
            title="Restaurant"
            description="Cooked meals"
          >
            <template #icon>
              <IconUtensils />
            </template>
          </RegisterChoiceCard>
          <RegisterChoiceCard
            v-model="business.sells"
            value="groceries"
            title="Groceries"
            description="Foodstuff, drinks"
          >
            <template #icon>
              <IconBasket />
            </template>
          </RegisterChoiceCard>
          <RegisterChoiceCard
            v-model="business.sells"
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
          v-if="errors.sells"
          id="business-sells-error"
          class="mt-1.5 text-caption text-danger"
        >
          {{ errors.sells }}
        </p>
      </fieldset>

      <BaseNote v-if="pickedBoth">
        You picked both. When you add an item to your menu, we'll ask if it's a meal or a grocery item.
      </BaseNote>
    </div>
  </RegisterShell>
</template>
