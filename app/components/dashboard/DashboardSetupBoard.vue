<script setup lang="ts">
import type { VendorShop } from '~/composables/useVendorAccount'

/** "Get {shop} ready": progress, task cards and the Go live bar for one shop. */
const props = defineProps<{ shop: VendorShop }>()

const { isApproved, goLive } = useVendorAccount()
const { tasks, doneCount, totalCount, firstOpenKey, canGoLive } = useShopSetup(() => props.shop)

const goLiveNote = computed(() => {
  if (props.shop.status === 'live') return { title: `${props.shop.name} is live`, text: 'Customers can find and order from this shop in the Kokosend app.' }
  if (!isApproved.value) return { title: 'Go live unlocks after approval', text: 'You\'ll also need at least one menu item and your opening hours.' }
  if (!canGoLive.value) return { title: 'Almost there', text: 'Add at least one menu item and your opening hours to go live.' }
  return { title: 'Ready to go live', text: 'This shop will appear in the Kokosend app straight away.' }
})

const photosOpen = ref(false)

const pending = ref(false)
async function onGoLive() {
  if (!canGoLive.value || pending.value) return
  pending.value = true
  try {
    await goLive(props.shop.id)
  }
  finally {
    pending.value = false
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
          @action="photosOpen = true"
        />
      </ul>
      <DashboardPhotosModal
        v-model:open="photosOpen"
        :shop="shop"
      />
    </section>

    <section
      class="flex flex-col gap-4 rounded-card border border-line bg-surface p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6"
      aria-labelledby="go-live-title"
    >
      <BaseButton
        v-if="shop.status !== 'live'"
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
