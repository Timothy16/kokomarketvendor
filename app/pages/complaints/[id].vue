<script setup lang="ts">
definePageMeta({
  layout: 'vendor',
  vendorTitle: () => `Case ${useRoute().params.id}`,
  vendorParent: { label: 'Complaints', to: '/complaints' },
  vendorTitleTag: () => {
    const found = useComplaints().findCase(String(useRoute().params.id))
    return found ? COMPLAINT_STATUS[found.status] : null
  },
  topbarStatus: false,
  approvalFeature: 'Complaints',
  middleware: [(to) => {
    if (!useComplaints().findCase(String(to.params.id))) {
      return abortNavigation(createError({ statusCode: 404, message: 'Case not found' }))
    }
  }],
})

const route = useRoute()
const { findCase } = useComplaints()
const complaint = computed(() => findCase(String(route.params.id))!)

useSeoMeta({ title: () => `Case ${complaint.value.id} · Koko Market for Business` })

const time = (iso: string) => new Date(iso).toLocaleTimeString('en-US', { timeZone: NAIROBI_TIME_ZONE, hour: 'numeric', minute: '2-digit' })
const reportedLine = computed(() => {
  const c = complaint.value
  const delivered = c.deliveredAt ? `delivered ${time(c.deliveredAt)} by Koko rider ${c.riderName}` : 'not delivered'
  return `Reported ${formatDayTime(c.reportedAt)} · ${delivered}`
})

const moneyNote = computed(() => {
  const c = complaint.value
  if (c.status === 'refunded') return { strong: `${formatKsh(c.amount)} came off your payouts`, rest: ` (${c.payoutId}) and was refunded to the customer.` }
  if (c.status === 'closed-paid') return { strong: `${formatKsh(c.amount)} was paid to you`, rest: ` in ${c.payoutId}.` }
  return { strong: `${formatKsh(c.amount)} is held`, rest: ` from your payouts until this is closed. It came off ${c.payoutId}.` }
})
</script>

<template>
  <div class="mx-auto flex w-full max-w-[1200px] flex-col gap-5 lg:flex-row lg:items-start lg:gap-6">
    <!-- The customer's report -->
    <section
      class="min-w-0 flex-1 rounded-card border border-line bg-surface p-5 sm:p-6"
      aria-labelledby="case-title"
    >
      <div class="flex items-center gap-3.5">
        <span
          class="grid size-12 shrink-0 place-items-center rounded-full bg-g-50 text-[15px] font-bold text-g-700"
          aria-hidden="true"
        >{{ complaint.customerName.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase() }}</span>
        <div class="min-w-0">
          <h2
            id="case-title"
            class="text-[17px] font-bold leading-[1.3] text-ink"
          >
            {{ shortName(complaint.customerName) }} · Order {{ complaint.orderId }}
          </h2>
          <p class="mt-0.5 text-sm leading-[1.45] text-soft">
            {{ reportedLine }}
          </p>
        </div>
      </div>

      <h3 class="mt-6 text-label leading-[normal] text-ink">
        {{ complaint.problem }}
      </h3>
      <ul class="mt-2.5 flex flex-col gap-2">
        <li
          v-for="item in complaint.items"
          :key="item.name"
          class="flex items-center gap-3.5 rounded-card border border-line px-4 py-3.5"
        >
          <span class="grid size-10 shrink-0 place-items-center rounded-sm bg-chip text-sm font-bold text-ink">{{ item.qty }}×</span>
          <span class="min-w-0 flex-1">
            <span class="block font-bold leading-[1.3] text-ink">{{ item.name }}</span>
            <span
              v-if="item.note"
              class="block text-sm text-soft"
            >{{ item.note }}</span>
          </span>
          <span class="shrink-0 font-bold text-ink">{{ formatKsh(item.price * item.qty) }}</span>
        </li>
      </ul>

      <blockquote class="mt-4 rounded-card bg-app px-4 py-3.5 text-[15px] leading-[1.5] text-ink sm:px-5">
        “{{ complaint.customerMessage }}”
      </blockquote>

      <template v-if="complaint.hasPhoto">
        <h3 class="mt-5 text-label leading-[normal] text-ink">
          Customer's photo
        </h3>
        <!-- Demo placeholder until real photos come from the API. -->
        <div
          class="mt-2.5 grid h-[107px] w-[146px] place-items-center rounded-input bg-chip text-faint"
          role="img"
          aria-label="Customer's photo (placeholder)"
        >
          <IconImage :size="24" />
        </div>
      </template>

      <p class="mt-5 flex items-start gap-2.5 rounded-card bg-success-bg px-4 py-3.5 text-[15px] leading-[1.5] text-ink">
        <IconLock
          :size="18"
          class="mt-0.5 shrink-0 text-success"
        />
        <span><strong class="font-bold">{{ moneyNote.strong }}</strong>{{ moneyNote.rest }}</span>
      </p>
    </section>

    <!-- The vendor's reply -->
    <ComplaintsReplyPanel
      :complaint="complaint"
      class="w-full shrink-0 lg:w-[400px] xl:w-[430px]"
    />
  </div>
</template>
