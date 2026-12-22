<script setup lang="ts">
import type { ChoiceGroup, ChoiceOption, ChoiceRule, MenuItem } from '~/composables/useMenu'

/**
 * "Choice group": the question customers answer when they add a meal.
 * Choices come from a menu category (each item's own price, sold-out items hide themselves) or are typed in.
 */
const props = defineProps<{
  /** The group to edit, or null for a new one. */
  group: ChoiceGroup | null
  /** The meal being edited (its name and category). */
  item: MenuItem
}>()
const emit = defineEmits<{ save: [group: ChoiceGroup], remove: [id: string] }>()
const open = defineModel<boolean>('open', { default: false })

const shop = useSettingsShop()
const { sections: categories } = useMenuSections(shop)
const { choicesIn } = useMenuItems(shop)

/** The picked category's items, from GET /menu?sectionId. */
const categoryItems = ref<ChoiceOption[]>([])
const itemsStatus = ref<'idle' | 'loading' | 'error'>('idle')
async function loadItems(sectionId: string, tickAll: boolean) {
  categoryItems.value = []
  if (!sectionId) return
  itemsStatus.value = 'loading'
  try {
    const items = await choicesIn(sectionId)
    if (draft.value.categoryId !== sectionId) return
    categoryItems.value = items
    // Offer everything in a newly picked category to start with.
    if (tickAll) draft.value.itemIds = items.map(i => i.id)
    itemsStatus.value = 'idle'
  }
  catch {
    if (draft.value.categoryId === sectionId) itemsStatus.value = 'error'
  }
}

/**
 * The category's items, plus saved choices whose item was deleted or moved out of it.
 * Those stay offered (shown as off) until the vendor unticks them.
 */
const listItems = computed<ChoiceOption[]>(() => {
  if (itemsStatus.value !== 'idle' || draft.value.categoryId !== props.group?.categoryId) return categoryItems.value
  const gone = (props.group.options ?? [])
    .filter(o => props.group!.itemIds.includes(o.id) && !categoryItems.value.some(i => i.id === o.id))
    .map(o => ({ ...o, available: false }))
  return [...categoryItems.value, ...gone]
})

const blank = (): ChoiceGroup => ({ id: '', question: '', source: 'category', categoryId: '', itemIds: [], typed: [], rule: 'exactly-1' })
const draft = ref<ChoiceGroup>(blank())
const errors = ref({ question: '', choices: '' })

watch(open, (value) => {
  if (!value) return
  draft.value = props.group ? JSON.parse(JSON.stringify(props.group)) : blank()
  if (!draft.value.typed.length) draft.value.typed = [{ id: newId('choice'), name: '', price: 0 }]
  errors.value = { question: '', choices: '' }
  itemsStatus.value = 'idle'
  loadItems(draft.value.source === 'category' ? draft.value.categoryId : '', false)
})

// A meal can't offer its own category as choices.
const categoryOptions = computed(() => categories.value.filter(c => c.id !== props.item.categoryId))
const categoryName = computed({
  get: () => categories.value.find(c => c.id === draft.value.categoryId)?.name ?? '',
  set: (name: string) => {
    const c = categories.value.find(x => x.name === name)
    if (!c || c.id === draft.value.categoryId) return
    draft.value.categoryId = c.id
    draft.value.itemIds = []
    loadItems(c.id, true)
  },
})

const ruleLabel = computed({
  get: () => CHOICE_RULES.find(r => r.value === draft.value.rule)?.label ?? '',
  set: (label: string) => (draft.value.rule = (CHOICE_RULES.find(r => r.label === label)?.value ?? 'exactly-1') as ChoiceRule),
})
const ruleLabels = CHOICE_RULES.map(r => r.label)

const offerTitle = computed(() => `Which ${categoryName.value ? categoryName.value.toLowerCase() : 'items'} to offer`)

function toggleItem(id: string) {
  const ids = draft.value.itemIds
  draft.value.itemIds = ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]
}

function addTyped() {
  draft.value.typed.push({ id: newId('choice'), name: '', price: 0 })
}
function removeTyped(id: string) {
  draft.value.typed = draft.value.typed.filter(t => t.id !== id)
}
const setTypedPrice = (index: number, value: string) => {
  const t = draft.value.typed[index]
  if (t) t.price = Math.max(0, Math.round((Number(value.replace(/[^\d.]/g, '')) || 0) * 100) / 100)
}

