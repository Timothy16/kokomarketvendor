<script setup lang="ts">
withDefaults(
  defineProps<{
    prompt?: string
    linkLabel: string
    linkShortLabel?: string
    to: string
  }>(),
  { prompt: '', linkShortLabel: '' },
)
</script>

<template>
  <header
    class="flex items-center justify-between gap-4 px-5 pb-2 pt-[max(16px,env(safe-area-inset-top))] md:px-10 md:pt-8 lg:justify-end lg:px-20 lg:pb-0 lg:pt-10"
  >
    <NuxtLink
      to="/login"
      class="rounded-input focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 focus-visible:ring-offset-4 lg:hidden"
      aria-label="Koko Market for Business, home"
    >
      <AuthLogo tone="light" />
    </NuxtLink>
    <p class="text-sm leading-[normal] text-soft">
      <span
        v-if="prompt"
        class="hidden md:inline"
      >{{ prompt }}&nbsp; </span>
      <NuxtLink
        :to="to"
        class="-m-2 inline-block rounded-sm p-2 font-bold text-g-700 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
      >
        <span
          v-if="linkShortLabel"
          class="md:hidden"
        >{{ linkShortLabel }}</span>
        <span :class="{ 'hidden md:inline': linkShortLabel }">{{ linkLabel }}</span>
      </NuxtLink>
    </p>
  </header>
</template>
