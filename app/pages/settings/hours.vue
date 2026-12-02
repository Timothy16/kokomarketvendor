<script setup lang="ts">
import { PAUSE_OPTIONS } from '~/composables/useShopSettings'

definePageMeta({ layout: 'vendor', vendorTitle: 'Settings' })
useSeoMeta({ title: 'Hours · Settings · Koko Market for Business' })

const shop = useSettingsShop()
const { settings } = useShopSettings(shop)
const { pauseShop, resumeShop } = useVendorAccount()
const { pending, save } = useSettingsSave()
const { show } = useVendorToast()

// Edit a copy; saved on "Save hours".
const copyHours = () => settings.value.hours.map(d => ({ ...d }))
const hours = ref(copyHours())
watch(() => shop.value.id, () => (hours.value = copyHours()))

function onSave() {
  save('Opening hours saved', () => (settings.value.hours = hours.value.map(d => ({ ...d }))))
}

const isLive = computed(() => shop.value.status === 'live')
const pausedLabel = computed(() => {
  const until = shop.value.pausedUntil
  if (!until) return ''
  if (until === 'manual') return 'Paused until you turn it back on'
  const time = new Date(until).toLocaleTimeString('en-US', { timeZone: NAIROBI_TIME_ZONE, hour: 'numeric', minute: '2-digit' })
  return `Paused until ${time}`
})

function pause(length: number | 'today' | 'manual') {
  pauseShop(shop.value.id, length)
  show(`${shop.value.name} is paused`)
}

function resume() {
  resumeShop(shop.value.id)
  show(`${shop.value.name} is taking orders again`)
}

function setPrep(minutes: number) {
  settings.value.prepMinutes = minutes
  show(`Default prep time set to ${minutes} min`)
}

// Phones show "Pause the shop" first (aside-first): it's the urgent action during a rush.
const th = 'h-11 text-left text-xs font-bold uppercase tracking-[0.03em] text-faint'
const optionClass = 'h-12 rounded-input border border-line bg-surface px-3 text-[15px] font-semibold text-ink transition-colors hover:border-field focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 disabled:cursor-not-allowed disabled:text-faint'
</script>

<template>
  <SettingsShell aside-first>
    <SettingsCard title="Opening hours">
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
            v-for="day in hours"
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
          v-for="day in hours"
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

      <SettingsSaveBar
        label="Save hours"
        :loading="pending"
        @save="onSave"
      />
    </SettingsCard>

    <template #aside>
      <SettingsCard
        title="Pause the shop"
        description="Too busy or out of gas? Pause and customers can't order until you're back. Orders you've already accepted still need to go out."
      >
        <template v-if="shop.pausedUntil">
          <div class="mt-4 flex items-center gap-3 rounded-input bg-warning-bg px-4 py-3.5 text-warning">
            <IconPauseCircle class="shrink-0" />
            <span class="text-[15px] font-semibold">{{ pausedLabel }}</span>
          </div>
          <BaseButton
            variant="light"
            block
            class="mt-3"
            @click="resume"
          >
            Turn back on
          </BaseButton>
        </template>
        <template v-else>
          <div class="mt-4 grid grid-cols-2 gap-2.5">
            <button
              v-for="option in PAUSE_OPTIONS"
              :key="option.label"
              type="button"
              :class="optionClass"
              :disabled="!isLive"
              @click="pause(option.value)"
            >
              {{ option.label }}
            </button>
          </div>
          <button
            type="button"
            class="mt-2.5 flex h-12 w-full items-center justify-center gap-2 rounded-input border border-danger-solid/30 bg-danger-bg text-[15px] font-bold text-danger transition-colors hover:border-danger-solid/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger-solid disabled:cursor-not-allowed disabled:opacity-60"
            :disabled="!isLive"
            @click="pause('manual')"
          >
            <IconPauseCircle :size="18" />
            Pause until I turn it back on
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
            :aria-checked="settings.prepMinutes === minutes"
            class="h-12 rounded-input border text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            :class="settings.prepMinutes === minutes ? 'border-g-500 bg-g-25 text-g-700' : 'border-line bg-surface text-ink hover:border-field'"
            @click="setPrep(minutes)"
          >
            {{ minutes }} min
          </button>
        </div>
      </SettingsCard>
    </template>
  </SettingsShell>
</template>
