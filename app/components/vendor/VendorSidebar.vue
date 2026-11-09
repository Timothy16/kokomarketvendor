<script setup lang="ts">
const { items, isActive } = useVendorNav()
</script>

<!-- Desktop sidebar: white, 248 wide, right border. -->
<template>
  <aside class="w-sidebar shrink-0 flex-col border-r border-line bg-surface px-4 pb-5 pt-6">
    <NuxtLink
      to="/dashboard"
      class="self-start rounded-input px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 focus-visible:ring-offset-4"
      aria-label="Koko Market for Business, overview"
    >
      <AuthLogo tone="light" />
    </NuxtLink>

    <VendorShopSwitcher class="mt-6" />

    <nav
      class="mt-5"
      aria-label="Main"
    >
      <ul class="flex flex-col gap-1">
        <li
          v-for="item in items"
          :key="item.to"
        >
          <span
            v-if="item.locked"
            class="flex h-11 items-center gap-3 rounded-input px-3 text-[15px] font-medium text-faint"
            aria-disabled="true"
          >
            <VendorNavIcon :name="item.icon" />
            <span class="flex-1">{{ item.label }}</span>
            <BaseTag size="sm">After approval</BaseTag>
          </span>
          <NuxtLink
            v-else
            :to="item.to"
            class="flex h-11 items-center gap-3 rounded-input px-3 text-[15px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            :class="isActive(item.to) ? 'bg-g-50 font-semibold text-g-700' : 'font-medium text-ink hover:bg-g-25'"
            :aria-current="isActive(item.to) ? 'page' : undefined"
          >
            <VendorNavIcon :name="item.icon" />
            <span class="flex-1">{{ item.label }}</span>
            <VendorNavBadge
              v-if="item.badge"
              :count="item.badge.count"
              :tone="item.badge.tone"
              :label="item.icon === 'orders' ? 'new' : 'open'"
            />
          </NuxtLink>
        </li>
      </ul>
    </nav>

    <div class="mt-auto flex flex-col gap-3 pt-6">
      <VendorAlertsCard />
      <NuxtLink
        to="/support"
        class="flex h-11 items-center gap-3 rounded-input px-3 text-[15px] font-medium text-ink hover:bg-g-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
        :class="{ 'bg-g-50 font-semibold text-g-700': isActive('/support') }"
      >
        <IconHelpCircle />
        Help &amp; support
      </NuxtLink>
    </div>
  </aside>
</template>
