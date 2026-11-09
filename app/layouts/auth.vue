<template>
  <div class="min-h-dvh bg-surface lg:bg-app lg:p-4">
    <div
      class="flex min-h-dvh w-full bg-surface lg:min-h-[calc(100dvh-32px)] lg:overflow-hidden lg:rounded-card lg:shadow-auth-card"
    >
      <AuthBrandPanel class="hidden lg:flex" />
      <div class="flex min-w-0 flex-1 flex-col">
        <slot />
      </div>
    </div>
  </div>
</template>
