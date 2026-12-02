<script setup lang="ts">
definePageMeta({ layout: 'vendor', vendorTitle: 'Settings' })
useSeoMeta({ title: 'Order alerts · Settings · Koko Market for Business' })

const shop = useSettingsShop()
const { settings } = useShopSettings(shop)
const { show, comingSoon } = useVendorToast()

// Switches apply straight away (on screen only). TODO: connect API.
function setChannel(staffId: string, channel: 'whatsapp' | 'sms', value: boolean) {
  const staff = settings.value.staff.find(s => s.id === staffId)
  if (!staff) return
  staff[channel] = value
  show(`${channel === 'whatsapp' ? 'WhatsApp' : 'SMS'} alerts ${value ? 'on' : 'off'} for ${staff.name}`)
}

const STEPS = [
  'Add a staff number here.',
  'They get an SMS with a link to the Koko Market WhatsApp.',
  'They send “Hi” once. That turns alerts on.',
  'New orders arrive with Accept and Decline buttons. Accept uses the suggested ready time.',
  'Tapping a button updates your orders board and the customer\'s app.',
]

const linkClass = 'shrink-0 rounded-sm text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500'
</script>

<template>
  <SettingsShell>
    <ul
      class="flex flex-col gap-3 sm:gap-4"
      aria-label="Who gets new orders"
    >
      <li
        v-for="staff in settings.staff"
        :key="staff.id"
        class="rounded-card border p-4 sm:p-5"
        :class="staff.status === 'waiting' ? 'border-warning-solid/40 bg-row-highlight' : 'border-line bg-surface'"
      >
        <div class="flex items-start gap-3.5">
          <NuxtImg
            src="/images/whatsapp.png"
            alt=""
            width="44"
            height="44"
            densities="x1 x2"
            class="size-10 shrink-0 sm:size-11"
          />
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <p
                :id="`staff-${staff.id}`"
                class="text-[16px] font-bold leading-[1.3] text-ink sm:text-[17px]"
              >
                {{ staff.name }} · {{ staff.role }}
              </p>
              <BaseTag :tone="staff.status === 'connected' ? 'success' : 'warning'">
                {{ staff.status === 'connected' ? 'Connected' : 'Waiting for “Hi”' }}
              </BaseTag>
            </div>
            <p class="mt-1 text-sm leading-[1.5] text-soft sm:text-[15px]">
              {{ staff.phone }}<template v-if="staff.status === 'waiting'">
                · SMS works now. WhatsApp starts once {{ staff.name }} sends “Hi”.
              </template>
            </p>
          </div>
          <button
            type="button"
            :class="[linkClass, 'hidden sm:block']"
            @click="comingSoon(staff.status === 'waiting' ? 'Resend invite' : 'Edit staff number')"
          >
            {{ staff.status === 'waiting' ? 'Resend invite' : 'Edit' }}
            <span class="sr-only"> for {{ staff.name }}</span>
          </button>
        </div>
        <div class="mt-4 flex flex-wrap items-center gap-x-7 gap-y-3 sm:ml-[58px]">
          <span class="flex items-center gap-3">
            <BaseSwitch
              :model-value="staff.whatsapp"
              :label="`WhatsApp alerts for ${staff.name}`"
              @update:model-value="setChannel(staff.id, 'whatsapp', $event)"
            />
            <span
              class="text-[16px] font-semibold text-ink"
              aria-hidden="true"
            >WhatsApp</span>
          </span>
          <span class="flex items-center gap-3">
            <BaseSwitch
              :model-value="staff.sms"
              :label="`SMS alerts for ${staff.name}`"
              @update:model-value="setChannel(staff.id, 'sms', $event)"
            />
            <span
              class="text-[16px] font-semibold text-ink"
              aria-hidden="true"
            >SMS</span>
          </span>
          <!-- Phones: the action sits here so the text keeps the full width. -->
          <button
            type="button"
            :class="[linkClass, 'ml-auto sm:hidden']"
            @click="comingSoon(staff.status === 'waiting' ? 'Resend invite' : 'Edit staff number')"
          >
            {{ staff.status === 'waiting' ? 'Resend invite' : 'Edit' }}
            <span class="sr-only"> for {{ staff.name }}</span>
          </button>
        </div>
      </li>

      <li class="rounded-card border border-line bg-surface p-4 sm:p-5">
        <div class="flex items-start gap-3.5">
          <span class="grid size-10 shrink-0 place-items-center rounded-full bg-neutral text-white sm:size-11">
            <IconMail />
          </span>
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <p class="text-[16px] font-bold leading-[1.3] text-ink sm:text-[17px]">
                Email
              </p>
              <BaseTag :tone="settings.email.on ? 'brand' : 'neutral'">
                {{ settings.email.on ? 'On' : 'Off' }}
              </BaseTag>
            </div>
            <p class="mt-1 break-words text-sm leading-[1.5] text-soft sm:text-[15px]">
              {{ settings.email.address || 'No email yet' }} · a copy of every order
            </p>
          </div>
          <button
            type="button"
            :class="linkClass"
            @click="comingSoon('Edit email')"
          >
            Edit<span class="sr-only"> email alerts</span>
          </button>
        </div>
      </li>
    </ul>

    <p class="flex items-start gap-2 text-sm leading-[1.5] text-soft sm:text-[15px]">
      <IconInfo
        :size="16"
        class="mt-0.5 shrink-0"
      />
      Up to 2 staff numbers per shop. Both get every new order and can Accept or Decline from WhatsApp.
    </p>

    <section class="flex flex-col gap-4 rounded-card border border-line bg-surface p-4 sm:flex-row sm:items-center sm:p-5">
      <div class="min-w-0 flex-1">
        <h2 class="text-[17px] font-bold leading-[1.3] text-ink">
          Send a test order
        </h2>
        <p class="mt-1 text-sm leading-[1.5] text-soft sm:text-[15px]">
          Checks WhatsApp, SMS and email. Nothing is charged and no rider is sent.
        </p>
      </div>
      <BaseButton
        variant="secondary"
        size="md"
        class="w-full shrink-0 sm:h-12 sm:w-auto"
        @click="comingSoon('Send a test order')"
      >
        <IconPlay :size="16" />
        Send test
      </BaseButton>
    </section>

    <template #aside>
      <SettingsCard
        title="How WhatsApp alerts work"
        tone="tint"
      >
        <ol class="mt-3 flex list-decimal flex-col gap-2.5 pl-5 text-[15px] leading-[1.55] text-ink marker:font-semibold">
          <li
            v-for="step in STEPS"
            :key="step"
          >
            {{ step }}
          </li>
        </ol>
      </SettingsCard>
    </template>
  </SettingsShell>
</template>
