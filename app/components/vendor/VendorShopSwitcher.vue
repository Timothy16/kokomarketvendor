<script setup lang="ts">
/** Shop picker. One shop for now; more shops are added from the Shops page. */
withDefaults(defineProps<{ compact?: boolean }>(), { compact: false })

const { account } = useVendorAccount()
</script>

<template>
  <BasePopover :label="`Shop: ${account.shopName}. Switch shop`">
    <template #trigger="{ open }">
      <span
        class="flex items-center gap-2.5 rounded-input"
        :class="compact ? 'py-1 pr-1' : 'border border-line bg-surface px-3 py-2.5 hover:border-field'"
      >
        <BaseBrandMark
          :name="account.shopName"
          :src="account.logoUrl"
          shape="circle"
          size="md"
        />
        <span class="min-w-0 flex-1">
          <span
            v-if="!compact"
            class="block text-xs leading-[normal] text-soft"
          >Shop</span>
          <span
            class="block truncate font-bold leading-[1.3] text-ink"
            :class="compact ? 'max-w-[150px] text-sm sm:max-w-[240px]' : 'text-[15px]'"
          >{{ account.shopName }}</span>
        </span>
        <IconChevronDown
          class="shrink-0 text-soft transition-transform"
          :class="{ 'rotate-180': open }"
        />
      </span>
    </template>

    <template #default="{ close }">
      <ul class="min-w-[220px]">
        <li>
          <button
            type="button"
            class="flex w-full items-center gap-2.5 rounded-sm px-2.5 py-2 text-left text-sm font-semibold text-ink hover:bg-g-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            aria-current="true"
            @click="close(true)"
          >
            <span class="min-w-0 flex-1 truncate">{{ account.shopName }}</span>
            <IconCheck class="shrink-0 text-g-500" />
          </button>
        </li>
        <li class="mt-1 border-t border-line pt-1">
          <NuxtLink
            to="/shops"
            class="flex items-center gap-2.5 rounded-sm px-2.5 py-2 text-sm font-semibold text-g-700 hover:bg-g-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
          >
            <IconStore :size="18" />
            Add another shop
          </NuxtLink>
        </li>
      </ul>
    </template>
  </BasePopover>
</template>
