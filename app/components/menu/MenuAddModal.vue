<script setup lang="ts">
import type { MenuItemKind } from '~/composables/useMenu'

/** "What are you adding?": a meal or a grocery item (shops that sell both). Continue opens the empty item page. */
const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ categoryId?: string }>()

const kind = ref<MenuItemKind>('meal')
watch(open, (value) => {
  if (value) kind.value = 'meal'
})

const OPTIONS = [
  { value: 'meal', title: 'A meal', text: 'Cooked food, soups, swallow, sides, drinks. Has a prep time and can ask for choices.' },
  { value: 'grocery', title: 'A grocery item', text: 'Foodstuff with a brand and pack sizes, e.g. garri 1 kg and 2 kg.' },
] as const

async function onContinue() {
  open.value = false
  await navigateTo({ path: '/menu/new', query: { type: kind.value, ...(props.categoryId ? { category: props.categoryId } : {}) } })
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    title="What are you adding?"
    description="Your shop sells meals and groceries."
  >
    <fieldset>
      <legend class="sr-only">
        Item type
      </legend>
      <div class="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
        <label
          v-for="option in OPTIONS"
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
        @click="onContinue"
      >
        Continue
        <IconArrowRight />
      </BaseButton>
    </template>
  </BaseModal>
</template>
