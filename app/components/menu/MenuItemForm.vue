<script setup lang="ts">
import type { ChoiceGroup, MenuItem, PackSize } from '~/composables/useMenu'

/**
 * A meal or grocery item: details, choices (meals) or pack sizes (groceries), a live customer preview
 * and the save bar. Edits a draft; nothing changes until Save.
 */
const props = defineProps<{ item: MenuItem, isNew?: boolean }>()

const shop = useSettingsShop()
const { groupChoices } = useMenu(shop)
// Categories come from the API; Add item and Save changes go through the API.
const { sections: categories, loading: categoriesLoading } = useMenuSections(shop)
const { uploadPhoto, create, update, setAvailable, setVariantStock, remove } = useMenuItems(shop)
const { rates, pickup, delivery } = useCommission(shop)
const { show } = useVendorToast()
const category = (id: string) => categories.value.find(c => c.id === id)

const draft = ref<MenuItem>(cloneItem(props.item))
watch(() => props.item, item => (draft.value = cloneItem(item)))
const isMeal = computed(() => draft.value.kind === 'meal')

// ---------- Fields ----------
const priceText = ref(props.item.price ? String(props.item.price) : '')
watch(priceText, value => (draft.value.price = Math.max(0, Math.round((Number(value.replace(/[^\d.]/g, '')) || 0) * 100) / 100)))

const categoryName = computed({
  get: () => category(draft.value.categoryId)?.name ?? '',
  set: (name: string) => (draft.value.categoryId = categories.value.find(c => c.name === name)?.id ?? draft.value.categoryId),
})
const categoryNames = computed(() => categories.value.map(c => c.name))

/** True while a photo uploads. */
const photosBusy = ref(false)

const PREP_LABELS = MEAL_PREP_TIMES.map(m => `${m} min`)
const prepLabel = computed({
  get: () => (draft.value.prepMinutes ? `${draft.value.prepMinutes} min` : ''),
  set: (label: string) => (draft.value.prepMinutes = Number.parseInt(label) || null),
})

// ---------- Pack sizes (groceries) ----------
function addPack() {
  draft.value.packs.push({ id: newId('pack'), size: '', price: 0, inStock: true })
}
function removePack(id: string) {
  draft.value.packs = draft.value.packs.filter(p => p.id !== id)
}
function setPackPrice(index: number, value: string) {
  const p = draft.value.packs[index]
  if (p) p.price = Math.max(0, Number(value.replace(/[^\d.]/g, '')) || 0)
}

// ---------- Choice groups (meals) ----------
const groupOpen = ref(false)
const editing = ref<ChoiceGroup | null>(null)
function openGroup(group: ChoiceGroup | null) {
  editing.value = group
  groupOpen.value = true
}
function onGroupSave(group: ChoiceGroup) {
  const list = draft.value.groups
  const index = list.findIndex(g => g.id === group.id)
  if (index === -1) list.push(group)
  else list[index] = group
}
function onGroupRemove(id: string) {
  draft.value.groups = draft.value.groups.filter(g => g.id !== id)
}

// ---------- Save / delete ----------
const errors = ref({ name: '', category: '', price: '', packs: '' })
const saving = ref(false)
/** The API said no. */
const saveError = ref('')
const saveErrorRef = ref<HTMLElement | null>(null)

function validate() {
  const d = draft.value
  errors.value = {
    name: d.name.trim() ? '' : isMeal.value ? 'Give the meal a name.' : 'Give the product a name.',
    category: d.categoryId && category(d.categoryId) ? '' : 'Pick a category.',
    price: !isMeal.value || d.price > 0 ? '' : 'Enter your price.',
    packs: isMeal.value
      ? ''
      : !d.packs.length
          ? 'Add at least one pack size.'
          : d.packs.some(p => !p.size.trim() || p.price <= 0) ? 'Each pack size needs a size and a price.' : '',
  }
  return !Object.values(errors.value).some(Boolean)
}

/** A new item asks "Add … to your menu?" before it's sent. */
const confirmOpen = ref(false)

