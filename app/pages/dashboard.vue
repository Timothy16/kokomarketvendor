<script setup lang="ts">
definePageMeta({
  layout: 'vendor',
  vendorTitle: () => {
    const { account, isApproved } = useVendorAccount()
    const name = firstName(account.value.ownerName)
    return isApproved.value ? `${greeting()}, ${name}` : `Welcome, ${name}`
  },
})

const { account, firstShop, isApproved } = useVendorAccount()
const { reviewSteps } = useShopSetup(firstShop)

useSeoMeta({ title: 'Overview · Koko Market for Business' })

// Problem states have their own pages for now.
const STATUS_PAGES: Partial<Record<typeof account.value.status, string>> = {
  'needs-action': '/account/documents',
  'not-approved': '/account/not-approved',
  'suspended': '/account/suspended',
}
const statusPage = STATUS_PAGES[account.value.status]
if (statusPage) await navigateTo(statusPage, { replace: true })
</script>

<template>
  <div class="mx-auto flex w-full max-w-[1200px] flex-col gap-6 lg:gap-7">
    <!-- After approval: today's numbers -->
    <DashboardOverview v-if="isApproved" />

    <!-- Before approval: review status and the first shop's set-up -->
    <template v-else>
      <section
        class="flex flex-col gap-6 rounded-card border border-line bg-surface p-5 sm:p-6 lg:flex-row lg:items-center lg:gap-10 lg:px-8"
        aria-labelledby="review-title"
      >
        <div class="flex flex-1 items-start gap-4 sm:gap-5">
          <span class="grid size-12 shrink-0 place-items-center rounded-input bg-warning-bg text-warning sm:size-14">
            <IconClock :size="24" />
          </span>
          <div class="min-w-0">
            <h2
              id="review-title"
              class="text-[17px] font-bold leading-[1.3] text-ink sm:text-lg"
            >
              We're reviewing {{ account.brandName }}
            </h2>
            <p class="mt-1.5 text-[15px] leading-[1.55] text-soft">
              This usually takes 1–2 working days. Set up your shop now so you're ready to sell the moment we approve. We'll email and WhatsApp you when your status changes.
            </p>
          </div>
        </div>
        <AccountReviewTracker
          :steps="reviewSteps"
          class="shrink-0 lg:w-[440px]"
        />
      </section>

      <DashboardSetupBoard :shop="firstShop" />
    </template>
  </div>
</template>
