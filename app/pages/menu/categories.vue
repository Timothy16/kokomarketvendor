<script setup lang="ts">
import type { MenuSection } from '#shared/types/vendor-api'

definePageMeta({
  layout: 'vendor',
  vendorTitle: 'Categories',
  vendorParent: { label: 'Menu', to: '/menu' },
  topbarStatus: false,
})
useSeoMeta({ title: 'Categories · Menu · Koko Market for Business' })

const shop = useSettingsShop()
const { sections, loading, failed, refresh, setVisible, add } = useMenuSections(shop)
const { show } = useVendorToast()

/** Adding works against the API but stays hidden for now. Renaming and reordering wait for their APIs. */
const CAN_ADD = false

// ---------- Add ----------
const adding = ref(false)
const name = ref('')
const error = ref('')
const saving = ref(false)

async function startAdd() {
  adding.value = true
  name.value = ''
  error.value = ''
  await nextTick()
  // The list is drawn twice (table and cards); focus the one on screen.
  const inputs = [...document.querySelectorAll<HTMLInputElement>('[data-category-input]')]
  inputs.find(el => el.offsetParent !== null)?.focus()
}
function cancel() {
  adding.value = false
  error.value = ''
}

async function save() {
  const value = name.value.trim()
  if (!value) {
    error.value = 'Give the category a name.'
    return
  }
  if (value.length > CATEGORY_NAME_MAX) {
    error.value = `Keep it to ${CATEGORY_NAME_MAX} characters or fewer.`
    return
  }
  if (sections.value.some(c => c.name.toLowerCase() === value.toLowerCase())) {
    error.value = `You already have a category called ${value}.`
    return
  }
  if (saving.value) return
  saving.value = true
  const result = await add(value)
  saving.value = false
  if (!result.ok) {
    error.value = result.message
    return
  }
  show(`${value} added`)
  cancel()
}

// ---------- Show / hide ----------
async function onShown(c: MenuSection, visible: boolean) {
  const result = await setVisible(c, visible)
  show(result.ok
    ? (visible ? `${c.name} is on your shop page` : `${c.name} is hidden from your shop page`)
    : result.message)
}

watch(() => shop.value.apiId, cancel)

