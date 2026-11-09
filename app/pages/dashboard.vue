<script setup lang="ts">
definePageMeta({ layout: 'vendor' })

const { account, goLive } = useVendorAccount()
const { tasks, doneCount, totalCount, firstOpenKey, reviewSteps, canGoLive } = useShopSetup()

const title = computed(() => `Welcome, ${firstName(account.value.ownerName)}`)
useVendorTitle(title)
useSeoMeta({ title: () => `${title.value} · Koko Market for Business` })

const status = computed(() => account.value.status)

// Problem states have their own pages for now.
const STATUS_PAGES: Partial<Record<typeof status.value, string>> = {
  'needs-action': '/account/documents',
  'not-approved': '/account/not-approved',
  'suspended': '/account/suspended',
}
if (STATUS_PAGES[status.value]) await navigateTo(STATUS_PAGES[status.value], { replace: true })

const goLiveNote = computed(() => {
  if (status.value === 'live') return { title: `${account.value.shopName} is live`, text: 'Customers can find and order from your shop in the Kokosend app.' }
  if (status.value !== 'approved') return { title: 'Go live unlocks after approval', text: 'You\'ll also need at least one menu item and your opening hours.' }
  if (!canGoLive.value) return { title: 'Almost there', text: 'Add at least one menu item and your opening hours to go live.' }
  return { title: 'Ready to go live', text: 'Your shop will appear in the Kokosend app straight away.' }
})

const pending = ref(false)
async function onGoLive() {
  if (!canGoLive.value || pending.value) return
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
  <div class="mx-auto flex w-full max-w-[1200px] flex-col gap-6 lg:gap-7">
    <!-- Review status -->
    <section
      class="flex flex-col gap-6 rounded-card border border-line bg-surface p-5 sm:p-6 lg:flex-row lg:items-center lg:gap-10 lg:px-8"
      aria-labelledby="review-title"
    >
      <div class="flex flex-1 items-start gap-4 sm:gap-5">
        <span
          class="grid size-12 shrink-0 place-items-center rounded-input sm:size-14"
          :class="status === 'in-review' ? 'bg-warning-bg text-warning' : 'bg-success-bg text-success'"
        >
          <IconClock
            v-if="status === 'in-review'"
            :size="24"
          />
          <IconShieldCheck
            v-else
            :size="24"
          />
        </span>
        <div class="min-w-0">
          <h2
            id="review-title"
            class="text-[17px] font-bold leading-[1.3] text-ink sm:text-lg"
          >
            <template v-if="status === 'in-review'">
              We're reviewing {{ account.brandName }}
            </template>
            <template v-else-if="status === 'approved'">
              {{ account.brandName }} is approved
            </template>
            <template v-else>
              {{ account.shopName }} is live
            </template>
          </h2>
          <p class="mt-1.5 text-[15px] leading-[1.55] text-soft">
            <template v-if="status === 'in-review'">
              This usually takes 1–2 working days. Set up your shop now so you're ready to sell the moment we approve. We'll email and WhatsApp you when your status changes.
            </template>
            <template v-else-if="status === 'approved'">
              Finish the steps below and go live to start taking orders.
            </template>
            <template v-else>
              You're taking orders in the Kokosend app.
            </template>
          </p>
        </div>
      </div>
      <AccountReviewTracker
        v-if="status === 'in-review'"
        :steps="reviewSteps"
        class="shrink-0 lg:w-[440px]"
      />
    </section>

    <!-- Set-up tasks -->
    <section aria-labelledby="setup-title">
      <div class="flex flex-wrap items-center gap-x-5 gap-y-3">
        <h2
          id="setup-title"
          class="text-lg font-bold leading-[1.3] tracking-[-0.01em] text-ink"
        >
          Get {{ account.shopName }} ready
        </h2>
        <div class="flex items-center gap-4">
          <BaseProgress
            :value="doneCount"
            :max="totalCount"
            size="md"
            label="Set-up progress"
            class="w-32 shrink-0 sm:w-44"
          />
          <p class="whitespace-nowrap text-[15px] font-bold text-g-700">
            {{ doneCount }} of {{ totalCount }} done
          </p>
        </div>
      </div>

      <ul class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 xl:gap-5">
        <DashboardTaskCard
          v-for="task in tasks"
          :key="task.key"
          :task="task"
          :primary="task.key === firstOpenKey"
        />
      </ul>
    </section>

    <!-- Go live -->
    <section
      class="flex flex-col gap-4 rounded-card border border-line bg-surface p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6"
      aria-labelledby="go-live-title"
    >
      <BaseButton
        v-if="status !== 'live'"
        class="w-full shrink-0 sm:w-[196px]"
        :variant="canGoLive ? 'primary' : 'secondary'"
        :disabled="!canGoLive"
        :loading="pending"
        aria-describedby="go-live-text"
        @click="onGoLive"
      >
        Go live
      </BaseButton>
      <div>
        <h2
          id="go-live-title"
          class="text-[17px] font-bold leading-[1.3] text-ink"
        >
          {{ goLiveNote.title }}
        </h2>
        <p
          id="go-live-text"
          class="mt-1 text-[15px] leading-[1.5] text-soft"
        >
          {{ goLiveNote.text }}
        </p>
      </div>
    </section>
  </div>
</template>
