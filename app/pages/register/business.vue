<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Tell us about your business · Koko Market for Business' })

const { state, validateBusiness } = useRegistration()
const { options, optionsError } = useOnboarding()
const business = computed(() => state.value.business)

const categories = computed(() => visibleCategories(options.data.value))
// Kenya only for now.
const countries = computed(() => {
  const names = (options.data.value?.countries ?? [])
    .filter(c => c.code === ONBOARDING_COUNTRY)
    .map(c => c.name as Country)
  return names.length ? names : (['Kenya'] as Country[])
})

// Drop picks the API no longer offers (a category hidden since the vendor picked it).
watch(categories, (list) => {
  if (!list.length) return
  const live = new Set(list.filter(c => c.status === 'LIVE').map(c => c.id))
  const kept = business.value.categoryIds.filter(id => live.has(id))
  if (kept.length !== business.value.categoryIds.length) business.value.categoryIds = kept
})

/** A fitting icon from the category name. */
function iconFor(name: string) {
  if (/liquor|wine|beer|spirit|drink/i.test(name)) return 'bottle'
  if (/grocer|mart|shop|store|market|foodstuff/i.test(name)) return 'basket'
  return 'utensils'
}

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
          :options="countries"
          :error="errors.country"
        >
          <template #leading>
            <BaseFlag :country="business.country" />
          </template>
        </BaseSelect>
      </div>

      <fieldset class="mt-1">
        <legend class="mb-2.5 text-label leading-[normal] text-ink">
          What do you sell? <span class="font-normal text-soft">Pick all that apply</span>
        </legend>

        <RegisterLoadProblem
          v-if="optionsError"
          :message="optionsError"
          @retry="options.refresh()"
        />
        <RegisterSkeleton
          v-else-if="!options.data.value"
          :rows="3"
          row-class="h-[68px] sm:h-[112px]"
          class="sm:grid sm:grid-cols-3"
        />
        <template v-else>
          <div
            id="business-categories"
            class="grid grid-cols-1 gap-3 sm:grid-cols-3"
            tabindex="-1"
            :aria-describedby="errors.categories ? 'business-categories-error' : undefined"
          >
            <RegisterChoiceCard
              v-for="category in categories"
              :key="category.id"
              v-model="business.categoryIds"
              :value="category.id"
              :title="category.name"
              :disabled="category.status !== 'LIVE'"
              :coming-soon="category.status === 'COMING_SOON'"
            >
              <template #icon>
                <IconBottle v-if="iconFor(category.name) === 'bottle'" />
                <IconBasket v-else-if="iconFor(category.name) === 'basket'" />
                <IconUtensils v-else />
              </template>
            </RegisterChoiceCard>
          </div>
          <p
            v-if="!categories.length"
            class="text-caption text-soft"
          >
            No categories are open yet. Please check back soon.
          </p>
        </template>
        <p
          v-if="errors.categories"
          id="business-categories-error"
          class="mt-1.5 text-caption text-danger"
        >
          {{ errors.categories }}
        </p>
      </fieldset>
    </div>
  </RegisterShell>
</template>
