<script setup lang="ts">
import type { VendorShop } from '~/composables/useVendorAccount'

/** Shop on the Shops page: cover + logo, then today's summary (live) or set-up progress. */
const props = defineProps<{ shop: VendorShop }>()
const emit = defineEmits<{ open: [], edit: [] }>()

const { doneCount, totalCount, firstOpen } = useShopSetup(() => props.shop)
const cover = useImageFallback(() => props.shop.coverUrl)
const live = computed(() => props.shop.status === 'live')
const frequency = computed(() => PAYOUT_FREQUENCIES.find(f => f.value === props.shop.payout.frequency)?.title ?? '')
const coverRef = cover.imageRef
</script>

<template>
  <li class="flex flex-col overflow-hidden rounded-card border border-line bg-surface">
    <!-- Cover, logo and status -->
    <div class="relative h-[108px] shrink-0 bg-g-100">
      <!-- Uploaded previews are blob: URLs, which @nuxt/image can't process: plain img for those. -->
      <img
        v-if="shop.coverUrl.startsWith('blob:')"
        :src="shop.coverUrl"
        alt=""
        class="size-full object-cover"
      >
      <NuxtImg
        v-else-if="shop.coverUrl && !cover.failed.value"
        ref="coverRef"
        :src="shop.coverUrl"
        alt=""
        width="600"
        height="108"
        densities="x1 x2"
        fit="cover"
        class="size-full object-cover"
        @error="cover.onError"
      />
      <span
        v-else
        class="grid size-full place-items-center text-g-500"
        aria-hidden="true"
      >
        <IconStore :size="28" />
      </span>
      <BaseTag
        :tone="live ? 'success' : 'warning'"
        class="absolute right-4 top-4"
      >
        <IconCheck
          v-if="live"
          :size="11"
        />
        {{ live ? 'Live' : 'Setting up' }}
      </BaseTag>
      <span class="absolute -bottom-6 left-5 rounded-full bg-surface p-1 sm:left-6">
        <BaseBrandMark
          :name="shop.name"
          :src="shop.logoUrl"
          shape="circle"
          size="lg"
        />
      </span>
    </div>

    <div class="flex flex-1 flex-col px-5 pb-5 pt-9 sm:px-6 sm:pb-6">
      <h2 class="text-lg font-bold leading-[1.3] tracking-[-0.01em] text-ink sm:text-xl">
        {{ shop.name }}
      </h2>
      <p class="mt-1 flex items-start gap-1.5 text-sm text-soft sm:text-[15px]">
        <IconMapPin
          :size="16"
          class="mt-0.5 shrink-0"
        />
        {{ shop.landmark }}
      </p>

      <div class="mt-4 border-t border-line pt-4">
        <dl
          v-if="live"
          class="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4"
        >
          <div>
            <dt class="text-caption text-soft">
              Menu
            </dt>
            <dd class="mt-0.5 font-bold text-ink">
              {{ shop.setup.menuItemCount }} items
            </dd>
          </div>
          <div>
            <dt class="text-caption text-soft">
              Today
            </dt>
            <dd class="mt-0.5 font-bold text-ink">
              {{ formatKsh(shop.today.sales) }}
            </dd>
          </div>
          <div>
            <dt class="text-caption text-soft">
              Payout
            </dt>
            <dd class="mt-0.5 truncate font-bold text-ink">
              {{ shop.payout.method }} · {{ shop.payout.currency }}
            </dd>
          </div>
          <div>
            <dt class="text-caption text-soft">
              Timing
            </dt>
            <dd class="mt-0.5 font-bold text-ink">
              {{ frequency }}
            </dd>
          </div>
        </dl>

        <template v-else>
          <div class="flex items-center gap-4">
            <BaseProgress
              :value="doneCount"
              :max="totalCount"
              size="md"
              :label="`${shop.name} set-up progress`"
              class="flex-1"
            />
            <span class="whitespace-nowrap text-[15px] font-bold text-g-700">{{ doneCount }} of {{ totalCount }} done</span>
          </div>
          <p
            v-if="firstOpen"
            class="mt-2.5 text-sm text-soft"
          >
            {{ firstOpen.nextText }}
          </p>
        </template>
      </div>

      <div class="mt-auto flex flex-wrap gap-3 pt-5">
        <BaseButton
          v-if="live"
          variant="light"
          size="md"
          @click="emit('open')"
        >
          Open shop<span class="sr-only">: {{ shop.name }}</span>
        </BaseButton>
        <BaseButton
          v-else
          :to="`/shops/${shop.id}/setup`"
          size="md"
        >
          Continue set-up<span class="sr-only">: {{ shop.name }}</span>
        </BaseButton>
        <BaseButton
          variant="secondary"
          size="md"
          @click="emit('edit')"
        >
          Edit details<span class="sr-only">: {{ shop.name }}</span>
        </BaseButton>
      </div>
    </div>
  </li>
</template>