function onSave() {
  const d = draft.value
  errors.value.question = d.question.trim() ? '' : 'Write the question customers see, e.g. "Pick your soup".'
  if (d.source === 'category') {
    errors.value.choices = !d.categoryId
      ? 'Pick a category.'
      : itemsStatus.value !== 'idle' ? 'Wait for the items to load.' : d.itemIds.length ? '' : 'Tick at least one item to offer.'
  }
  else {
    errors.value.choices = d.typed.some(t => t.name.trim()) ? '' : 'Type at least one choice.'
  }
  if (errors.value.question || errors.value.choices) return

  emit('save', {
    ...JSON.parse(JSON.stringify(d)),
    id: d.id || newId('group'),
    question: d.question.trim(),
    // Keep only what the chosen source uses.
    itemIds: d.source === 'category' ? d.itemIds.filter(id => listItems.value.some(i => i.id === id)) : [],
    categoryId: d.source === 'category' ? d.categoryId : '',
    // Names and prices for the form and the preview.
    options: d.source === 'category' ? listItems.value.map(i => ({ ...i })) : undefined,
    typed: d.source === 'typed' ? d.typed.filter(t => t.name.trim()).map(t => ({ ...t, name: t.name.trim() })) : [],
  })
  open.value = false
}

function onRemove() {
  if (props.group) emit('remove', props.group.id)
  open.value = false
}

const fieldClass = 'block h-12 w-full min-w-0 rounded-input border border-field bg-surface px-3 text-base text-ink outline-none transition-[border-color,box-shadow] placeholder:text-placeholder focus:border-g-500 focus:shadow-focus sm:text-[15px]'
</script>

