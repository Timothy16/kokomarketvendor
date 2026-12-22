<script setup lang="ts">
import type { ChoiceGroup, MenuItem } from '~/composables/useMenu'

/** "How customers see it": the item as the shop page shows it, at delivery prices. Picks are for trying it out only. */
const props = defineProps<{ item: MenuItem }>()
const shop = useSettingsShop()
const { groupChoices } = useMenu(shop)
const { rates, delivery } = useCommission(shop)
const uid = useId()

// ---------- Meal ----------
const groups = computed(() => props.item.groups
  .map(g => ({ group: g, info: ruleInfo(g.rule), choices: groupChoices(g).filter(c => c.available) }))
  .filter(g => g.choices.length))

/** Picked choice ids per group. Required groups start on their first choice. */
const picks = ref<Record<string, string[]>>({})
watch(groups, (list) => {
  const next: Record<string, string[]> = {}
  for (const { group, info, choices } of list) {
    const kept = (picks.value[group.id] ?? []).filter(id => choices.some(c => c.id === id)).slice(0, info.max)
    next[group.id] = kept.length || !info.required ? kept : [choices[0]!.id]
  }
  picks.value = next
}, { immediate: true, deep: true })

function pickOne(group: ChoiceGroup, id: string) {
  picks.value[group.id] = [id]
}
function toggle(group: ChoiceGroup, id: string, max: number) {
  const current = picks.value[group.id] ?? []
  picks.value[group.id] = current.includes(id) ? current.filter(x => x !== id) : [...current, id].slice(-max)
}

const mealTotal = computed(() => {
  let total = delivery(props.item.price)
  for (const { group, choices } of groups.value) {
    for (const id of picks.value[group.id] ?? []) total += delivery(choices.find(c => c.id === id)?.price ?? 0)
  }
  return total
})

// ---------- Grocery ----------
const packId = ref('')
watch(() => props.item.packs, () => {
  const current = props.item.packs.find(p => p.id === packId.value && p.inStock)
  if (!current) packId.value = featuredPack(props.item)?.inStock ? featuredPack(props.item)!.id : ''
}, { immediate: true, deep: true })
const pack = computed(() => props.item.packs.find(p => p.id === packId.value) ?? null)

const total = computed(() => (props.item.kind === 'meal' ? mealTotal.value : delivery(pack.value?.price ?? 0)))
</script>

<template>
  <div class="rounded-panel border border-line bg-surface p-4 shadow-auth sm:p-5">
    <MenuThumb
      :src="item.photos[0]"
      :kind="item.kind"
      :alt="item.name"
      class="h-[180px] w-full rounded-input sm:h-[200px]"
    />

    <p
      v-if="item.kind === 'grocery' && item.brand"
      class="mt-4 text-xs font-bold uppercase tracking-[0.06em] text-g-700"
    >
      {{ item.brand }}
    </p>
    <h3
      class="text-[20px] font-extrabold leading-[1.25] tracking-[-0.02em] text-ink"
      :class="item.kind === 'grocery' && item.brand ? 'mt-1' : 'mt-4'"
    >
      {{ item.name || (item.kind === 'meal' ? 'Meal name' : 'Product name') }}
    </h3>
    <p
      v-if="item.description"
      class="mt-1 text-[15px] leading-[1.45] text-soft"
    >
      {{ item.description }}
    </p>

    <!-- Meal: price and choices -->
    <template v-if="item.kind === 'meal'">
      <p class="mt-2 text-[20px] font-extrabold text-ink">
        {{ formatPrice(delivery(item.price)) }}
      </p>
      <fieldset
        v-for="{ group, info, choices } in groups"
        :key="group.id"
        class="mt-4"
      >
        <legend class="flex w-full items-center justify-between gap-3 pb-1">
          <span class="text-[15px] font-bold text-ink">{{ group.question }}</span>
          <BaseTag
            tone="warning"
            size="sm"
          >
            {{ info.short }}
          </BaseTag>
        </legend>
        <label
          v-for="choice in choices"
          :key="choice.id"
          class="flex cursor-pointer items-center gap-3 border-b border-line py-2.5 text-[15px]"
        >
          <input
            v-if="info.required && info.max === 1"
            type="radio"
            :name="`${uid}-${group.id}`"
            :checked="picks[group.id]?.includes(choice.id)"
            class="size-[18px] shrink-0 cursor-pointer accent-g-500"
            @change="pickOne(group, choice.id)"
          >
          <input
            v-else
            type="checkbox"
            :checked="picks[group.id]?.includes(choice.id)"
            class="size-[18px] shrink-0 cursor-pointer accent-g-500"
            @change="toggle(group, choice.id, info.max)"
          >
          <span class="min-w-0 flex-1 text-ink">{{ choice.name }}</span>
          <span
            v-if="choice.price"
            class="shrink-0 text-sm text-soft"
          >+ {{ formatPrice(delivery(choice.price)) }}</span>
        </label>
      </fieldset>
    </template>

    <!-- Grocery: pack sizes -->
    <div
      v-else-if="item.packs.length"
      class="mt-4 grid grid-cols-3 gap-2"
      role="radiogroup"
      aria-label="Pack size"
    >
      <button
        v-for="p in item.packs"
        :key="p.id"
        type="button"
        role="radio"
        :aria-checked="packId === p.id"
        :disabled="!p.inStock"
        class="flex min-h-[58px] flex-col items-center justify-center rounded-input border px-1 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 disabled:cursor-not-allowed disabled:bg-app"
        :class="packId === p.id ? 'border-[1.5px] border-g-500 bg-g-25' : 'border-line'"
        @click="packId = p.id"
      >
        <span
          class="text-[15px] font-bold"
          :class="p.inStock ? (packId === p.id ? 'text-g-700' : 'text-ink') : 'text-faint'"
        >{{ p.size || '—' }}</span>
        <span
          class="text-xs"
          :class="p.inStock ? (packId === p.id ? 'text-g-700' : 'text-soft') : 'text-faint'"
        >{{ p.inStock ? formatPrice(delivery(p.price)) : 'Sold out' }}</span>
      </button>
    </div>

    <p
      class="mt-5 flex h-[52px] items-center justify-center rounded-btn bg-primary text-base font-bold text-white"
      aria-hidden="true"
    >
      Add · {{ formatPrice(total) }}
    </p>
    <p class="sr-only">
      Total at delivery prices: {{ formatPrice(total) }}
    </p>
    <p class="mt-3 text-center text-sm text-soft">
      Delivery prices shown. Pickup is {{ rates.pickupPercent }}% instead.
    </p>
  </div>
</template>
