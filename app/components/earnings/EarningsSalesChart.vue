<script setup lang="ts">
/**
 * "Sales, last 14 days" bar chart, one bar per day of the range (up to 90). Plain HTML bars (no chart library).
 * Hover, focus or tap a bar to see that day's amount; each bar is labelled for screen readers.
 */
const props = defineProps<{ title: string, days: { label: string, long: string, amount: number, text: string, today: boolean }[] }>()

const max = computed(() => Math.max(1, ...props.days.map(d => d.amount)))
const active = ref<number | null>(null)
const shown = computed(() => props.days[active.value ?? props.days.length - 1])
/** Bar height as a share of the plot (0–100), drawn with SVG attributes (no inline styles). */
const barHeight = (amount: number) => Math.max((amount / max.value) * 100, 2)
/** Long ranges label every few days so the dates stay readable. */
const every = computed(() => Math.max(1, Math.ceil(props.days.length / 14)))
const showLabel = (i: number) => (props.days.length - 1 - i) % every.value === 0
</script>

<template>
  <section
    class="rounded-card border border-line bg-surface p-5 sm:p-6"
    aria-labelledby="sales-title"
  >
    <div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h2
        id="sales-title"
        class="text-lg font-bold leading-[1.3] text-ink"
      >
        {{ title }}
      </h2>
      <p class="text-sm text-soft sm:text-[15px]">
        Your prices + packaging
      </p>
    </div>

    <!-- Selected day (hover / tap) -->
    <p
      class="mt-2 text-sm text-soft"
      aria-live="polite"
    >
      <template v-if="shown">
        {{ shown.today ? 'Today' : shown.long }} · <strong class="font-bold text-ink">{{ shown.text }}</strong>
      </template>
    </p>

    <ol
      class="mt-3 flex h-[200px] sm:h-[300px]"
      :class="days.length > 31 ? 'gap-px' : days.length > 14 ? 'gap-0.5 sm:gap-1' : 'gap-1 sm:gap-2 lg:gap-3'"
      @mouseleave="active = null"
    >
      <li
        v-for="(day, i) in days"
        :key="i"
        class="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
      >
        <!-- The whole column is the button: an easy tap target on phones. -->
        <button
          type="button"
          class="group relative min-h-0 w-full flex-1 rounded-t-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 focus-visible:ring-offset-2"
          :aria-label="`${day.today ? 'Today' : day.long}: ${day.text}`"
          :aria-pressed="active === i"
          @mouseenter="active = i"
          @focus="active = i"
          @click="active = i"
        >
          <svg
            class="absolute inset-0 size-full"
            viewBox="0 0 10 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <rect
              x="0"
              :y="100 - barHeight(day.amount)"
              width="10"
              :height="barHeight(day.amount)"
              rx="1.2"
              class="transition-colors duration-200"
              :class="day.today ? 'fill-g-500' : active === i ? 'fill-g-300' : 'fill-g-100 group-hover:fill-g-300'"
            />
          </svg>
        </button>
        <span
          class="h-3 whitespace-nowrap text-[11px] leading-none sm:h-3.5 sm:text-sm"
          :class="day.today ? 'font-bold text-ink' : 'text-soft'"
          aria-hidden="true"
        >{{ showLabel(i) ? day.label : '' }}</span>
      </li>
    </ol>
  </section>
</template>
