<script setup lang="ts">
import type { PauseDuration } from '#shared/types/vendor-api'
import type { DayHours } from '~/composables/useShopSettings'

definePageMeta({ layout: 'vendor', vendorTitle: 'Settings' })
useSeoMeta({ title: 'Hours · Settings · Koko Market for Business' })

const shop = useSettingsShop()
const { hours, loading, failed, refresh, saveDays, pause, resume, setPrepMinutes } = useShopHours(shop)
const { show } = useVendorToast()

// ---------- Opening hours: edit a copy, sent on "Save hours" ----------
const days = ref<DayHours[]>([])
/** The shop the form was filled for, so a pause or prep change doesn't undo unsaved edits. */
let filledFor = ''
watch(hours, (h) => {
  const id = shop.value.apiId ?? ''
  if (!h || filledFor === id) return
  days.value = toDayForm(h.days)
  filledFor = id
}, { immediate: true })

const saving = ref(false)
const saveError = ref('')
async function onSave() {
  if (saving.value) return
  saving.value = true
  saveError.value = ''
  const result = await saveDays(days.value)
  saving.value = false
  if (!result.ok) {
    saveError.value = result.message
    return
  }
  days.value = toDayForm(result.hours.days)
  show('Opening hours saved')
}

const status = computed(() => {
  const a = hours.value?.availability
  if (!a) return null
  const tone = a.state === 'open' ? 'success' as const : a.state === 'paused' ? 'warning' as const : 'neutral' as const
  return { tone, text: availabilityText(a) }
})

// ---------- Pause ----------
const isLive = computed(() => shop.value.status === 'live')
const paused = computed(() => hours.value?.availability.state === 'paused')
/** The button waiting for the API. */
const pausing = ref<PauseDuration | 'resume' | null>(null)

async function onPause(duration: PauseDuration) {
  if (pausing.value) return
  pausing.value = duration
  const result = await pause(duration)
  pausing.value = null
  show(result.ok ? `${shop.value.name} is paused` : result.message)
}

async function onResume() {
  if (pausing.value) return
  pausing.value = 'resume'
  const result = await resume()
  pausing.value = null
  show(result.ok ? `${shop.value.name} is taking orders again` : result.message)
}

// ---------- Default prep time: changes straight away ----------
const prepPending = ref<number | null>(null)
const prepMinutes = computed(() => prepPending.value ?? hours.value?.defaultPrepMinutes ?? null)
async function onPrep(minutes: number) {
  if (prepPending.value !== null || minutes === prepMinutes.value) return
  prepPending.value = minutes
  const result = await setPrepMinutes(minutes)
  prepPending.value = null
  show(result.ok ? `Default prep time set to ${result.hours.defaultPrepMinutes} min` : result.message)
}

// Phones show "Pause the shop" first (aside-first): it's the urgent action during a rush.
const th = 'h-11 text-left text-xs font-bold uppercase tracking-[0.03em] text-faint'
const optionClass = 'h-12 rounded-input border border-line bg-surface px-2 text-[15px] font-semibold text-ink transition-colors hover:border-field focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 disabled:cursor-not-allowed disabled:text-faint'
</script>

