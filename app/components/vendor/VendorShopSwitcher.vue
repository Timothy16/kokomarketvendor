<script setup lang="ts">
/**
 * Shop picker. Before approval it shows the one shop. After approval it offers
 * "All shops" (totals) or a single shop, which filters Overview, Orders, Menu and Earnings.
 */
withDefaults(defineProps<{ compact?: boolean }>(), { compact: false })

const { account, shops, firstShop, isApproved, selectedShop, selectedShopId, selectShop } = useVendorAccount()

const multi = computed(() => isApproved.value)
const caption = computed(() => {
  if (!multi.value) return 'Shop'
  const n = shops.value.length
  return `${account.value.brandName} · ${n} ${n === 1 ? 'shop' : 'shops'}`
})
const current = computed(() => (multi.value ? selectedShop.value : firstShop.value))
const currentName = computed(() => current.value?.name ?? 'All shops')
const logo = computed(() => current.value?.logoUrl ?? firstShop.value.logoUrl)

const paused = useShopsPaused()
const shopState = (shop: (typeof shops.value)[number]) =>
  shop.status === 'setting-up' ? 'Setting up' : paused.value[shop.apiId ?? ''] ? 'Paused' : 'Open'

const itemClass = 'flex w-full items-center gap-3 rounded-input px-2.5 py-2 text-left hover:bg-g-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500'

function pick(id: string, close: (returnFocus?: boolean) => void) {
  selectShop(id)
  close(true)
}
</script>

<template>
  <BasePopover :label="`${caption}: ${currentName}. Switch shop`">
    <template #trigger="{ open }">
      <span
        class="flex items-center gap-2.5 rounded-input"
        :class="compact ? 'py-1 pr-1' : 'border border-line bg-surface px-3 py-2.5 hover:border-field'"
      >
        <BaseBrandMark
          :name="account.brandName"
          :src="logo"
          shape="circle"
          size="md"
        />
        <span class="min-w-0 flex-1">
          <span
            v-if="!compact"
            class="block truncate text-xs leading-[normal] text-soft"
          >{{ caption }}</span>
          <span
            class="block truncate font-bold leading-[1.3] text-ink"
            :class="compact ? 'max-w-[150px] text-sm sm:max-w-[240px]' : 'text-[15px]'"
          >{{ currentName }}</span>
        </span>
        <IconChevronDown
          class="shrink-0 text-soft transition-transform"
          :class="{ 'rotate-180': open }"
        />
      </span>
    </template>

    <template #default="{ close }">
      <ul class="w-[300px] max-w-[calc(100vw-32px)]">
        <template v-if="multi">
          <li>
            <button
              type="button"
              :class="[itemClass, { 'bg-g-50 hover:bg-g-50': selectedShopId === 'all' }]"
              :aria-current="selectedShopId === 'all' ? 'true' : undefined"
              @click="pick('all', close)"
            >
              <span class="grid size-9 shrink-0 place-items-center text-soft">
                <IconGrid />
              </span>
              <span class="min-w-0">
                <span class="block text-[15px] font-bold leading-[1.3] text-ink">All shops</span>
                <span class="block truncate text-caption text-soft">Totals across {{ shops.length }} shops</span>
              </span>
            </button>
          </li>
          <li
            v-for="shop in shops"
            :key="shop.id"
          >
            <button
              type="button"
              :class="[itemClass, { 'bg-g-50 hover:bg-g-50': selectedShopId === shop.id }]"
              :aria-current="selectedShopId === shop.id ? 'true' : undefined"
              @click="pick(shop.id, close)"
            >
              <BaseBrandMark
                :name="shop.name"
                :src="shop.logoUrl"
                shape="circle"
                size="md"
              />
              <span class="min-w-0">
                <span class="block truncate text-[15px] font-bold leading-[1.3] text-ink">{{ shop.name }}</span>
                <span class="block truncate text-caption text-soft">{{ shop.landmark.split(',')[0] }} · {{ shopState(shop) }}</span>
              </span>
            </button>
          </li>
        </template>
        <li v-else>
          <button
            type="button"
            :class="[itemClass, 'bg-g-50 hover:bg-g-50']"
            aria-current="true"
            @click="close(true)"
          >
            <span class="min-w-0 flex-1 truncate text-[15px] font-bold text-ink">{{ firstShop.name }}</span>
            <IconCheck class="shrink-0 text-g-500" />
          </button>
        </li>
        <li class="mt-1.5 border-t border-line pt-1.5">
          <NuxtLink
            :to="isApproved ? '/shops?add=1' : '/shops'"
            class="flex items-center gap-2.5 rounded-input px-2.5 py-2.5 text-[15px] font-bold text-g-700 hover:bg-g-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
          >
            <IconPlus />
            {{ isApproved ? 'Add a shop' : 'Add another shop' }}
          </NuxtLink>
        </li>
      </ul>
    </template>
  </BasePopover>
</template>