<template>
  <BaseModal
    v-model:open="open"
    title="Choice group"
    :description="`Customers pick from this when they add ${item.name || 'this meal'}.`"
  >
    <BaseInput
      id="group-question"
      v-model="draft.question"
      label="Question customers see"
      placeholder="Pick your soup"
      :error="errors.question"
    />

    <fieldset class="mt-5">
      <legend class="mb-[7px] text-label leading-[normal] text-ink">
        Where do the choices come from?
      </legend>
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <RegisterRadioCard
          v-model="draft.source"
          name="group-source"
          value="category"
          class="py-3.5 sm:items-start"
        >
          <span class="min-w-0">
            <span class="block text-[15px] font-bold text-ink">A menu category</span>
            <span class="mt-0.5 block text-[13px] leading-[1.4] text-soft">Uses each item's own price. Sold-out items hide by themselves.</span>
          </span>
        </RegisterRadioCard>
        <RegisterRadioCard
          v-model="draft.source"
          name="group-source"
          value="typed"
          class="py-3.5 sm:items-start"
        >
          <span class="min-w-0">
            <span class="block text-[15px] font-bold text-ink">Type them in</span>
            <span class="mt-0.5 block text-[13px] leading-[1.4] text-soft">For simple choices like size or spice level</span>
          </span>
        </RegisterRadioCard>
      </div>
    </fieldset>

    <div
      class="mt-5 grid grid-cols-1 gap-4"
      :class="{ 'sm:grid-cols-2': draft.source === 'category' }"
    >
      <BaseSelect
        v-if="draft.source === 'category'"
        id="group-category"
        v-model="categoryName"
        label="Category"
        placeholder="Pick a category"
        :options="categoryOptions.map(c => c.name)"
      />
      <BaseSelect
        id="group-rule"
        v-model="ruleLabel"
        label="Customers must"
        :options="ruleLabels"
      />
    </div>

    <!-- From a category: tick the items to offer -->
    <div
      v-if="draft.source === 'category' && draft.categoryId"
      class="mt-5"
    >
      <p
        id="group-offer-label"
        class="mb-[7px] text-label leading-[normal] text-ink"
      >
        {{ offerTitle }}
      </p>
      <ul
        class="rounded-card border border-line px-3 sm:px-4"
        aria-labelledby="group-offer-label"
      >
        <li
          v-for="i in listItems"
          :key="i.id"
          class="border-b border-line last:border-0"
        >
          <label class="flex cursor-pointer items-center gap-3 py-2.5">
            <span class="relative grid size-5 shrink-0 place-items-center">
              <input
                type="checkbox"
                :checked="draft.itemIds.includes(i.id)"
                class="peer absolute inset-0 size-5 cursor-pointer appearance-none rounded-badge border border-field bg-surface transition-colors checked:border-primary checked:bg-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/25"
                @change="toggleItem(i.id)"
              >
              <IconCheck
                :size="13"
                class="pointer-events-none relative text-white opacity-0 peer-checked:opacity-100"
              />
            </span>
            <MenuThumb
              :src="i.photo"
              :kind="i.kind"
              class="size-10 rounded-full"
              :class="{ 'opacity-50': !i.available }"
            />
            <span
              class="min-w-0 flex-1 text-[15px] font-semibold"
              :class="i.available ? 'text-ink' : 'text-faint'"
            >
              {{ i.name }}
              <span
                v-if="!i.available"
                class="text-xs font-normal"
              >· off or sold out</span>
            </span>
            <span class="shrink-0 text-sm text-soft">{{ formatPrice(i.price) }}</span>
          </label>
        </li>
        <li
          v-if="itemsStatus === 'loading'"
          class="flex flex-col gap-2 py-3"
          aria-busy="true"
        >
          <span
            v-for="n in 3"
            :key="n"
            class="block h-5 animate-pulse rounded-full bg-chip"
          />
        </li>
        <li
          v-else-if="itemsStatus === 'error'"
          class="flex flex-wrap items-center gap-x-3 gap-y-1 py-3 text-sm text-soft"
          role="alert"
        >
          We couldn't load the items in {{ categoryName }}.
          <button
            type="button"
            class="rounded-sm font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            @click="loadItems(draft.categoryId, false)"
          >
            Try again
          </button>
        </li>
        <li
          v-else-if="!listItems.length"
          class="py-3 text-sm text-soft"
        >
          No items in {{ categoryName }} yet.
        </li>
      </ul>
    </div>

    <!-- Typed in: a name and an optional extra price for each -->
    <div
      v-else-if="draft.source === 'typed'"
      class="mt-5"
    >
      <p class="mb-[7px] flex justify-between gap-3 text-label leading-[normal] text-ink">
        Choices
        <span class="font-normal text-faint">Extra price (optional)</span>
      </p>
      <ul class="flex flex-col gap-2.5">
        <li
          v-for="(t, index) in draft.typed"
          :key="t.id"
          class="flex items-center gap-2"
        >
          <label
            :for="`typed-${t.id}`"
            class="sr-only"
          >Choice {{ index + 1 }}</label>
          <input
            :id="`typed-${t.id}`"
            v-model="t.name"
            type="text"
            placeholder="e.g. Hot"
            :class="[fieldClass, 'flex-1']"
          >
          <div class="relative w-[112px] shrink-0 sm:w-[132px]">
            <label
              :for="`typed-price-${t.id}`"
              class="sr-only"
            >Extra price for choice {{ index + 1 }}</label>
            <span class="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-faint">+KSh</span>
            <input
              :id="`typed-price-${t.id}`"
              :value="t.price || ''"
              inputmode="numeric"
              placeholder="0"
              :class="[fieldClass, 'pl-[52px]']"
              @input="setTypedPrice(index, ($event.target as HTMLInputElement).value)"
            >
          </div>
          <button
            type="button"
            class="grid size-12 shrink-0 place-items-center rounded-input bg-app text-soft transition-colors hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 disabled:cursor-not-allowed disabled:opacity-40"
            :aria-label="`Remove choice ${index + 1}`"
            :disabled="draft.typed.length === 1"
            @click="removeTyped(t.id)"
          >
            <IconTrash />
          </button>
        </li>
      </ul>
      <button
        type="button"
        class="mt-3 inline-flex items-center gap-2 rounded-sm text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
        @click="addTyped"
      >
        <IconPlus />
        Add choice
      </button>
    </div>

    <p
      v-if="errors.choices"
      class="mt-2 text-caption text-danger"
      role="alert"
    >
      {{ errors.choices }}
    </p>

    <button
      v-if="group"
      type="button"
      class="mb-2 mt-5 inline-flex items-center gap-2 rounded-sm text-[15px] font-bold text-danger hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger-solid"
      @click="onRemove"
    >
      <IconTrash />
      Remove this group
    </button>
    <div
      v-else
      class="h-4"
    />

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
        @click="onSave"
      >
        Save group
      </BaseButton>
    </template>
  </BaseModal>
</template>
