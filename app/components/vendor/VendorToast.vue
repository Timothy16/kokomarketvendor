<script setup lang="ts">
const { message } = useVendorToast()
</script>

<!-- Above the bottom nav on phones, bottom-centre on desktop. Announced politely to screen readers. -->
<template>
  <div
    class="pointer-events-none fixed inset-x-4 bottom-[calc(80px+16px+env(safe-area-inset-bottom))] z-40 flex justify-center lg:bottom-8"
    role="status"
    aria-live="polite"
  >
    <p
      class="max-w-sm rounded-input bg-ink px-4 py-3 text-center text-sm font-semibold text-white shadow-auth-card transition-[opacity,transform] duration-300 ease-out-expo"
      :class="message ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'"
    >
      {{ message || ' ' }}
    </p>
  </div>
</template>
