<script setup lang="ts">
import type { ShopPickupDelivery } from '#shared/types/vendor-api'

definePageMeta({ layout: 'vendor', vendorTitle: 'Settings' })
useSeoMeta({ title: 'Pickup & delivery · Settings · Koko Market for Business' })

const shop = useSettingsShop()
const { settings, loading, failed, refresh, save } = useShopDelivery(shop)
const { show } = useVendorToast()

// Edit a copy; everything is sent together on "Save changes".
const draft = ref({ deliveryEnabled: true, pickupEnabled: true, instructions: '', minimum: '' })
function fill(value: ShopPickupDelivery) {
  draft.value = {
    deliveryEnabled: value.deliveryEnabled,
    pickupEnabled: value.pickupEnabled,
    instructions: value.pickupInstructions ?? '',
    minimum: value.minimumOrder && Number(value.minimumOrder) ? String(Number(value.minimumOrder)) : '',
  }
}
/** The shop the form was filled for. */
let filledFor = ''
watch(settings, (value) => {
  const id = shop.value.apiId ?? ''
  if (!value || filledFor === id) return
  fill(value)
  filledFor = id
}, { immediate: true })

function toggle(key: 'deliveryEnabled' | 'pickupEnabled', value: boolean) {
  if (!value && !(key === 'deliveryEnabled' ? draft.value.pickupEnabled : draft.value.deliveryEnabled)) {
    show('Keep at least one way for customers to get their order')
    return
  }
  draft.value[key] = value
}

const saving = ref(false)
const saveError = ref('')
async function onSave() {
  if (saving.value) return
  const d = draft.value
  const minimum = Number(d.minimum.replace(/\D/g, '')) || 0
  saving.value = true
  saveError.value = ''
  const result = await save({
    deliveryEnabled: d.deliveryEnabled,
    pickupEnabled: d.pickupEnabled,
    pickupInstructions: d.instructions.trim() || null,
    minimumOrder: minimum ? String(minimum) : null,
  })
  saving.value = false
  if (!result.ok) {
    saveError.value = result.message
    return
  }
  fill(result.settings)
  show('Pickup and delivery saved')
}

const fee = computed(() => (settings.value ? deliveryFeeText(settings.value.deliveryFee) : null))
const distance = computed(() => {
  const km = Number(settings.value?.deliveryArea.maxDistanceKm)
  return km ? `Up to ${km} km from your shop.` : ''
})
</script>

