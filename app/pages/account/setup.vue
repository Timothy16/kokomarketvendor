<script setup lang="ts">
definePageMeta({ layout: 'account-status' })
useSeoMeta({ title: 'Welcome to Koko Market · Koko Market for Business' })

const { account, goLive } = useVendorAccount()
const setup = computed(() => account.value.setup)

const steps = computed(() => [
  {
    key: 'menu',
    title: 'Review your menu',
    description: `Kokosend loaded ${setup.value.menuItemCount} items from the menu you sent`,
    done: setup.value.menuReviewed,
    actionLabel: 'Review',
    actionTo: '/settings/menu',
  },
  {
    key: 'hours',
    title: 'Set opening hours',
    description: setup.value.openingHours || 'Tell customers when you take orders',
    done: Boolean(setup.value.openingHours),
    actionLabel: 'Set hours',
    actionTo: '/settings/hours',
  },
  {
    key: 'delivery',
    title: 'Set delivery fee and areas',
    description: 'Your riders, your fee. Pick the areas you cover.',
    done: setup.value.deliverySet,
    actionLabel: 'Set up',
    actionTo: '/settings/delivery',
  },
  {
    key: 'alerts',
    title: 'Connect order alerts',
    description: 'Add 2 staff numbers for WhatsApp and SMS, and an email',
    done: setup.value.alertsConnected,
    actionLabel: 'Connect',
    actionTo: '/settings/alerts',
  },
])

const doneCount = computed(() => steps.value.filter(s => s.done).length)
const allDone = computed(() => doneCount.value === steps.value.length)
const firstOpenKey = computed(() => steps.value.find(s => !s.done)?.key)

const pending = ref(false)
async function onGoLive() {
  if (!allDone.value || pending.value) return
  pending.value = true
  try {
    await goLive()
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <div class="mx-auto w-full max-w-status">
    <AccountPanel
      size="lg"
      :title="`Welcome to Koko Market, ${account.storeName}`"
      description="Finish these steps and your store goes live in the Kokosend app."
    >
      <template #tag>
        <BaseTag tone="success">
          <IconCheck :size="11" />
          Approved
        </BaseTag>
      </template>

      <div class="mt-6 flex items-center gap-4">
        <BaseProgress
          :value="doneCount"
          :max="steps.length"
          size="md"
          label="Setup progress"
          class="flex-1"
        />
        <p class="shrink-0 text-sm font-bold text-g-700">
          {{ doneCount }} of {{ steps.length }} done
        </p>
      </div>

      <ol class="mt-3">
        <AccountSetupStep
          v-for="step in steps"
          :key="step.key"
          :title="step.title"
          :description="step.description"
          :done="step.done"
          :action-label="step.actionLabel"
          :action-to="step.actionTo"
          :primary="step.key === firstOpenKey"
        />
      </ol>

      <div class="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <BaseButton
          class="w-full sm:w-[220px]"
          :disabled="!allDone"
          :loading="pending"
          aria-describedby="go-live-note"
          @click="onGoLive"
        >
          Go live
        </BaseButton>
        <p
          id="go-live-note"
          class="text-label text-soft"
        >
          {{ allDone ? 'Your store will appear in the Kokosend app.' : `Available when all ${steps.length} steps are done` }}
        </p>
      </div>
    </AccountPanel>
  </div>
</template>
