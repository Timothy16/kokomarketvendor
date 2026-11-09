<script setup lang="ts">
const { account, firstShop, logOut } = useVendorAccount()
</script>

<template>
  <header class="flex h-16 items-center justify-between gap-4 border-b border-line bg-surface px-5 pt-[env(safe-area-inset-top)] md:h-topbar md:px-8">
    <NuxtLink
      to="/"
      class="rounded-input focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 focus-visible:ring-offset-4"
      aria-label="Koko Market for Business, home"
    >
      <AuthLogo tone="light" />
    </NuxtLink>
    <div class="flex items-center gap-4 md:gap-6">
      <span class="hidden items-center gap-2 sm:flex">
        <BaseBrandMark
          :name="account.brandName"
          :src="firstShop.logoUrl"
          size="sm"
          shape="circle"
        />
        <span class="text-label font-bold text-ink">{{ account.brandName }}</span>
      </span>
      <button
        type="button"
        class="-m-2 flex items-center gap-1.5 rounded-sm p-2 text-label text-soft hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
        @click="logOut"
      >
        <IconLogOut />
        Log out
      </button>
    </div>
  </header>
</template>
