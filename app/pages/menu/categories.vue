<script setup lang="ts">
import type { MenuCategory } from '~/composables/useMenu'

definePageMeta({
  layout: 'vendor',
  vendorTitle: 'Categories',
  vendorParent: { label: 'Menu', to: '/menu' },
  topbarStatus: false,
})
useSeoMeta({ title: 'Categories · Menu · Koko Market for Business' })

const shop = useSettingsShop()
const { categories, itemsIn, usedAsChoicesIn, addCategory, renameCategory, setCategoryShown } = useMenu(shop)
const { show } = useVendorToast()

// ---------- Rename / add (one row at a time) ----------
/** The category being renamed, 'new' while adding, or null. */
const editingId = ref<string | null>(null)
const name = ref('')
const error = ref('')

async function focusInput() {
  await nextTick()
  // The list is drawn twice (table and cards); focus the one on screen.
  const inputs = [...document.querySelectorAll<HTMLInputElement>('[data-category-input]')]
  inputs.find(el => el.offsetParent !== null)?.focus()
}

function startEdit(c: MenuCategory) {
  editingId.value = c.id
  name.value = c.name
  error.value = ''
  focusInput()
}
function startAdd() {
  editingId.value = 'new'
  name.value = ''
  error.value = ''
  focusInput()
}
function cancel() {
  editingId.value = null
  error.value = ''
}

function save() {
  const value = name.value.trim()
  if (!value) {
    error.value = 'Give the category a name.'
    return
  }
  if (categories.value.some(c => c.id !== editingId.value && c.name.toLowerCase() === value.toLowerCase())) {
    error.value = `You already have a category called ${value}.`
    return
  }
  // TODO: connect API.
  if (editingId.value === 'new') {
    addCategory(value)
    show(`${value} added`)
  }
  else if (editingId.value) {
    renameCategory(editingId.value, value)
    show('Category renamed')
  }
  cancel()
}

function onShown(c: MenuCategory, shown: boolean) {
  // TODO: connect API.
  setCategoryShown(c.id, shown)
  show(shown ? `${c.name} is on your shop page` : `${c.name} is hidden from your shop page`)
}

watch(() => shop.value.id, cancel)