<template>
  <SettingsShell>
    <SettingsCard
      title="How customers get their order"
      description="Customers choose at checkout. Turn off what this shop can't do."
    >
      <!-- Loading -->
      <div
        v-if="loading"
        class="mt-4 flex flex-col gap-3"
        aria-busy="true"
        aria-label="Loading pickup and delivery"
      >
        <span
          v-for="n in 3"
          :key="n"
          class="block h-20 animate-pulse rounded-card bg-chip"
        />
      </div>

      <!-- Couldn't load -->
      <div
        v-else-if="failed || !settings"
        class="mt-4 flex flex-col items-center gap-3 rounded-card border border-line px-5 py-10 text-center"
        role="alert"
      >
        <p class="text-[17px] font-bold text-ink">
          We couldn't load your pickup and delivery settings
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
        <ul class="mt-4 flex flex-col gap-3">
          <li class="flex items-start gap-3 rounded-card border border-line p-3.5 sm:items-center sm:gap-4 sm:p-5">
            <span class="grid size-10 shrink-0 place-items-center rounded-input bg-g-900 text-g-300 sm:size-11">
              <IconBike :size="20" />
            </span>
            <div class="min-w-0 flex-1">
              <p
                id="delivery-label"
                class="text-[16px] font-bold leading-[1.3] text-ink"
              >
                Delivery by Koko riders
              </p>
              <p class="mt-1 text-sm leading-[1.5] text-soft">
                A Koko rider collects from your shop and takes it to the customer. Customers pay your price + 10%, plus the delivery fee.
              </p>
            </div>
            <BaseSwitch
              :model-value="draft.deliveryEnabled"
              aria-labelledby="delivery-label"
              @update:model-value="toggle('deliveryEnabled', $event)"
            />
          </li>
          <li class="flex items-start gap-3 rounded-card border border-line p-3.5 sm:items-center sm:gap-4 sm:p-5">
            <span class="grid size-10 shrink-0 place-items-center rounded-input bg-g-900 text-g-300 sm:size-11">
              <IconShoppingBag />
            </span>
            <div class="min-w-0 flex-1">
              <p
                id="pickup-label"
                class="text-[16px] font-bold leading-[1.3] text-ink"
              >
                Pickup
              </p>
              <p class="mt-1 text-sm leading-[1.5] text-soft">
                Customers collect from your shop and show a 4-digit code. They pay your price + 5%.
              </p>
            </div>
            <BaseSwitch
              :model-value="draft.pickupEnabled"
              aria-labelledby="pickup-label"
              @update:model-value="toggle('pickupEnabled', $event)"
            />
          </li>
        </ul>

        <div class="mt-5">
          <BaseTextarea
            id="pickup-instructions"
            v-model="draft.instructions"
            label="Pickup instructions"
            note="shown to customers"
            :rows="3"
            placeholder="Where to come and what to show"
            :disabled="!draft.pickupEnabled"
          />
        </div>

        <div class="mt-4 flex flex-col gap-3 rounded-card bg-app px-4 py-3.5 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
          <div class="flex min-w-0 flex-1 items-start gap-3">
            <IconMapPin
              :size="18"
              class="mt-0.5 shrink-0 text-g-700"
            />
            <div class="min-w-0">
              <p class="text-sm text-soft">
                Riders and pickup customers find you by
              </p>
              <p class="font-bold leading-[1.35] text-ink">
                {{ shop.landmark }}
              </p>
            </div>
          </div>
          <NuxtLink
            to="/settings/profile"
            class="self-start rounded-sm text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 sm:self-auto"
          >
            Edit in Shop profile
          </NuxtLink>
        </div>

        <div class="mt-5 sm:max-w-[320px]">
          <BaseInput
            id="minimum-order"
            v-model="draft.minimum"
            label="Minimum order"
            optional
            inputmode="numeric"
            autocomplete="off"
            placeholder="0"
          >
            <template #leading>
              <span class="text-[15px]">KSh</span>
            </template>
          </BaseInput>
          <p class="mt-1.5 text-caption text-soft">
            Before packaging and delivery. Applies to pickup and delivery.
          </p>
        </div>

        <p
          v-if="saveError"
          class="mt-4 rounded-input bg-danger-bg px-4 py-3 text-[15px] text-danger"
          role="alert"
        >
          {{ saveError }}
        </p>

        <SettingsSaveBar
          label="Save changes"
          :loading="saving"
          @save="onSave"
        />
      </template>
    </SettingsCard>

    <template #aside>
      <template v-if="settings && fee">
        <SettingsCard title="Delivery fee">
          <p class="mt-2 flex items-baseline gap-2">
            <span class="text-kpi leading-[1.1] text-ink">{{ fee.amount }}</span>
            <span class="text-[15px] text-soft">{{ fee.unit }}</span>
          </p>
          <p
            v-if="fee.note"
            class="mt-1 text-[15px] font-semibold text-ink"
          >
            {{ fee.note }}
          </p>
          <p class="mt-3 flex items-start gap-2 text-sm leading-[1.5] text-soft">
            <IconInfo
              :size="16"
              class="mt-0.5 shrink-0"
            />
            Set by Koko Market and paid by the customer. It pays for the rider, so it isn't part of your earnings.
          </p>
        </SettingsCard>

        <SettingsCard title="Delivery area">
          <!-- Placeholder map until the delivery area comes from the API. -->
          <div
            class="relative mt-4 h-[180px] overflow-hidden rounded-input bg-chip"
            role="img"
            :aria-label="`Delivery area around ${shop.area || 'your shop'}`"
          >
            <svg
              class="absolute inset-0 size-full"
              viewBox="0 0 330 180"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              <path
                d="M0 58h330M182 0l-48 180"
                class="stroke-surface"
                stroke-width="7"
                fill="none"
              />
              <circle
                cx="165"
                cy="92"
                r="82"
                class="fill-g-100 stroke-primary"
                fill-opacity="0.7"
                stroke-width="1.5"
              />
              <circle
                cx="165"
                cy="92"
                r="6"
                class="fill-ink"
              />
            </svg>
            <span
              v-if="shop.area"
              class="absolute bottom-[10%] left-1/2 -translate-x-1/2 rounded-sm bg-surface px-2 py-1 text-xs font-bold text-ink shadow-sm"
            >{{ shop.area }}</span>
          </div>
          <p class="mt-3 text-sm leading-[1.5] text-soft">
            {{ distance }} Set by Koko Market around your shop. Customers outside it can still choose pickup.
          </p>
        </SettingsCard>
      </template>
      <template v-else-if="loading">
        <span
          v-for="n in 2"
          :key="n"
          class="block h-[180px] animate-pulse rounded-card bg-chip"
          aria-hidden="true"
        />
      </template>
    </template>
  </SettingsShell>
</template>
