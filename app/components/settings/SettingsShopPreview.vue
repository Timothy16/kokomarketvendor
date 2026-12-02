<script setup lang="ts">
/** "Your shop page in the app": how customers see the shop. Updates live from the profile form. */
const props = defineProps<{
  name: string
  cuisine: string
  landmark: string
  closesToday: string
  coverUrl: string
  logoUrl: string
  prepMinutes: number
  pickupOn: boolean
}>()

const cover = useImageFallback(() => props.coverUrl)
const coverRef = cover.imageRef
const line = computed(() => [
  props.cuisine,
  props.landmark.split(',')[0]?.trim(),
  props.closesToday ? `Open till ${props.closesToday}` : 'Closed today',
].filter(Boolean).join(' · '))
// Ready time = prep time plus the ride (about 20–30 minutes).
const time = computed(() => `${props.prepMinutes + 20}–${props.prepMinutes + 30} min`)
</script>

<template>
  <SettingsCard title="Your shop page in the app">
    <div class="relative mt-4 h-[110px] overflow-hidden rounded-input bg-g-100">
      <NuxtImg
        v-if="coverUrl && !coverUrl.startsWith('blob:') && !cover.failed.value"
        ref="coverRef"
        :src="coverUrl"
        alt=""
        width="370"
        height="110"
        densities="x1 x2"
        fit="cover"
        class="size-full object-cover"
        @error="cover.onError"
      />
      <span
        v-else
        class="grid size-full place-items-center text-g-500"
        aria-hidden="true"
      ><IconStore :size="26" /></span>
    </div>
    <span class="relative -mt-7 ml-3 inline-block rounded-full bg-surface p-1">
      <BaseBrandMark
        :name="name || 'Shop'"
        :src="logoUrl"
        shape="circle"
        size="lg"
      />
    </span>
    <p class="mt-1 text-xl font-bold leading-[1.3] tracking-[-0.01em] text-ink">
      {{ name || 'Your shop name' }}
    </p>
    <p class="mt-0.5 text-[15px] text-soft">
      {{ line }}
    </p>
    <dl class="mt-4 grid grid-cols-3 divide-x divide-line rounded-input border border-line text-center">
      <div class="px-2 py-3">
        <dt class="text-sm text-soft">
          Delivery
        </dt>
        <dd class="mt-0.5 whitespace-nowrap text-[15px] font-bold text-ink sm:text-[17px] xl:text-base">
          {{ formatKsh(DELIVERY_FEE) }}
        </dd>
      </div>
      <div class="px-2 py-3">
        <dt class="text-sm text-soft">
          Time
        </dt>
        <dd class="mt-0.5 whitespace-nowrap text-[15px] font-bold text-ink sm:text-[17px] xl:text-base">
          {{ time }}
        </dd>
      </div>
      <div class="px-2 py-3">
        <dt class="text-sm text-soft">
          Pickup
        </dt>
        <dd class="mt-0.5 whitespace-nowrap text-[15px] font-bold text-ink sm:text-[17px] xl:text-base">
          {{ pickupOn ? 'Yes' : 'No' }}
        </dd>
      </div>
    </dl>
    <p class="mt-3.5 flex items-start gap-2 text-sm leading-[1.5] text-soft">
      <IconInfo
        :size="16"
        class="mt-0.5 shrink-0"
      />
      Delivery fee is set by Koko Market. Time is your prep time plus the ride.
    </p>
  </SettingsCard>
</template>
