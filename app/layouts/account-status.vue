<!-- Signed-in pages shown before a store is live: review status, fixes, suspension. -->
<template>
  <div class="min-h-dvh bg-app lg:p-4">
    <div class="flex min-h-dvh w-full flex-col overflow-hidden bg-app lg:min-h-[calc(100dvh-32px)] lg:rounded-card lg:shadow-auth-card">
      <AppStatusTopBar />
      <main class="flex-1 px-5 pb-[max(32px,env(safe-area-inset-bottom))] pt-8 md:px-8 md:pt-14">
        <slot />
      </main>
    </div>
  </div>
</template>