function onSave() {
  if (saving.value) return
  saveError.value = ''
  if (!validate()) {
    show('Check the highlighted fields')
    return
  }
  if (photosBusy.value) {
    show('Wait for the photo to finish uploading')
    return
  }
  draft.value.name = draft.value.name.trim()
  // A new item asks first; changes save straight away.
  if (props.isNew) confirmOpen.value = true
  else saveItem()
}

async function showSaveError(message: string) {
  saveError.value = message
  await nextTick()
  saveErrorRef.value?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

async function addItem() {
  if (saving.value) return
  saving.value = true
  const result = await create(draft.value)
  saving.value = false
  confirmOpen.value = false
  if (!result.ok) return showSaveError(result.message)
  show(`${draft.value.name} added to your menu`)
  await navigateTo('/menu')
}

async function saveItem() {
  saving.value = true
  const result = await update(draft.value, props.item)
  saving.value = false
  if (!result.ok) return showSaveError(result.message)
  show(`${draft.value.name} saved`)
  await navigateTo('/menu')
}

/** "Available to order": on a saved item it changes straight away (PATCH …/availability). */
async function onAvailable(on: boolean) {
  draft.value.on = on
  if (props.isNew) return
  const result = await setAvailable(props.item.id, on)
  if (!result.ok) {
    draft.value.on = !on
    show(result.message)
    return
  }
  draft.value.on = result.item.available
  show(on ? `${draft.value.name} is back on` : `${draft.value.name} is switched off`)
}

/** Pack sizes the API already has; their In stock switch changes straight away. */
const savedPackIds = new Set(props.isNew ? [] : props.item.packs.map(p => p.id))

async function onPackStock(pack: PackSize, inStock: boolean) {
  pack.inStock = inStock
  if (!savedPackIds.has(pack.id)) return
  const label = pack.size || 'This size'
  const result = await setVariantStock(props.item.id, pack.id, inStock)
  if (!result.ok) {
    pack.inStock = !inStock
    show(result.message)
    return
  }
  // Take the API's stock for every saved size.
  for (const v of result.item.variants) {
    const p = draft.value.packs.find(x => x.id === v.id)
    if (p) p.inStock = v.inStock
  }
  show(inStock ? `${label} is back in stock` : `${label} is sold out`)
}

const deleteOpen = ref(false)
const deleting = ref(false)
async function onDelete() {
  if (deleting.value) return
  deleting.value = true
  const result = await remove(props.item.id)
  deleting.value = false
  deleteOpen.value = false
  if (!result.ok) {
    show(result.message)
    return
  }
  show(`${props.item.name} deleted`)
  await navigateTo('/menu')
}

const card = 'rounded-card border border-line bg-surface p-5 sm:p-7'
const cardTitle = 'text-lg font-bold leading-[1.3] text-ink'
const linkClass = 'inline-flex items-center gap-2 rounded-sm text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500'
const fieldClass = 'block h-12 w-full min-w-0 rounded-input border bg-surface px-3 text-base text-ink outline-none transition-[border-color,box-shadow] placeholder:text-placeholder focus:border-g-500 focus:shadow-focus sm:text-[15px]'
const calcTile = 'flex h-[54px] items-center rounded-input bg-g-50 px-4 text-[17px] font-bold text-g-700'
</script>

<template>
  <div class="flex flex-col">
    <div class="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_380px] xl:gap-8 2xl:grid-cols-[minmax(0,1fr)_420px]">
      <div class="flex min-w-0 flex-col gap-5">
        <!-- Details -->
        <section
          :class="card"
          aria-labelledby="details-title"
        >
          <h2
            id="details-title"
            :class="cardTitle"
          >
            Details
          </h2>
          <MenuPhotos
            v-model="draft.photos"
            v-model:ids="draft.photoIds"
            v-model:busy="photosBusy"
            :kind="draft.kind"
            :name="draft.name"
            :upload="uploadPhoto"
            class="mt-4"
          />

          <!-- Meal -->
          <template v-if="isMeal">
            <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
              <BaseInput
                id="item-name"
                v-model="draft.name"
                label="Name"
                placeholder="e.g. Pounded yam"
                :error="errors.name"
              />
              <div>
                <BaseSelect
                  id="item-category"
                  v-model="categoryName"
                  label="Category"
                  placeholder="Pick a category"
                  :options="categoryNames"
                  :error="errors.category"
                />
                <p
                  v-if="!categoriesLoading && !categories.length"
                  class="mt-1.5 text-caption text-soft"
                >
                  No categories yet. <NuxtLink
                    to="/menu/categories"
                    class="font-semibold text-g-700 hover:underline"
                  >Add one</NuxtLink>
                </p>
              </div>
              <div class="sm:col-span-2">
                <BaseInput
                  id="item-description"
                  v-model="draft.description"
                  label="Short description"
                  optional
                  placeholder="e.g. Smooth and stretchy. Pick a soup to go with it."
                />
              </div>
            </div>
            <div class="mt-4 grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-5 lg:grid-cols-4">
              <BaseInput
                id="item-price"
                v-model="priceText"
                label="Your price"
                inputmode="numeric"
                placeholder="0"
                :error="errors.price"
              >
                <template #leading>
                  <span class="text-[15px] text-faint">KSh</span>
                </template>
              </BaseInput>
              <div class="lg:order-last">
                <BaseSelect
                  id="item-prep"
                  v-model="prepLabel"
                  label="Prep time"
                  :options="PREP_LABELS"
                />
              </div>
              <div>
                <p class="mb-[7px] text-label leading-[normal] text-ink">
                  Pickup (+{{ rates.pickupPercent }}%)
                </p>
                <p
                  :class="calcTile"
                  aria-live="polite"
                >
                  {{ formatPrice(pickup(draft.price)) }}
                </p>
              </div>
              <div>
                <p class="mb-[7px] text-label leading-[normal] text-ink">
                  Delivery (+{{ rates.deliveryPercent }}%)
                </p>
                <p
                  :class="calcTile"
                  aria-live="polite"
                >
                  {{ formatPrice(delivery(draft.price)) }}
                </p>
              </div>
            </div>
          </template>

          <!-- Grocery -->
          <div
            v-else
            class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5"
          >
            <BaseInput
              id="item-brand"
              v-model="draft.brand"
              label="Brand"
              placeholder="e.g. Ijebu Gold"
            />
            <BaseInput
              id="item-name"
              v-model="draft.name"
              label="Product name"
              placeholder="e.g. Ijebu garri (white)"
              :error="errors.name"
            />
            <div>
              <BaseSelect
                id="item-category"
                v-model="categoryName"
                label="Category"
                placeholder="Pick a category"
                :options="categoryNames"
                :error="errors.category"
              />
              <p
                v-if="!categoriesLoading && !categories.length"
                class="mt-1.5 text-caption text-soft"
              >
                No categories yet. <NuxtLink
                  to="/menu/categories"
                  class="font-semibold text-g-700 hover:underline"
                >Add one</NuxtLink>
              </p>
            </div>
            <BaseInput
              id="item-description"
              v-model="draft.description"
              label="Short description"
              placeholder="e.g. Fine, sour cassava flakes. Sealed bag."
            />
          </div>
        </section>

        <!-- Meal: choices customers make -->
        <section
          v-if="isMeal"
          :class="card"
          aria-labelledby="choices-title"
        >
          <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <h2
              id="choices-title"
              :class="cardTitle"
            >
              Choices customers make
            </h2>
            <button
              type="button"
              :class="linkClass"
              aria-haspopup="dialog"
              @click="openGroup(null)"
            >
              <IconPlus />
              Add a choice group
            </button>
          </div>

          <p
            v-if="!draft.groups.length"
            class="mt-3 text-[15px] leading-[1.5] text-soft"
          >
            No choices yet. Add a group to ask for a soup, a protein, a size or a spice level.
          </p>
          <ul
            v-else
            class="mt-4 flex flex-col gap-3"
          >
            <li
              v-for="g in draft.groups"
              :key="g.id"
              class="overflow-hidden rounded-card border border-line"
            >
              <div class="flex flex-wrap items-center gap-x-3 gap-y-2 bg-table-head px-3.5 py-3 sm:px-4">
                <IconGrip
                  class="hidden shrink-0 text-faint sm:block"
                  :size="16"
                />
                <h3 class="text-[16px] font-bold text-ink">
                  {{ g.question }}
                </h3>
                <BaseTag
                  v-if="g.source === 'category' && !categoriesLoading"
                  tone="brand"
                >
                  <IconLink :size="13" />
                  {{ category(g.categoryId)?.name ?? 'Category removed' }}
                </BaseTag>
                <span class="ml-auto flex items-center gap-3">
                  <BaseTag :tone="ruleInfo(g.rule).required ? 'warning' : 'neutral'">
                    {{ ruleInfo(g.rule).tag }}
                  </BaseTag>
                  <button
                    type="button"
                    class="rounded-sm px-1 py-1 text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
                    aria-haspopup="dialog"
                    @click="openGroup(g)"
                  >
                    Edit<span class="sr-only"> {{ g.question }}</span>
                  </button>
                </span>
              </div>
              <ul class="flex flex-wrap gap-2 px-3.5 py-3.5 sm:px-4">
                <li
                  v-for="c in groupChoices(g)"
                  :key="c.id"
                  class="flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm"
                  :class="{ 'opacity-50': !c.available }"
                >
                  <span class="font-semibold text-ink">{{ c.name }}</span>
                  <span
                    v-if="c.price || g.source === 'category'"
                    class="text-soft"
                  >{{ g.source === 'typed' ? '+' : '' }}{{ formatPrice(c.price) }}</span>
                  <span
                    v-if="!c.available"
                    class="text-xs text-soft"
                  >· off</span>
                </li>
                <li
                  v-if="!groupChoices(g).length"
                  class="text-sm text-soft"
                >
                  No choices picked.
                </li>
              </ul>
            </li>
          </ul>
        </section>

        <!-- Grocery: pack sizes -->
        <section
          v-else
          :class="card"
          aria-labelledby="packs-title"
        >
          <div class="flex items-center justify-between gap-4">
            <h2
              id="packs-title"
              :class="cardTitle"
            >
              Pack sizes
            </h2>
            <button
              type="button"
              :class="linkClass"
              @click="addPack"
            >
              <IconPlus />
              Add size
            </button>
          </div>

          <div class="mt-4 flex flex-col gap-3 md:gap-0 md:overflow-hidden md:rounded-card md:border md:border-line">
            <div
              class="hidden grid-cols-[76px_112px_minmax(0,1fr)_minmax(0,1fr)_116px_40px] items-center gap-3 bg-table-head px-5 py-3 text-xs font-bold uppercase tracking-[0.03em] text-faint md:grid"
              aria-hidden="true"
            >
              <span>Size</span><span>Your price</span><span>Pickup +{{ rates.pickupPercent }}%</span><span>Delivery +{{ rates.deliveryPercent }}%</span><span>In stock</span><span />
            </div>
            <div
              v-for="(p, index) in draft.packs"
              :key="p.id"
              class="grid grid-cols-2 items-end gap-3 rounded-card border border-line p-3.5 md:grid-cols-[76px_112px_minmax(0,1fr)_minmax(0,1fr)_116px_40px] md:items-center md:gap-3 md:rounded-none md:border-0 md:border-t md:px-5 md:py-3"
              role="group"
              :aria-label="`Pack size ${index + 1}`"
            >
              <div :class="{ 'opacity-50': !p.inStock }">
                <label
                  :for="`pack-size-${p.id}`"
                  class="mb-1 block text-xs font-semibold text-soft md:sr-only"
                >Size</label>
                <input
                  :id="`pack-size-${p.id}`"
                  v-model="p.size"
                  type="text"
                  placeholder="1 kg"
                  :class="[fieldClass, errors.packs && !p.size.trim() ? 'border-danger-solid' : 'border-field', 'font-semibold']"
                >
              </div>
              <div
                class="relative"
                :class="{ 'opacity-50': !p.inStock }"
              >
                <label
                  :for="`pack-price-${p.id}`"
                  class="mb-1 block text-xs font-semibold text-soft md:sr-only"
                >Your price</label>
                <div class="relative">
                  <span class="pointer-events-none absolute inset-y-0 left-3 flex items-center text-[15px] text-faint">KSh</span>
                  <input
                    :id="`pack-price-${p.id}`"
                    :value="p.price || ''"
                    inputmode="decimal"
                    placeholder="0"
                    :class="[fieldClass, errors.packs && p.price <= 0 ? 'border-danger-solid' : 'border-field', 'pl-12 font-semibold']"
                    @input="setPackPrice(index, ($event.target as HTMLInputElement).value)"
                  >
                </div>
              </div>
              <p
                class="col-span-2 flex flex-wrap gap-x-4 text-sm text-soft md:contents"
                :class="{ 'opacity-50': !p.inStock }"
              >
                <span class="whitespace-nowrap md:text-[15px] md:font-bold md:text-g-700"><span class="md:sr-only">Pickup </span><span class="font-semibold text-g-700">{{ formatPrice(pickup(p.price)) }}</span></span>
                <span class="whitespace-nowrap md:text-[15px] md:font-bold md:text-g-700"><span class="md:sr-only">Delivery </span><span class="font-semibold text-g-700">{{ formatPrice(delivery(p.price)) }}</span></span>
              </p>
              <div class="col-span-2 flex items-center justify-between gap-3 border-t border-line pt-3 md:contents">
                <span class="flex items-center gap-2.5">
                  <BaseSwitch
                    :model-value="p.inStock"
                    :label="`${p.size || `Pack ${index + 1}`} in stock`"
                    @update:model-value="onPackStock(p, $event)"
                  />
                  <span
                    class="whitespace-nowrap text-[15px] text-soft md:text-sm"
                    aria-hidden="true"
                  >{{ p.inStock ? 'In stock' : 'Sold out' }}</span>
                </span>
                <button
                  type="button"
                  class="grid size-10 place-items-center rounded-sm bg-app text-soft transition-colors hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
                  :aria-label="`Delete ${p.size || `pack size ${index + 1}`}`"
                  @click="removePack(p.id)"
                >
                  <IconTrash />
                </button>
              </div>
            </div>
            <p
              v-if="!draft.packs.length"
              class="rounded-card border border-line p-4 text-[15px] text-soft md:rounded-none md:border-0 md:border-t md:px-5"
            >
              No pack sizes yet. Add one to sell this item.
            </p>
          </div>
          <p
            v-if="errors.packs"
            class="mt-2 text-caption text-danger"
            role="alert"
          >
            {{ errors.packs }}
          </p>
          <p class="mt-4 flex items-start gap-2 text-sm leading-[1.5] text-soft sm:text-[15px]">
            <IconInfo class="mt-0.5 shrink-0" />
            Stock counts and low-stock swaps are coming later. For now, switch a size off when it runs out.
          </p>
        </section>

        <p
          v-if="saveError"
          ref="saveErrorRef"
          class="rounded-card bg-danger-bg px-5 py-4 text-[15px] text-danger"
          role="alert"
        >
          {{ saveError }}
        </p>

        <!-- Phones and tablets: preview below the form -->
        <details class="group rounded-card border border-line bg-surface xl:hidden">
          <summary class="flex cursor-pointer list-none items-center justify-between gap-3 rounded-card px-5 py-4 text-[16px] font-bold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 [&::-webkit-details-marker]:hidden">
            <span class="flex items-center gap-2.5">
              <IconEye class="text-g-700" />
              How customers see it
            </span>
            <IconChevronDown class="text-faint transition-transform group-open:rotate-180" />
          </summary>
          <div class="px-4 pb-4 sm:px-5 sm:pb-5">
            <MenuItemPreview
              :item="draft"
              class="mx-auto max-w-[420px]"
            />
          </div>
        </details>

        <!-- Phones: delete sits at the end of the form -->
        <button
          v-if="!isNew"
          type="button"
          class="inline-flex items-center justify-center gap-2 self-center rounded-sm px-2 py-2 text-[15px] font-bold text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger-solid sm:hidden"
          aria-haspopup="dialog"
          @click="deleteOpen = true"
        >
          <IconTrash />
          Delete item
        </button>
      </div>

      <!-- Wide screens: preview beside the form -->
      <aside
        class="sticky top-0 hidden xl:block"
        aria-labelledby="preview-title"
      >
        <h2
          id="preview-title"
          class="mb-3 text-center text-[15px] font-semibold text-soft"
        >
          How customers see it
        </h2>
        <MenuItemPreview :item="draft" />
      </aside>
    </div>

    <!-- Save bar: pinned to the bottom (above the bottom nav on phones) -->
    <div class="sticky bottom-[calc(80px+env(safe-area-inset-bottom))] z-10 -mx-4 -mb-8 mt-6 flex items-center gap-3 border-t border-line bg-surface px-4 py-3 md:-mx-8 md:px-8 lg:-bottom-10 lg:-mb-10 lg:py-4">
      <span class="flex min-w-0 items-center gap-2.5">
        <BaseSwitch
          :model-value="draft.on"
          aria-labelledby="available-label"
          @update:model-value="onAvailable"
        />
        <span
          id="available-label"
          class="truncate text-[15px] font-semibold text-ink sm:text-[16px]"
        ><span class="sm:hidden">Available</span><span class="hidden sm:inline">Available to order</span></span>
      </span>
      <span class="ml-auto flex shrink-0 items-center gap-3">
        <button
          v-if="!isNew"
          type="button"
          class="hidden items-center gap-2 rounded-sm px-2 py-2 text-[15px] font-bold text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger-solid sm:inline-flex"
          aria-haspopup="dialog"
          @click="deleteOpen = true"
        >
          <IconTrash />
          Delete item
        </button>
        <BaseButton
          variant="secondary"
          to="/menu"
          class="hidden md:inline-flex md:w-[150px]"
        >
          Cancel
        </BaseButton>
        <BaseButton
          :loading="saving"
          class="min-w-[132px] md:min-w-[200px]"
          @click="onSave"
        >
          <template v-if="isNew">
            Add item
          </template>
          <template v-else>
            <span class="sm:hidden">Save</span><span class="hidden sm:inline">Save changes</span>
          </template>
        </BaseButton>
      </span>
    </div>

    <MenuChoiceGroupModal
      v-if="isMeal"
      v-model:open="groupOpen"
      :group="editing"
      :item="draft"
      @save="onGroupSave"
      @remove="onGroupRemove"
    />

    <BaseModal
      v-if="isNew"
      v-model:open="confirmOpen"
      :title="`Add ${draft.name} to your menu?`"
      :description="`It goes on ${shop.name}'s menu${draft.on ? ' and customers can order it straight away' : ', switched off until you turn it on'}.`"
    >
      <template #footer>
        <BaseButton
          variant="secondary"
          class="w-[108px] shrink-0 sm:w-[200px]"
          :disabled="saving"
          @click="confirmOpen = false"
        >
          Cancel
        </BaseButton>
        <BaseButton
          class="flex-1"
          :loading="saving"
          @click="addItem"
        >
          Add item
        </BaseButton>
      </template>
    </BaseModal>

    <BaseModal
      v-if="!isNew"
      v-model:open="deleteOpen"
      :title="`Delete ${item.name}?`"
      description="It comes off your menu and out of any choice group that offers it. This can't be undone."
    >
      <template #footer>
        <BaseButton
          variant="secondary"
          class="flex-1"
          @click="deleteOpen = false"
        >
          Cancel
        </BaseButton>
        <BaseButton
          variant="destructive"
          class="flex-1"
          :loading="deleting"
          @click="onDelete"
        >
          Delete item
        </BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
