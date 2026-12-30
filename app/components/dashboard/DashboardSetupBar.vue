<script setup lang="ts">
import type { VendorShop } from '~/composables/useVendorAccount'

/** "Finish setting up {shop}" bar above the Overview numbers, for shops that aren't live yet. */
const props = withDefaults(defineProps<{ shop: VendorShop, primary?: boolean }>(), { primary: true })
// Progress from GET /vendor/shops, like the Shops page card.
const { summary } = useShopSetup(() => props.shop)
</script>

<template>
  <section
    class="flex flex-col gap-4 rounded-card border border-line bg-surface p-4 sm:flex-row sm:items-center sm:gap-5 sm:px-5"
    :aria-label="`Finish setting up ${shop.name}`"
  >
    <div class="flex min-w-0 flex-1 items-center gap-3.5">
      <BaseBrandMark
        :name="shop.name"
        :src="shop.logoUrl"
        shape="circle"
        size="md"
      />
      <div class="min-w-0 flex-1">
        <p class="flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] font-bold leading-[1.3] text-ink">
          Finish setting up {{ shop.name }}
          <BaseTag tone="warning">
            Setting up
          </BaseTag>
        </p>
        <div
          v-if="summary"
          class="mt-2 flex items-center gap-3"
        >
          <BaseProgress
            :value="summary.done"
            :max="summary.total"
            size="md"
            :label="`${shop.name} set-up progress`"
            class="max-w-60 flex-1"
          />
          <span class="whitespace-nowrap text-sm font-bold text-g-700">{{ summary.done }} of {{ summary.total }} done</span>
        </div>
        <p
          v-if="summary?.next"
          class="mt-1.5 text-caption text-soft"
        >
          {{ summary.next }}
        </p>
      </div>
    </div>
    <BaseButton
      :to="`/shops/${shop.id}/setup`"
      :variant="primary ? 'primary' : 'light'"
      size="sm"
      class="shrink-0 sm:h-[42px] sm:rounded-input"
    >
      Continue set-up
    </BaseButton>
  </section>
</template>
