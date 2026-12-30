<script setup lang="ts">
import type { RangePreset } from '~/composables/useEarnings'

/** "Last 14 days ▾": the dates both Earnings tabs show. Presets apply straight away; Custom needs Apply. */
const { preset, range, label, pick, today } = useEarningsRange()

const customOpen = ref(preset.value === 'custom')
const from = ref('')
const to = ref('')
const error = ref('')

function openCustom() {
  customOpen.value = true
  from.value = range.value.from
  to.value = range.value.to
  error.value = ''
}

function choose(value: RangePreset, close: (returnFocus?: boolean) => void) {
  customOpen.value = false
  pick(value)
  close(true)
}

function apply(close: (returnFocus?: boolean) => void) {
  error.value = rangeError(from.value, to.value)
  if (error.value) return
  pick('custom', { from: from.value, to: to.value })
  close(true)
}

const item = 'flex h-11 w-full items-center gap-2 rounded-sm px-3 text-left text-[15px] font-semibold hover:bg-g-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500'
</script>

<template>
  <BasePopover
    align="right"
    :label="`Dates: ${label}`"
    class="w-auto"
  >
    <template #trigger>
      <span class="flex h-[42px] items-center gap-2 whitespace-nowrap rounded-input border-[1.5px] border-field bg-surface px-3 text-[15px] font-semibold text-ink sm:h-12 sm:px-4">
        <IconCalendar :size="17" />
        {{ label }}
        <IconChevronDown
          :size="16"
          class="text-soft"
        />
      </span>
    </template>

    <template #default="{ close }">
      <div class="w-[min(300px,calc(100vw-40px))]">
        <ul aria-label="Dates">
          <li
            v-for="p in RANGE_PRESETS"
            :key="p.value"
          >
            <button
              type="button"
              :class="[item, preset === p.value ? 'text-g-700' : 'text-ink']"
              :aria-pressed="preset === p.value"
              @click="choose(p.value, close)"
            >
              {{ p.label }}
              <IconCheck
                v-if="preset === p.value"
                class="ml-auto text-g-500"
              />
            </button>
          </li>
          <li>
            <button
              type="button"
              :class="[item, preset === 'custom' ? 'text-g-700' : 'text-ink']"
              :aria-pressed="preset === 'custom'"
              :aria-expanded="customOpen"
              @click="openCustom"
            >
              Custom dates
              <IconCheck
                v-if="preset === 'custom'"
                class="ml-auto text-g-500"
              />
            </button>
          </li>
        </ul>

        <form
          v-if="customOpen"
          class="mt-1 border-t border-line px-1.5 pb-1.5 pt-3"
          novalidate
          @submit.prevent="apply(close)"
        >
          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label
                for="earnings-from"
                class="mb-[7px] block text-label text-ink"
              >From</label>
              <input
                id="earnings-from"
                v-model="from"
                type="date"
                :max="to || today"
                class="h-12 w-full min-w-0 rounded-input border border-field bg-surface px-2.5 text-[15px] text-ink outline-none focus:border-[1.5px] focus:border-g-500 focus:shadow-focus"
                @input="error = ''"
              >
            </div>
            <div>
              <label
                for="earnings-to"
                class="mb-[7px] block text-label text-ink"
              >To</label>
              <input
                id="earnings-to"
                v-model="to"
                type="date"
                :min="from || undefined"
                :max="today"
                class="h-12 w-full min-w-0 rounded-input border border-field bg-surface px-2.5 text-[15px] text-ink outline-none focus:border-[1.5px] focus:border-g-500 focus:shadow-focus"
                @input="error = ''"
              >
            </div>
          </div>
          <p
            v-if="error"
            class="mt-2 text-caption text-danger"
            role="alert"
          >
            {{ error }}
          </p>
          <p
            v-else
            class="mt-2 text-caption text-soft"
          >
            Up to {{ MAX_RANGE_DAYS }} days.
          </p>
          <BaseButton
            type="submit"
            size="sm"
            block
            class="mt-3"
          >
            Apply
          </BaseButton>
        </form>
      </div>
    </template>
  </BasePopover>
</template>
