<script setup lang="ts">
import type { VendorShop } from '~/composables/useVendorAccount'

/** "Get {shop} ready": progress, task cards and the Go live bar for one shop (GET …/overview). */
const props = defineProps<{ shop: VendorShop }>()

const { isApproved, goLive: sampleGoLive } = useVendorAccount()
const { show } = useVendorToast()
const { overview, loading, failed, refresh, goLive } = useShopOverview(() => props.shop)
const { tasks, doneCount, totalCount, firstOpenKey, isLive, canGoLive, blockersText } = useShopSetup(() => props.shop, overview)

/** Real shops wait for the overview; sample shops (no API id) show straight away. */
const waiting = computed(() => Boolean(props.shop.apiId) && loading.value)
const unavailable = computed(() => Boolean(props.shop.apiId) && failed.value)

const goLiveNote = computed(() => {
  if (isLive.value) return { title: `${props.shop.name} is live`, text: 'Customers can find and order from this shop in the Kokosend app.' }
  if (canGoLive.value) return { title: 'Ready to go live', text: 'This shop will appear in the Kokosend app straight away.' }
  const pendingReview = overview.value ? overview.value.status === 'pending_review' : !isApproved.value
  if (pendingReview) return { title: 'Go live unlocks after approval', text: blockersText.value || 'We\'ll let you know as soon as your shop is approved.' }
  return { title: 'Almost there', text: blockersText.value || 'Add at least one menu item and your opening hours to go live.' }
})

const photosOpen = ref(false)

/** Going live asks first: the shop shows to customers straight away. */
const confirmOpen = ref(false)
const pending = ref(false)
async function onGoLive() {
  if (!canGoLive.value || pending.value) return
  pending.value = true
  try {
    if (!props.shop.apiId) {
      await sampleGoLive(props.shop.id)
      return
    }
    const result = await goLive()
    if (!result.ok) {
      show(result.message)
      return
    }
    show(`${props.shop.name} is live`)
  }
  finally {
    pending.value = false
    confirmOpen.value = false
  }
}
</script>

<template>
  <div class="flex flex-col gap-6 lg:gap-7">
    <section aria-labelledby="setup-title">
      <div class="flex flex-wrap items-center gap-x-5 gap-y-3">
        <h2
          id="setup-title"
          class="text-lg font-bold leading-[1.3] tracking-[-0.01em] text-ink"
        >
          Get {{ shop.name }} ready
        </h2>
        <div
          v-if="!waiting && !unavailable"
          class="flex items-center gap-4"
        >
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

      <!-- Loading: placeholder cards -->
      <ul
        v-if="waiting"
        class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 xl:gap-5"
        aria-busy="true"
        aria-label="Loading set-up steps"
      >
        <li
          v-for="n in 6"
          :key="n"
          class="flex h-[212px] flex-col gap-4 rounded-card border border-line bg-surface p-5 sm:p-6"
        >
          <span class="block size-10 animate-pulse rounded-input bg-chip" />
          <span class="block h-5 w-2/3 animate-pulse rounded-full bg-chip" />
          <span class="block h-4 w-full animate-pulse rounded-full bg-chip" />
        </li>
      </ul>

      <!-- Couldn't load -->
      <div
        v-else-if="unavailable"
        class="mt-4 flex flex-col items-center gap-3 rounded-card border border-line bg-surface px-5 py-10 text-center"
        role="alert"
      >
        <p class="text-[17px] font-bold text-ink">
          We couldn't load your set-up steps
        </p>
        <p class="text-[15px] text-soft">
          Check your connection and try again.
        </p>
        <BaseButton
          variant="secondary"
          size="sm"
          class="mt-1"
          @click="refresh()"
        >
          Try again
        </BaseButton>
      </div>

      <ul
        v-else
        class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 xl:gap-5"
      >
        <DashboardTaskCard
          v-for="task in tasks"
          :key="task.key"
          :task="task"
          :primary="task.key === firstOpenKey"
          @action="photosOpen = true"
        />
      </ul>
      <DashboardPhotosModal
        v-model:open="photosOpen"
        :shop="shop"
      />
    </section>

    <section
      v-if="!waiting && !unavailable"
      class="flex flex-col gap-4 rounded-card border border-line bg-surface p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6"
      aria-labelledby="go-live-title"
    >
      <BaseButton
        v-if="!isLive"
        class="w-full shrink-0 sm:w-[196px]"
        :variant="canGoLive ? 'primary' : 'secondary'"
        :disabled="!canGoLive"
        aria-describedby="go-live-text"
        aria-haspopup="dialog"
        @click="confirmOpen = true"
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

    <BaseModal
      v-model:open="confirmOpen"
      :title="`Make ${shop.name} live?`"
      description="Customers can find and order from it in the Kokosend app straight away."
    >
      <template #footer>
        <BaseButton
          variant="secondary"
          class="w-[108px] shrink-0 sm:w-[200px]"
          :disabled="pending"
          @click="confirmOpen = false"
        >
          Cancel
        </BaseButton>
        <BaseButton
          class="flex-1"
          :loading="pending"
          @click="onGoLive"
        >
          Go live
        </BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
