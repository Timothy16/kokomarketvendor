<script setup lang="ts">
const title = useVendorTitle()
</script>

<!--
  Signed-in vendor app: white sidebar (desktop) or bottom nav (phones and tablets), top bar, bg-app content.
  On desktop the app sits in a rounded card like the auth pages, and only the content scrolls.
-->
<template>
  <div class="min-h-dvh bg-app lg:p-4">
    <div class="flex min-h-dvh w-full bg-app lg:h-[calc(100dvh-32px)] lg:min-h-0 lg:overflow-hidden lg:rounded-card lg:shadow-auth-card">
      <VendorSidebar class="hidden lg:flex" />
      <div class="flex min-w-0 flex-1 flex-col">
        <VendorTopBar />
        <main class="flex-1 px-4 pb-[calc(80px+32px+env(safe-area-inset-bottom))] pt-5 md:px-8 md:pt-7 lg:overflow-y-auto lg:pb-10">
          <!-- On desktop the title is in the top bar. -->
          <h1 class="mb-5 text-[22px] font-extrabold leading-[1.2] tracking-[-0.03em] text-ink lg:hidden">
            {{ title }}
          </h1>
          <slot />
        </main>
      </div>
    </div>
    <VendorBottomNav class="lg:hidden" />
  </div>
</template>
