<script setup lang="ts">
definePageMeta({ layout: 'vendor', vendorTitle: 'Settings' })
useSeoMeta({ title: 'Pickup & delivery · Settings · Koko Market for Business' })

const shop = useSettingsShop()
const { settings } = useShopSettings(shop)
const { show } = useVendorToast()

// As designed there is no Save button: switches apply straight away, text fields save when you leave them.
const draft = ref({ instructions: settings.value.pickupInstructions, minimum: String(settings.value.minimumOrder || '') })
watch(() => shop.value.id, () => {
  draft.value = { instructions: settings.value.pickupInstructions, minimum: String(settings.value.minimumOrder || '') }
})

function toggle(key: 'deliveryOn' | 'pickupOn', value: boolean) {
  if (!value && !(key === 'deliveryOn' ? settings.value.pickupOn : settings.value.deliveryOn)) {
    show('Keep at least one way for customers to get their order')
    return
  }
  settings.value[key] = value
  show(`${key === 'deliveryOn' ? 'Delivery' : 'Pickup'} turned ${value ? 'on' : 'off'}`)
}

// TODO: connect API: save each change.
function saveInstructions() {
  const value = draft.value.instructions.trim()
  if (value === settings.value.pickupInstructions) return
  settings.value.pickupInstructions = value
  show('Pickup instructions saved')
}

function saveMinimum() {
  const value = Number(draft.value.minimum.replace(/\D/g, '')) || 0
  draft.value.minimum = value ? String(value) : ''
  if (value === settings.value.minimumOrder) return
  settings.value.minimumOrder = value
  show(value ? `Minimum order set to ${formatKsh(value)}` : 'No minimum order')
}

const nearby = computed(() => nearbyAreas(shop.value.area))
</script>

<template>
  <SettingsShell>
    <SettingsCard
      title="How customers get their order"
      description="Customers choose at checkout. Turn off what this shop can't do."
    >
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
            :model-value="settings.deliveryOn"
            aria-labelledby="delivery-label"
            @update:model-value="toggle('deliveryOn', $event)"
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
            :model-value="settings.pickupOn"
            aria-labelledby="pickup-label"
            @update:model-value="toggle('pickupOn', $event)"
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
          :disabled="!settings.pickupOn"
          @change="saveInstructions"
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
    </SettingsCard>

    <template #aside>
      <SettingsCard title="Delivery fee">
        <p class="mt-2 flex items-baseline gap-2">
          <span class="text-kpi leading-[1.1] text-ink">{{ formatKsh(DELIVERY_FEE) }}</span>
          <span class="text-[15px] text-soft">per order</span>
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
          :aria-label="`Delivery area around ${shop.area}${nearby.length ? `, including ${nearby.join(' and ')}` : ''}`"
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
            v-if="nearby[0]"
            class="absolute left-[18%] top-[22%] rounded-sm bg-surface px-2 py-1 text-xs font-bold text-ink shadow-sm"
          >{{ nearby[0] }}</span>
          <span
            v-if="nearby[1]"
            class="absolute right-[10%] top-[30%] rounded-sm bg-surface px-2 py-1 text-xs font-bold text-ink shadow-sm"
          >{{ nearby[1] }}</span>
          <span class="absolute bottom-[10%] left-1/2 -translate-x-1/2 rounded-sm bg-surface px-2 py-1 text-xs font-bold text-ink shadow-sm">{{ shop.area }}</span>
        </div>
        <p class="mt-3 text-sm leading-[1.5] text-soft">
          Set by Koko Market around your shop. Customers outside it can still choose pickup.
        </p>
      </SettingsCard>

      <SettingsCard title="Minimum order">
        <div class="mt-3">
          <BaseInput
            id="minimum-order"
            v-model="draft.minimum"
            label="Minimum order amount"
            label-hidden
            inputmode="numeric"
            autocomplete="off"
            placeholder="0"
            @change="saveMinimum"
          >
            <template #leading>
              <span class="text-[15px]">KSh</span>
            </template>
          </BaseInput>
        </div>
        <p class="mt-3 flex items-start gap-2 text-sm leading-[1.5] text-soft">
          <IconInfo
            :size="16"
            class="mt-0.5 shrink-0"
          />
          Before packaging and delivery. Applies to pickup and delivery.
        </p>
      </SettingsCard>
    </template>
  </SettingsShell>
</template>
