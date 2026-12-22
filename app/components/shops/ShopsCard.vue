<script setup lang="ts">
import type { VendorShop } from '~/composables/useVendorAccount'
import type { ShopApiStatus } from '#shared/types/vendor-api'

/** Shop on the Shops page: cover + logo, then today's summary (live) or set-up progress. */
const props = defineProps<{ shop: VendorShop }>()
const emit = defineEmits<{ open: [], edit: [] }>()

// Set-up progress as the API counts it (GET /vendor/shops), else from the set-up tasks.
const { summary: progress } = useShopSetup(() => props.shop)
const live = computed(() => props.shop.status === 'live')

/** Tag from the API's shop status; sample shops (no apiStatus) go by their own status. */
const TAGS: Record<ShopApiStatus, { label: string, tone: 'success' | 'warning' | 'danger' }> = {
  pending_review: { label: 'In review', tone: 'warning' },
  setup_pending: { label: 'Setting up', tone: 'warning' },
  live: { label: 'Live', tone: 'success' },
  rejected: { label: 'Not approved', tone: 'danger' },
}
const tag = computed(() => TAGS[props.shop.apiStatus ?? (live.value ? 'live' : 'setup_pending')])

/** "Kilimani · Opposite Yaya Centre", or whichever of the two is known. */
const address = computed(() => [props.shop.area, props.shop.landmark].filter(Boolean).join(' · '))

// Real shops: menu and payout from GET /vendor/shops; sales have no API yet, so "—".
const figures = computed(() => {
  const { apiId, progress: known, setup, today, payout } = props.shop
  if (apiId && !known) return { menu: '—', today: '—', payout: '—', timing: '—' }
  return {
    menu: `${setup.menuItemCount} ${setup.menuItemCount === 1 ? 'item' : 'items'}`,
    today: apiId ? '—' : formatKsh(today.sales),
    payout: `${payout.method} · ${payout.currency}`,
    timing: PAYOUT_FREQUENCIES.find(f => f.value === payout.frequency)?.title ?? '—',
  }
})
</script>

<template>
  <li class="flex flex-col overflow-hidden rounded-card border border-line bg-surface">
    <!-- Cover, logo and status -->
    <div class="relative h-[108px] shrink-0 bg-g-100">
      <BaseCoverImage
        :src="shop.coverUrl"
        :width="600"
        :height="108"
      />
      <BaseTag
        :tone="tag.tone"
        class="absolute right-4 top-4"
      >
        <IconCheck
          v-if="tag.tone === 'success'"
          :size="11"
        />
        {{ tag.label }}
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
      <p
        v-if="address"
        class="mt-1 flex items-start gap-1.5 text-sm text-soft sm:text-[15px]"
      >
        <IconMapPin
          :size="16"
          class="mt-0.5 shrink-0"
        />
        {{ address }}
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
              {{ figures.menu }}
            </dd>
          </div>
          <div>
            <dt class="text-caption text-soft">
              Today
            </dt>
            <dd class="mt-0.5 font-bold text-ink">
              {{ figures.today }}
            </dd>
          </div>
          <div>
            <dt class="text-caption text-soft">
              Payout
            </dt>
            <dd class="mt-0.5 truncate font-bold text-ink">
              {{ figures.payout }}
            </dd>
          </div>
          <div>
            <dt class="text-caption text-soft">
              Timing
            </dt>
            <dd class="mt-0.5 font-bold text-ink">
              {{ figures.timing }}
            </dd>
          </div>
        </dl>

        <template v-else>
          <div class="flex items-center gap-4">
            <BaseProgress
              :value="progress.done"
              :max="progress.total"
              size="md"
              :label="`${shop.name} set-up progress`"
              class="flex-1"
            />
            <span class="whitespace-nowrap text-[15px] font-bold text-g-700">{{ progress.done }} of {{ progress.total }} done</span>
          </div>
          <p
            v-if="progress.next"
            class="mt-2.5 text-sm text-soft"
          >
            {{ progress.next }}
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