const plural = (n: number) => `${n} ${n === 1 ? 'item' : 'items'}`
const th = 'h-[46px] px-3 text-left align-middle text-xs font-bold uppercase tracking-[0.03em] text-faint'
const editLink = 'rounded-sm px-1 py-1 text-[15px] font-bold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500'
const inputClass = 'block h-12 w-full min-w-0 rounded-input border-[1.5px] bg-surface px-4 text-base font-semibold text-ink outline-none transition-[box-shadow] placeholder:font-normal placeholder:text-placeholder focus:shadow-focus sm:text-[15.5px]'
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <p class="flex min-w-0 items-baseline gap-3">
        <span class="hidden text-[22px] font-extrabold tracking-[-0.03em] text-ink lg:inline">Categories</span>
        <span class="text-[15px] text-soft">Shown as tabs on your shop page</span>
      </p>
      <BaseButton
        size="md"
        class="w-full sm:h-12 sm:w-auto"
        :disabled="editingId === 'new'"
        @click="startAdd"
      >
        <IconPlus />
        Add category
      </BaseButton>
    </div>

    <!-- Table: tablets and up -->
    <div class="hidden overflow-x-auto rounded-card border border-line bg-surface md:block">
      <table class="w-full min-w-[720px] text-[15px] text-ink">
        <thead class="bg-table-head">
          <tr>
            <th
              :class="th"
              class="w-12"
            >
              <span class="sr-only">Order</span>
            </th>
            <th :class="th">
              Category
            </th>
            <th :class="th">
              Items
            </th>
            <th :class="th">
              Used as choices in
            </th>
            <th :class="th">
              On shop page
            </th>
            <th :class="[th, 'pr-6']">
              <span class="sr-only">Edit</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <template
            v-for="c in categories"
            :key="c.id"
          >
            <tr
              v-if="editingId === c.id"
              class="border-t border-line"
            >
              <td class="pl-5">
                <IconGrip
                  :size="16"
                  class="text-faint"
                />
              </td>
              <td
                colspan="4"
                class="px-3 py-3"
              >
                <label
                  :for="`category-name-${c.id}`"
                  class="sr-only"
                >Category name</label>
                <input
                  :id="`category-name-${c.id}`"
                  v-model="name"
                  data-category-input
                  type="text"
                  :class="[inputClass, error ? 'border-danger-solid' : 'border-g-500']"
                  @keydown.enter="save"
                  @keydown.esc.stop.prevent="cancel"
                >
                <p
                  v-if="error"
                  class="mt-1.5 text-caption text-danger"
                  role="alert"
                >
                  {{ error }}
                </p>
              </td>
              <td class="whitespace-nowrap py-3 pl-3 pr-6 text-right">
                <span class="inline-flex items-center gap-3">
                  <BaseButton
                    size="md"
                    class="px-5"
                    @click="save"
                  >Save</BaseButton>
                  <button
                    type="button"
                    :class="[editLink, 'text-soft']"
                    @click="cancel"
                  >
                    Cancel
                  </button>
                </span>
              </td>
            </tr>
            <tr
              v-else
              class="h-[72px] border-t border-line"
              :class="{ 'bg-table-head': !c.shown }"
            >
              <td class="pl-5">
                <IconGrip
                  :size="16"
                  class="text-faint"
                />
              </td>
              <td
                class="px-3 font-bold"
                :class="c.shown ? 'text-ink' : 'text-faint'"
              >
                {{ c.name }}
              </td>
              <td class="whitespace-nowrap px-3 text-soft">
                {{ plural(itemsIn(c.id).length) }}
              </td>
              <td class="px-3 py-3">
                <span
                  v-if="usedAsChoicesIn(c.id).length"
                  class="flex flex-wrap gap-2"
                >
                  <span
                    v-for="use in usedAsChoicesIn(c.id)"
                    :key="use"
                    class="inline-flex items-center gap-1.5 rounded-sm bg-g-50 px-2.5 py-1.5 text-sm font-semibold text-g-700"
                  >
                    <IconLink :size="14" />
                    {{ use }}
                  </span>
                </span>
                <span
                  v-else
                  class="text-faint"
                >—</span>
              </td>
              <td class="px-3">
                <span class="flex items-center gap-2.5">
                  <BaseSwitch
                    :model-value="c.shown"
                    :label="`Show ${c.name} on your shop page`"
                    @update:model-value="onShown(c, $event)"
                  />
                  <span
                    class="text-[15px] text-soft"
                    aria-hidden="true"
                  >{{ c.shown ? 'Shown' : 'Hidden' }}</span>
                </span>
              </td>
              <td class="pl-3 pr-6 text-right">
                <button
                  type="button"
                  :class="[editLink, c.shown ? 'text-g-700' : 'text-faint']"
                  @click="startEdit(c)"
                >
                  Edit<span class="sr-only"> {{ c.name }}</span>
                </button>
              </td>
            </tr>
          </template>

          <tr
            v-if="editingId === 'new'"
            class="border-t border-line"
          >
            <td class="pl-5">
              <IconGrip
                :size="16"
                class="text-faint"
              />
            </td>
            <td
              colspan="4"
              class="px-3 py-3"
            >
              <label
                for="category-name-new"
                class="sr-only"
              >New category name</label>
              <input
                id="category-name-new"
                v-model="name"
                data-category-input
                type="text"
                placeholder="e.g. Breakfast"
                :class="[inputClass, error ? 'border-danger-solid' : 'border-g-500']"
                @keydown.enter="save"
                @keydown.esc.stop.prevent="cancel"
              >
              <p
                v-if="error"
                class="mt-1.5 text-caption text-danger"
                role="alert"
              >
                {{ error }}
              </p>
            </td>
            <td class="whitespace-nowrap py-3 pl-3 pr-6 text-right">
              <span class="inline-flex items-center gap-3">
                <BaseButton
                  size="md"
                  class="px-5"
                  @click="save"
                >Save</BaseButton>
                <button
                  type="button"
                  :class="[editLink, 'text-soft']"
                  @click="cancel"
                >
                  Cancel
                </button>
              </span>
            </td>
          </tr>
          <tr v-if="!categories.length && editingId !== 'new'">
            <td
              colspan="6"
              class="h-[72px] border-t border-line px-6 text-soft"
            >
              No categories yet. Add one, like Rice dishes, Soups or Drinks.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Cards: phones -->
    <ul class="flex flex-col gap-2.5 md:hidden">
      <li
        v-for="c in categories"
        :key="c.id"
        class="rounded-card border border-line p-4"
        :class="c.shown ? 'bg-surface' : 'bg-table-head'"
      >
        <template v-if="editingId === c.id">
          <label
            :for="`category-card-name-${c.id}`"
            class="mb-[7px] block text-label text-ink"
          >Category name</label>
          <input
            :id="`category-card-name-${c.id}`"
            v-model="name"
            data-category-input
            type="text"
            :class="[inputClass, error ? 'border-danger-solid' : 'border-g-500']"
            @keydown.enter="save"
            @keydown.esc.stop.prevent="cancel"
          >
          <p
            v-if="error"
            class="mt-1.5 text-caption text-danger"
            role="alert"
          >
            {{ error }}
          </p>
          <div class="mt-3 flex gap-3">
            <BaseButton
              variant="secondary"
              size="md"
              class="flex-1"
              @click="cancel"
            >
              Cancel
            </BaseButton>
            <BaseButton
              size="md"
              class="flex-1"
              @click="save"
            >
              Save
            </BaseButton>
          </div>
        </template>
        <template v-else>
          <div class="flex items-start justify-between gap-3">
            <p class="min-w-0">
              <span
                class="block font-bold"
                :class="c.shown ? 'text-ink' : 'text-faint'"
              >{{ c.name }}</span>
              <span class="block text-sm text-soft">{{ plural(itemsIn(c.id).length) }}</span>
            </p>
            <button
              type="button"
              :class="[editLink, '-mr-1 -mt-1 shrink-0 px-2 py-1.5', c.shown ? 'text-g-700' : 'text-faint']"
              @click="startEdit(c)"
            >
              Edit<span class="sr-only"> {{ c.name }}</span>
            </button>
          </div>
          <p
            v-if="usedAsChoicesIn(c.id).length"
            class="mt-2.5 flex flex-wrap gap-2"
          >
            <span
              v-for="use in usedAsChoicesIn(c.id)"
              :key="use"
              class="inline-flex items-center gap-1.5 rounded-sm bg-g-50 px-2.5 py-1 text-[13px] font-semibold text-g-700"
            >
              <IconLink :size="13" />
              {{ use }}
            </span>
          </p>
          <div class="mt-3 flex items-center gap-2.5 border-t border-line pt-3">
            <BaseSwitch
              :model-value="c.shown"
              :label="`Show ${c.name} on your shop page`"
              @update:model-value="onShown(c, $event)"
            />
            <span
              class="text-[15px] text-soft"
              aria-hidden="true"
            >{{ c.shown ? 'Shown on shop page' : 'Hidden' }}</span>
          </div>
        </template>
      </li>
      <li
        v-if="editingId === 'new'"
        class="rounded-card border border-line bg-surface p-4"
      >
        <label
          for="category-card-name-new"
          class="mb-[7px] block text-label text-ink"
        >New category</label>
        <input
          id="category-card-name-new"
          v-model="name"
          data-category-input
          type="text"
          placeholder="e.g. Breakfast"
          :class="[inputClass, error ? 'border-danger-solid' : 'border-g-500']"
          @keydown.enter="save"
          @keydown.esc.stop.prevent="cancel"
        >
        <p
          v-if="error"
          class="mt-1.5 text-caption text-danger"
          role="alert"
        >
          {{ error }}
        </p>
        <div class="mt-3 flex gap-3">
          <BaseButton
            variant="secondary"
            size="md"
            class="flex-1"
            @click="cancel"
          >
            Cancel
          </BaseButton>
          <BaseButton
            size="md"
            class="flex-1"
            @click="save"
          >
            Save
          </BaseButton>
        </div>
      </li>
      <li
        v-if="!categories.length && editingId !== 'new'"
        class="rounded-card border border-line bg-surface p-4 text-soft"
      >
        No categories yet. Add one, like Rice dishes, Soups or Drinks.
      </li>
    </ul>

    <p class="flex items-start gap-2 text-sm leading-[1.5] text-soft sm:text-[15px]">
      <IconInfo class="mt-0.5 shrink-0" />
      Hiding a category hides its items from your shop page and from any choice group that uses it.
    </p>
  </div>
</template>
