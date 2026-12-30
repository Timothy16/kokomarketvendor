<script setup lang="ts">
const title = useVendorTitle()
const route = useRoute()
const { isApproved, selectedShop, shops } = useVendorAccount()
const { reviewTag, ordersStatus } = useVendorNav()
// Which live shops are paused, for the "Receiving orders" pill and the shop switcher.
useLoadShopsPaused(() => (isApproved.value ? shops.value : []))

/** A page can put one button in the top bar instead of the status, e.g. Shops → "+ Add a shop". */
const action = computed(() => route.meta.topbarAction)
/** Case pages: "Complaints › Case KC-1042 [Needs your reply]" and no shop status. */
const parent = computed(() => route.meta.vendorParent)
const titleTag = computed(() => route.meta.vendorTitleTag?.() ?? null)
const showStatus = computed(() => route.meta.topbarStatus !== false)
const note = computed(() => route.meta.topbarNote)
</script>

<!-- 76 high on desktop. Phones and tablets show the shop switcher here instead of the title. -->
<template>
  <header class="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line bg-surface px-4 pt-[env(safe-area-inset-top)] md:px-8 lg:static lg:h-topbar">
    <div class="hidden min-w-0 items-center gap-3 lg:flex">
      <template v-if="parent">
        <NuxtLink
          :to="parent.to"
          class="shrink-0 rounded-sm text-[17px] font-medium text-soft hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
        >{{ parent.label }}</NuxtLink>
        <IconChevronRight
          class="shrink-0 text-faint"
          aria-hidden="true"
        />
      </template>
      <h1 class="truncate text-page-title leading-[normal] text-ink">
        {{ title }}
      </h1>
      <BaseTag
        v-if="titleTag"
        :tone="titleTag.tone"
        class="ml-2"
      >
        {{ titleTag.label }}
      </BaseTag>
    </div>
    <VendorShopSwitcher
      compact
      class="min-w-0 lg:hidden"
    />

    <div class="flex shrink-0 items-center gap-2.5 md:gap-4">
      <p
        v-if="note"
        class="hidden h-[34px] items-center rounded-badge bg-chip px-3 text-sm font-semibold text-soft md:flex"
      >
        {{ note }}
      </p>
      <template v-else-if="showStatus">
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
            class="hidden h-9 items-center gap-2 rounded-full px-3 text-sm font-semibold sm:flex md:h-[42px] md:px-4 md:text-[15px]"
            :class="ordersStatus.receiving ? 'bg-g-50 text-g-700' : 'bg-chip text-soft'"
            role="status"
          >
            <IconVolume />
            <span class="hidden md:inline">{{ ordersStatus.label }}</span>
            <span class="md:hidden">{{ ordersStatus.short }}</span>
          </span>

          <!-- One shop picked and live: pause or resume it (hidden for "All shops"). -->
          <VendorShopOpenSwitch
            v-if="selectedShop?.status === 'live'"
            :shop="selectedShop"
          />
        </template>

        <BaseTag
          v-else
          :tone="reviewTag.tone"
        >
          {{ reviewTag.label }}
        </BaseTag>
      </template>

      <VendorUserMenu />
    </div>
  </header>
</template>
