<script setup lang="ts">
const title = useVendorTitle()
const { statusTag } = useVendorNav()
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
      <BaseTag :tone="statusTag.tone">
        {{ statusTag.label }}
      </BaseTag>
      <VendorUserMenu />
    </div>
  </header>
</template>
