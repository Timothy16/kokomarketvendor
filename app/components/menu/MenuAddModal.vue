<script setup lang="ts">
import type { MenuItemKind } from '~/composables/useMenu'

/** "What are you adding?": the kinds the shop may sell (allowedItemKinds). Continue opens the empty item page. */
const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ categoryId?: string }>()

const shop = useSettingsShop()
const { context, loading, failed, refresh } = useShopContext(shop)

const ALL = [
  { value: 'meal', api: 'MEAL', title: 'A meal', text: 'Cooked food, soups, swallow, sides, drinks. Has a prep time and can ask for choices.' },
  { value: 'grocery', api: 'GROCERY', title: 'A grocery item', text: 'Foodstuff with a brand and pack sizes, e.g. garri 1 kg and 2 kg.' },
] as const
const options = computed(() => ALL.filter(o => context.value?.allowedItemKinds.includes(o.api)))
const description = computed(() => {
  const kinds = options.value.map(o => o.value)
  if (kinds.length === 2) return 'Your shop sells meals and groceries.'
  if (kinds[0] === 'grocery') return 'Your shop sells groceries.'
  return kinds.length ? 'Your shop sells meals.' : ''
})

const kind = ref<MenuItemKind>('meal')
watch([open, options], () => {
  if (open.value && !options.value.some(o => o.value === kind.value)) kind.value = options.value[0]?.value ?? 'meal'
})
watch(open, (value) => {
  if (value && failed.value) refresh()
})

async function onContinue() {
  if (!options.value.length) return
  open.value = false
  await navigateTo({ path: '/menu/new', query: { type: kind.value, ...(props.categoryId ? { category: props.categoryId } : {}) } })
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    title="What are you adding?"
    :description="description"
  >
    <div
      v-if="failed"
      class="mb-4 flex flex-col items-start gap-3 rounded-card border border-line p-4 sm:flex-row sm:items-center sm:justify-between"
      role="alert"
    >
      <p class="text-[15px] text-ink">
        We couldn't load what your shop sells.
      </p>
      <BaseButton
        variant="secondary"
        size="md"
        class="w-full shrink-0 sm:w-auto"
        @click="refresh()"
      >
        Try again
      </BaseButton>
    </div>
    <div
      v-else-if="loading"
      class="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4"
      aria-busy="true"
    >
      <span
        v-for="n in 2"
        :key="n"
        class="h-[88px] animate-pulse rounded-card bg-chip sm:h-[196px]"
      />
    </div>
    <fieldset v-else>
      <legend class="sr-only">
        Item type
      </legend>
      <div
        class="mb-4 grid grid-cols-1 gap-3 sm:gap-4"
        :class="{ 'sm:grid-cols-2': options.length > 1 }"
      >
        <label
          v-for="option in options"
          :key="option.value"
          class="relative flex cursor-pointer items-start gap-3.5 rounded-card border p-4 transition-colors has-[:focus-visible]:shadow-focus sm:flex-col sm:gap-0 sm:p-5"
          :class="kind === option.value ? 'border-[1.5px] border-g-500 bg-g-25' : 'border-line bg-surface hover:border-field'"
        >
          <input
            v-model="kind"
            type="radio"
            name="add-item-kind"
            :value="option.value"
            class="sr-only"
          >
          <span
            class="grid size-11 shrink-0 place-items-center rounded-sm text-g-700 sm:size-12"
            :class="kind === option.value ? 'bg-g-50' : 'bg-g-25'"
            aria-hidden="true"
          >
            <IconUtensils
              v-if="option.value === 'meal'"
              :size="22"
            />
            <IconBasket
              v-else
              :size="22"
            />
          </span>
          <span class="min-w-0 flex-1 pr-7 sm:mt-5 sm:pr-0">
            <span class="block text-[17px] font-bold leading-[1.3] text-ink sm:text-lg">{{ option.title }}</span>
            <span class="mt-1 block text-sm leading-[1.5] text-soft sm:text-[15px]">{{ option.text }}</span>
          </span>
          <span
            class="absolute right-4 top-4 grid size-[22px] place-items-center rounded-full border-[1.5px] bg-surface transition-colors sm:right-5 sm:top-5"
            :class="kind === option.value ? 'border-g-500' : 'border-field'"
            aria-hidden="true"
          >
            <span
              class="size-2.5 rounded-full bg-g-500 transition-transform"
              :class="kind === option.value ? 'scale-100' : 'scale-0'"
            />
          </span>
        </label>
      </div>
    </fieldset>

    <template #footer>
      <BaseButton
        variant="secondary"
        class="w-[108px] shrink-0 sm:w-[200px]"
        @click="open = false"
      >
        Cancel
      </BaseButton>
      <BaseButton
        class="flex-1"
        :disabled="!options.length"
        @click="onContinue"
      >
        Continue
        <IconArrowRight />
      </BaseButton>
    </template>
  </BaseModal>
</template>
