<script setup lang="ts">
import type { OrderDetails } from '#shared/types/vendor-api'

/** An order's items (options, notes, changed quantities) and what the shop receives. */
const props = defineProps<{ order: OrderDetails }>()

const waiting = computed(() => props.order.money.status === 'waiting')
const hasPackaging = computed(() => Number(props.order.money.packaging) > 0)
</script>

<template>
  <div class="rounded-card border border-line px-4 sm:px-5">
    <ul>
      <li
        v-for="item in order.items"
        :key="item.id"
        class="flex gap-3 border-b border-line py-3.5 sm:gap-4"
        :class="{ 'text-faint': item.quantity === 0 }"
      >
        <span
          class="w-8 shrink-0 font-bold"
          :class="item.quantity === 0 ? 'text-faint' : 'text-ink'"
        >{{ item.quantity }}×</span>
        <span class="min-w-0 flex-1">
          <span
            class="block text-[16px]"
            :class="item.quantity === 0 ? 'text-faint line-through' : 'text-ink'"
          >{{ item.name }}<template v-if="item.size"> · {{ item.size }}</template></span>
          <span
            v-if="item.options.length"
            class="mt-0.5 block text-sm font-semibold text-g-700"
          >With {{ item.options.map(x => `${x.name.toLowerCase()} (${formatAmount(x.price)})`).join(' · ') }}</span>
          <span
            v-if="item.quantity !== item.originalQuantity"
            class="mt-0.5 block text-sm text-soft"
          >{{ item.quantity === 0 ? 'Removed' : `Changed from ${item.originalQuantity}` }}</span>
          <span
            v-if="item.note"
            class="mt-1.5 inline-block rounded-sm bg-warning-bg px-2 py-0.5 text-sm font-semibold text-warning"
          >Note: {{ item.note }}</span>
        </span>
        <span
          class="shrink-0 font-bold"
          :class="item.quantity === 0 ? 'text-faint' : 'text-ink'"
        >{{ formatAmount(item.total) }}</span>
      </li>
    </ul>
    <dl class="text-[15px]">
      <div class="flex justify-between gap-4 border-b border-line py-3 pl-11">
        <dt class="text-soft">
          Items
        </dt>
        <dd class="text-soft">
          {{ formatAmount(order.money.items) }}
        </dd>
      </div>
      <div
        v-if="hasPackaging"
        class="flex justify-between gap-4 border-b border-line py-3 pl-11"
      >
        <dt class="text-soft">
          Packaging
        </dt>
        <dd class="text-soft">
          {{ formatAmount(order.money.packaging) }}
        </dd>
      </div>
      <div class="flex justify-between gap-4 py-3.5 pl-11 text-[17px] font-bold text-ink">
        <dt>{{ waiting ? "You'll receive" : 'You receive' }}</dt>
        <dd>{{ formatAmount(order.money.youReceive) }}</dd>
      </div>
    </dl>
  </div>
</template>
