<script setup lang="ts">
const title = useVendorTitle()
const route = useRoute()
const { isApproved } = useVendorAccount()
const { reviewTag, ordersStatus } = useVendorNav()

/** A page can put one button in the top bar instead of the status, e.g. Shops → "+ Add a shop". */
const action = computed(() => route.meta.topbarAction)
</script>

<!-- 76 high on desktop. Phones and tablets show the shop switcher here instead of the title. -->
<template>
  <header class="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line bg-surface px-4 pt-[env(safe-area-inset-top)] md:px-8 lg:static lg:h-topbar">
    <h1 class="hidden truncate text-page-title leading-[normal] text-ink lg:block">
      {{ title }}
    </h1>
    <VendorShopSwitcher
      compact
      class="min-w-0 lg:hidden"
    />

    <div class="flex shrink-0 items-center gap-3 md:gap-5">
      <BaseButton
        v-if="action && isApproved"
        :to="action.to"
        size="md"
        class="max-lg:size-[38px] max-lg:rounded-full max-lg:p-0 lg:h-[42px]"
        :aria-label="action.label"
      >
        <IconPlus />
        <span class="hidden lg:inline">{{ action.label }}</span>
      </BaseButton>

      <template v-else-if="isApproved">
        <span
          class="flex h-9 items-center gap-2 rounded-full px-3 text-sm font-semibold md:h-[42px] md:px-4 md:text-[15px]"
          :class="ordersStatus.receiving ? 'bg-g-50 text-g-700' : 'bg-chip text-soft'"
          role="status"
        >
          <IconVolume />
          <span class="hidden md:inline">{{ ordersStatus.label }}</span>
          <span class="md:hidden">{{ ordersStatus.short }}</span>
        </span>
      </template>

      <BaseTag
        v-else
        :tone="reviewTag.tone"
      >
        {{ reviewTag.label }}
      </BaseTag>

      <VendorUserMenu />
    </div>
  </header>
</template>