const plural = (n: number) => `${n} ${n === 1 ? 'item' : 'items'}`
const th = 'h-[46px] px-3 text-left align-middle text-xs font-bold uppercase tracking-[0.03em] text-faint first:pl-6'
const cancelLink = 'rounded-sm px-1 py-1 text-[15px] font-bold text-soft hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500'
const inputClass = 'block h-12 w-full min-w-0 rounded-input border-[1.5px] bg-surface px-4 text-base font-semibold text-ink outline-none transition-[box-shadow] placeholder:font-normal placeholder:text-placeholder focus:shadow-focus sm:text-[15.5px]'
const EMPTY = 'No categories yet.'
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <p class="flex min-w-0 items-baseline gap-3">
        <span class="hidden text-[22px] font-extrabold tracking-[-0.03em] text-ink lg:inline">Categories</span>
        <span class="text-[15px] text-soft">Shown as tabs on your shop page</span>
      </p>
      <BaseButton
        v-if="CAN_ADD"
        size="md"
        class="w-full sm:h-12 sm:w-auto"
        :disabled="adding || loading || failed"
        @click="startAdd"
      >
        <IconPlus />
        Add category
      </BaseButton>
    </div>

    <!-- Couldn't load -->
    <div
      v-if="failed"
      class="flex flex-col items-start gap-3 rounded-card border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between"
      role="alert"
    >
      <p class="text-[15px] text-ink">
        We couldn't load your categories. Check your connection and try again.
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

    <template v-else>
      <!-- Table: tablets and up -->
      <div class="hidden overflow-x-auto rounded-card border border-line bg-surface md:block">
        <table
          class="w-full min-w-[640px] text-[15px] text-ink"
          :aria-busy="loading"
        >
          <thead class="bg-table-head">
            <tr>
              <th :class="th">
                Category
              </th>
              <th :class="th">
                Items
              </th>
              <th :class="th">
                Used as choices in
              </th>
              <th :class="[th, 'pr-6']">
                On shop page
              </th>
            </tr>
          </thead>
          <tbody v-if="loading">
            <tr
              v-for="n in 4"
              :key="n"
              class="h-[72px] border-t border-line"
            >
              <td class="pl-6 pr-3">
                <span class="block h-4 w-40 animate-pulse rounded-full bg-chip" />
              </td>
              <td class="px-3">
                <span class="block h-3.5 w-16 animate-pulse rounded-full bg-chip" />
              </td>
              <td class="px-3">
                <span class="block h-3.5 w-8 animate-pulse rounded-full bg-chip" />
              </td>
              <td class="pl-3 pr-6">
                <span class="block h-6 w-24 animate-pulse rounded-full bg-chip" />
              </td>
            </tr>
          </tbody>
          <tbody v-else>
            <tr
              v-for="c in sections"
              :key="c.id"
              class="h-[72px] border-t border-line"
              :class="{ 'bg-table-head': !c.visible }"
            >
              <td
                class="pl-6 pr-3 font-bold"
                :class="c.visible ? 'text-ink' : 'text-faint'"
              >
                {{ c.name }}
              </td>
              <td class="whitespace-nowrap px-3 text-soft">
                {{ plural(c.itemCount) }}
              </td>
              <td class="px-3 text-faint">
                —
              </td>
              <td class="pl-3 pr-6">
                <span class="flex items-center gap-2.5">
                  <BaseSwitch
                    :model-value="c.visible"
                    :label="`Show ${c.name} on your shop page`"
                    @update:model-value="onShown(c, $event)"
                  />
                  <span
                    class="text-[15px] text-soft"
                    aria-hidden="true"
                  >{{ c.visible ? 'Shown' : 'Hidden' }}</span>
                </span>
              </td>
            </tr>

            <tr
              v-if="adding"
              class="border-t border-line"
            >
              <td
                colspan="3"
                class="py-3 pl-6 pr-3"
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
                  :maxlength="CATEGORY_NAME_MAX"
                  placeholder="e.g. Office meals"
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
              <td class="whitespace-nowrap py-3 pl-3 pr-6">
                <span class="inline-flex items-center gap-3">
                  <BaseButton
                    size="md"
                    class="px-5"
                    :disabled="saving"
                    @click="save"
                  >{{ saving ? 'Saving…' : 'Save' }}</BaseButton>
                  <button
                    type="button"
                    :class="cancelLink"
                    @click="cancel"
                  >
                    Cancel
                  </button>
                </span>
              </td>
            </tr>
            <tr v-if="!sections.length && !adding">
              <td
                colspan="4"
                class="h-[72px] border-t border-line px-6 text-soft"
              >
                {{ EMPTY }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Cards: phones -->
      <ul
        class="flex flex-col gap-2.5 md:hidden"
        :aria-busy="loading"
      >
        <template v-if="loading">
          <li
            v-for="n in 4"
            :key="n"
            class="rounded-card border border-line bg-surface p-4"
          >
            <span class="block h-4 w-36 animate-pulse rounded-full bg-chip" />
            <span class="mt-2 block h-3 w-16 animate-pulse rounded-full bg-chip" />
            <span class="mt-4 block h-6 w-40 animate-pulse rounded-full bg-chip" />
          </li>
        </template>
        <template v-else>
          <li
            v-for="c in sections"
            :key="c.id"
            class="rounded-card border border-line p-4"
            :class="c.visible ? 'bg-surface' : 'bg-table-head'"
          >
            <p class="min-w-0">
              <span
                class="block break-words font-bold"
                :class="c.visible ? 'text-ink' : 'text-faint'"
              >{{ c.name }}</span>
              <span class="block text-sm text-soft">{{ plural(c.itemCount) }}</span>
            </p>
            <div class="mt-3 flex items-center gap-2.5 border-t border-line pt-3">
              <BaseSwitch
                :model-value="c.visible"
                :label="`Show ${c.name} on your shop page`"
                @update:model-value="onShown(c, $event)"
              />
              <span
                class="text-[15px] text-soft"
                aria-hidden="true"
              >{{ c.visible ? 'Shown on shop page' : 'Hidden' }}</span>
            </div>
          </li>
          <li
            v-if="adding"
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
              :maxlength="CATEGORY_NAME_MAX"
              placeholder="e.g. Office meals"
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
                :disabled="saving"
                @click="save"
              >
                {{ saving ? 'Saving…' : 'Save' }}
              </BaseButton>
            </div>
          </li>
          <li
            v-if="!sections.length && !adding"
            class="rounded-card border border-line bg-surface p-4 text-soft"
          >
            {{ EMPTY }}
          </li>
        </template>
      </ul>
    </template>

    <p class="flex items-start gap-2 text-sm leading-[1.5] text-soft sm:text-[15px]">
      <IconInfo class="mt-0.5 shrink-0" />
      Hiding a category hides its items from your shop page and from any choice group that uses it.
    </p>
  </div>
</template>