<template>
  <SettingsShell aside-first>
    <SettingsCard title="Opening hours">
      <template v-if="status">
        <BaseTag
          :tone="status.tone"
          class="mt-2"
        >
          {{ status.text }}
        </BaseTag>
        <p
          v-if="!hours?.configured"
          class="mt-2 text-[15px] leading-[1.5] text-soft"
        >
          Customers can't order until you set your hours.
        </p>
      </template>

      <!-- Loading -->
      <div
        v-if="loading"
        class="mt-4 flex flex-col gap-2.5"
        aria-busy="true"
        aria-label="Loading opening hours"
      >
        <span
          v-for="n in 7"
          :key="n"
          class="block h-14 animate-pulse rounded-input bg-chip"
        />
      </div>

      <!-- Couldn't load -->
      <div
        v-else-if="failed || !hours"
        class="mt-4 flex flex-col items-center gap-3 rounded-input border border-line px-5 py-10 text-center"
        role="alert"
      >
        <p class="text-[17px] font-bold text-ink">
          We couldn't load your opening hours
        </p>
        <p class="text-[15px] text-soft">
          Check your connection and try again.
        </p>
        <BaseButton
          variant="secondary"
          size="sm"
          @click="refresh()"
        >
          Try again
        </BaseButton>
      </div>

      <template v-else>
        <!-- Tablets and up: table -->
        <table class="mt-4 hidden w-full md:table">
          <thead>
            <tr class="border-b border-line">
              <th :class="[th, 'pl-6']">
                Day
              </th>
              <th :class="th">
                Open
              </th>
              <th :class="th">
                Opens
              </th>
              <th :class="[th, 'pl-4']">
                Closes
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="day in days"
              :key="day.day"
              class="h-[80px] border-b border-line last:border-b-0"
              :class="{ 'bg-app': !day.open }"
            >
              <th
                scope="row"
                class="pl-6 text-left text-[16px] font-bold"
                :class="day.open ? 'text-ink' : 'text-faint'"
              >
                {{ day.day }}
              </th>
              <td>
                <BaseSwitch
                  v-model="day.open"
                  :label="`${day.day} open`"
                />
              </td>
              <template v-if="day.open">
                <td class="pr-4">
                  <SettingsTimeInput
                    :id="`opens-${day.day}`"
                    v-model="day.opens"
                    :label="`${day.day} opens`"
                  />
                </td>
                <td class="pl-4 pr-6">
                  <SettingsTimeInput
                    :id="`closes-${day.day}`"
                    v-model="day.closes"
                    :label="`${day.day} closes`"
                  />
                </td>
              </template>
              <td
                v-else
                colspan="2"
                class="text-[15px] text-faint"
              >
                Closed all day
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Phones: one card per day -->
        <ul class="mt-4 flex flex-col gap-2.5 md:hidden">
          <li
            v-for="day in days"
            :key="day.day"
            class="rounded-input border border-line px-4 py-3.5"
            :class="{ 'bg-app': !day.open }"
          >
            <div class="flex items-center justify-between gap-3">
              <span
                class="text-[16px] font-bold"
                :class="day.open ? 'text-ink' : 'text-faint'"
              >{{ day.day }}</span>
              <BaseSwitch
                v-model="day.open"
                :label="`${day.day} open`"
              />
            </div>
            <div
              v-if="day.open"
              class="mt-3 grid grid-cols-2 gap-2.5"
            >
              <div>
                <p class="mb-1 text-xs font-semibold text-soft">
                  Opens
                </p>
                <SettingsTimeInput
                  :id="`m-opens-${day.day}`"
                  v-model="day.opens"
                  :label="`${day.day} opens`"
                />
              </div>
              <div>
                <p class="mb-1 text-xs font-semibold text-soft">
                  Closes
                </p>
                <SettingsTimeInput
                  :id="`m-closes-${day.day}`"
                  v-model="day.closes"
                  :label="`${day.day} closes`"
                />
              </div>
            </div>
            <p
              v-else
              class="mt-1 text-sm text-faint"
            >
              Closed all day
            </p>
          </li>
        </ul>

        <p
          v-if="saveError"
          class="mt-4 rounded-input bg-danger-bg px-4 py-3 text-[15px] text-danger"
          role="alert"
        >
          {{ saveError }}
        </p>

        <SettingsSaveBar
          label="Save hours"
          :loading="saving"
          @save="onSave"
        />
      </template>
    </SettingsCard>

    <template #aside>
      <template v-if="hours">
        <SettingsCard
          title="Pause the shop"
          description="Too busy or out of gas? Pause and customers can't order until you're back. Orders you've already accepted still need to go out."
        >
          <template v-if="paused">
            <div class="mt-4 flex items-center gap-3 rounded-input bg-warning-bg px-4 py-3.5 text-warning">
              <IconPauseCircle class="shrink-0" />
              <span class="text-[15px] font-semibold">{{ availabilityText(hours.availability) }}</span>
            </div>
            <BaseButton
              variant="light"
              block
              class="mt-3"
              :loading="pausing === 'resume'"
              @click="onResume"
            >
              Turn back on
            </BaseButton>
          </template>
          <template v-else>
            <div class="mt-4 grid grid-cols-3 gap-2">
              <button
                v-for="option in PAUSE_OPTIONS"
                :key="option.value"
                type="button"
                :class="optionClass"
                :disabled="!isLive || pausing !== null"
                :aria-busy="pausing === option.value"
                @click="onPause(option.value)"
              >
                {{ pausing === option.value ? 'Pausing…' : option.label }}
              </button>
            </div>
            <button
              type="button"
              :class="[optionClass, 'mt-2.5 w-full']"
              :disabled="!isLive || pausing !== null"
              :aria-busy="pausing === 'rest_of_today'"
              @click="onPause('rest_of_today')"
            >
              {{ pausing === 'rest_of_today' ? 'Pausing…' : 'Rest of today' }}
            </button>
            <button
              type="button"
              class="mt-2.5 flex h-12 w-full items-center justify-center gap-2 rounded-input border border-danger-solid/30 bg-danger-bg text-[15px] font-bold text-danger transition-colors hover:border-danger-solid/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger-solid disabled:cursor-not-allowed disabled:opacity-60"
              :disabled="!isLive || pausing !== null"
              :aria-busy="pausing === 'until_resumed'"
              @click="onPause('until_resumed')"
            >
              <IconPauseCircle :size="18" />
              {{ pausing === 'until_resumed' ? 'Pausing…' : 'Pause until I turn it back on' }}
            </button>
            <p
              v-if="!isLive"
              class="mt-3 text-sm text-soft"
            >
              You can pause once this shop is live.
            </p>
          </template>
        </SettingsCard>

        <SettingsCard
          title="Default prep time"
          description="For items without their own prep time, like groceries. Each order's ready time is suggested from its items."
        >
          <div
            class="mt-4 grid grid-cols-4 gap-2"
            role="radiogroup"
            aria-label="Default prep time"
          >
            <button
              v-for="minutes in PREP_TIMES"
              :key="minutes"
              type="button"
              role="radio"
              :aria-checked="prepMinutes === minutes"
              class="h-12 rounded-input border text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
              :class="prepMinutes === minutes ? 'border-g-500 bg-g-25 text-g-700' : 'border-line bg-surface text-ink hover:border-field'"
              @click="onPrep(minutes)"
            >
              {{ minutes }} min
            </button>
          </div>
        </SettingsCard>
      </template>
      <template v-else-if="loading">
        <span
          v-for="n in 2"
          :key="n"
          class="block h-[220px] animate-pulse rounded-card bg-chip"
          aria-hidden="true"
        />
      </template>
    </template>
  </SettingsShell>
</template>
