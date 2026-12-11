<script setup lang="ts">
/**
 * Shown by app.vue (inside the vendor layout) instead of Orders, Earnings or Complaints until the shop is approved,
 * including when the page is opened from a link or refreshed. The page itself never loads.
 */
const props = defineProps<{ feature: 'Orders' | 'Earnings' | 'Complaints' }>()

const { account } = useVendorAccount()

useSeoMeta({ title: () => `${props.feature} · Koko Market for Business` })

const WHAT_UNLOCKS: Record<typeof props.feature, string> = {
  Orders: 'Once you\'re approved, new orders show up here and on your phone.',
  Earnings: 'Once you\'re approved and selling, your sales and payouts show up here.',
  Complaints: 'Once you\'re approved and selling, any customer complaints show up here.',
}

const statusLine = computed(() => {
  const brand = account.value.brandName
  switch (account.value.status) {
    case 'needs-action': return `We need a few documents from you before we can approve ${brand}.`
    case 'not-approved': return `We couldn't approve ${brand} yet. Your overview explains why and what to do next.`
    case 'suspended': return `${brand} is suspended for now. Your overview explains why.`
    default: return `We're reviewing ${brand}. This usually takes 1–2 working days.`
  }
})
</script>

<template>
  <div class="grid place-items-center py-6 md:py-12">
    <section
      class="w-full max-w-[560px] rounded-panel border border-line bg-surface px-5 py-7 text-center sm:px-8 sm:py-10"
      aria-labelledby="locked-title"
    >
      <span
        class="mx-auto grid size-14 place-items-center rounded-full bg-g-50 text-g-700 ring-8 ring-g-25 sm:size-16"
        aria-hidden="true"
      >
        <IconLock :size="26" />
      </span>
      <h2
        id="locked-title"
        class="mx-auto mt-6 max-w-[420px] text-[22px] font-extrabold leading-[1.2] tracking-[-0.03em] text-ink sm:text-h2 sm:leading-[1.15]"
      >
        {{ feature }} opens after your shop is approved
      </h2>
      <p class="mx-auto mt-2.5 max-w-[440px] text-body text-soft">
        {{ statusLine }}
      </p>
      <p class="mx-auto mt-1.5 max-w-[440px] text-body text-soft">
        {{ WHAT_UNLOCKS[feature] }}
      </p>

      <div class="mx-auto mt-7 flex max-w-[360px] flex-col gap-3">
        <BaseButton
          to="/dashboard"
          block
        >
          Back to overview
        </BaseButton>
        <NuxtLink
          to="/menu"
          class="mx-auto rounded-sm px-1 py-1 text-label font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
        >
          Meanwhile, add your menu
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
