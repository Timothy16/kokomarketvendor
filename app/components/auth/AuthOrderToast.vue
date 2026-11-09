<script setup lang="ts">
const orders = [
  { id: 'KM-20481', amount: '2,200' },
  { id: 'KM-20482', amount: '3,450' },
  { id: 'KM-20483', amount: '1,800' },
  { id: 'KM-20484', amount: '5,600' },
] as const

const { current, tick } = useOrderTicker(orders)
</script>

<template>
  <!-- Illustration of WhatsApp order notifications; not interactive. -->
  <figure
    class="flex w-[400px] max-w-full items-center gap-3.5 rounded-card bg-surface px-[18px] py-4 shadow-auth"
    aria-label="Example: new order notifications arriving on WhatsApp"
  >
    <NuxtImg
      src="/images/whatsapp.png"
      alt=""
      width="44"
      height="44"
      class="size-11 shrink-0 rounded-[13px] object-cover"
    />
    <figcaption
      class="min-w-0 flex-1"
      aria-hidden="true"
    >
      <span class="flex items-center gap-1.5 text-[11.5px] leading-[normal] text-soft">
        <span class="relative inline-flex size-1.5">
          <span
            v-if="tick > 0"
            :key="tick"
            class="absolute inset-0 rounded-full bg-pay-whatsapp motion-safe:animate-ping-once"
          />
          <span class="relative size-1.5 rounded-full bg-pay-whatsapp" />
        </span>
        WhatsApp · just now
      </span>
      <Transition
        mode="out-in"
        enter-active-class="transition duration-300 ease-out-expo motion-reduce:transition-none"
        enter-from-class="translate-y-2 opacity-0"
        leave-active-class="transition duration-200 ease-in motion-reduce:transition-none"
        leave-to-class="-translate-y-2 opacity-0"
      >
        <span
          :key="current.id"
          class="mt-px block text-[14.5px] font-bold leading-[normal] text-ink"
        >
          New order {{ current.id }} · KSh&nbsp;{{ current.amount }}
        </span>
      </Transition>
    </figcaption>
    <span
      class="inline-flex h-7 shrink-0 items-center rounded-[8px] bg-g-50 px-2.5 text-xs font-bold leading-[normal] text-g-700"
      aria-hidden="true"
    >Accept</span>
  </figure>
</template>
