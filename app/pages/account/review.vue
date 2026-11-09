<script setup lang="ts">
import type { TrackerStep } from '~/composables/useVendorAccount'

definePageMeta({ layout: 'account-status' })
useSeoMeta({ title: 'We\'re checking your store · Koko Market for Business' })

const { account } = useVendorAccount()

// Fixed to Nairobi time so the server and browser render the same text.
const TIME_ZONE = 'Africa/Nairobi'
const dayKey = (date: Date) => date.toLocaleDateString('en-CA', { timeZone: TIME_ZONE })

const submittedLabel = computed(() => {
  const submitted = new Date(account.value.submittedAt)
  if (Number.isNaN(submitted.getTime())) return 'Just now'
  const time = submitted.toLocaleTimeString('en-US', { timeZone: TIME_ZONE, hour: 'numeric', minute: '2-digit' })
  const isToday = dayKey(submitted) === dayKey(new Date())
  const day = isToday
    ? 'Today'
    : submitted.toLocaleDateString('en-GB', { timeZone: TIME_ZONE, day: 'numeric', month: 'short' })
  return `${day}, ${time}`
})

const steps = computed<TrackerStep[]>(() => [
  { title: 'Submitted', detail: submittedLabel.value, state: 'done' },
  { title: 'Documents check', detail: 'In progress', state: 'current' },
  { title: 'Approved', detail: 'Then set up your store', state: 'upcoming' },
])
</script>

<template>
  <div class="mx-auto w-full max-w-status">
    <AccountPanel
      size="lg"
      title="We're checking your store"
      :description="`Thanks, ${account.ownerFirstName}. Our team is checking your documents. This usually takes 1–2 working days. We'll tell you on WhatsApp, SMS and email.`"
    >
      <template #tag>
        <BaseTag tone="warning">
          Under review
        </BaseTag>
      </template>
      <AccountReviewTracker
        :steps="steps"
        class="mt-7"
      />
    </AccountPanel>

    <section
      class="mt-5"
      aria-labelledby="while-you-wait"
    >
      <h2
        id="while-you-wait"
        class="text-overline uppercase text-faint"
      >
        While you wait
      </h2>
      <ul class="mt-3 grid gap-3 sm:grid-cols-3">
        <AccountTipCard
          title="Get your photos ready"
          description="Clear photos of each meal sell more. Square, well lit."
        >
          <template #icon>
            <IconUpload />
          </template>
        </AccountTipCard>
        <AccountTipCard
          title="Send us your menu"
          description="Our team loads your first menu for you. Share a PDF or photo."
        >
          <template #icon>
            <IconMenuLines />
          </template>
        </AccountTipCard>
        <AccountTipCard
          title="Pick 2 staff numbers"
          description="They'll get new orders on WhatsApp and SMS."
        >
          <template #icon>
            <IconChat />
          </template>
        </AccountTipCard>
      </ul>
    </section>
  </div>
</template>
