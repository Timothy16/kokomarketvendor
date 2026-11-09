<script setup lang="ts">
import type { VendorShop } from '~/composables/useVendorAccount'

definePageMeta({
  layout: 'vendor',
  topbarAction: { label: 'Add a shop', to: '/shops?add=1' },
})
useVendorTitle('Shops')
useSeoMeta({ title: 'Shops · Koko Market for Business' })

const route = useRoute()
const router = useRouter()
const { account, shops, isApproved, selectShop } = useVendorAccount()

// The drawer opens from "?add=1" (top bar, switcher) or from a card's "Edit details".
const drawerOpen = ref(false)
const editing = ref<VendorShop | null>(null)

watch(() => route.query.add, (add) => {
  if (add && isApproved.value) {
    editing.value = null
    drawerOpen.value = true
  }
}, { immediate: true })

// Drop "?add=1" once the drawer closes, so it can be opened again from the same link.
watch(drawerOpen, (value) => {
  if (!value && route.query.add) router.replace({ query: { ...route.query, add: undefined } })
})

function addShop() {
  editing.value = null
  drawerOpen.value = true
}

function editShop(shop: VendorShop) {
  editing.value = shop
  drawerOpen.value = true
}

/** "Open shop": work on that shop only (Overview, Orders, Menu, Earnings). */
function openShop(shop: VendorShop) {
  selectShop(shop.id)
  return navigateTo('/dashboard')
}

const message = ref('')
function onSaved(id: string, added: boolean) {
  const shop = shops.value.find(s => s.id === id)
  message.value = added ? `${shop?.name ?? 'Shop'} added. Finish setting it up to go live.` : 'Changes saved.'
  setTimeout(() => (message.value = ''), 4000)
}
</script>

<template>
  <div class="mx-auto flex w-full max-w-[1200px] flex-col gap-5 lg:gap-6">
    <BaseNote>
      Customers see each shop separately, with its area and landmark. Each one has its own menu, opening hours, payout account and order history.
    </BaseNote>

    <ul class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:gap-6">
      <ShopsCard
        v-for="shop in shops"
        :key="shop.id"
        :shop="shop"
        @open="openShop(shop)"
        @edit="editShop(shop)"
      />

      <li>
        <button
          v-if="isApproved"
          type="button"
          class="flex size-full min-h-[200px] flex-col items-center justify-center rounded-card border border-dashed border-field px-6 py-10 text-center transition-colors hover:border-g-500 hover:bg-g-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 md:min-h-[268px]"
          @click="addShop"
        >
          <span class="grid size-14 place-items-center rounded-full bg-g-50 text-g-700">
            <IconPlus :size="22" />
          </span>
          <span class="mt-4 text-[17px] font-bold text-ink">Add another shop</span>
          <span class="mt-1.5 text-[15px] text-soft">New location under the {{ account.brandName }} brand</span>
        </button>
        <div
          v-else
          class="flex size-full min-h-[200px] flex-col items-center justify-center rounded-card border border-dashed border-field px-6 py-10 text-center md:min-h-[268px]"
        >
          <span class="grid size-14 place-items-center rounded-full bg-chip text-faint">
            <IconPlus :size="22" />
          </span>
          <span class="mt-4 text-[17px] font-bold text-soft">Add another shop</span>
          <span class="mt-1.5 text-[15px] text-soft">You can add more branches once we approve {{ account.brandName }}.</span>
        </div>
      </li>
    </ul>

    <p
      class="pointer-events-none fixed inset-x-4 bottom-[calc(80px+16px+env(safe-area-inset-bottom))] z-40 mx-auto max-w-sm rounded-input bg-ink px-4 py-3 text-center text-sm font-semibold text-white shadow-auth-card transition-opacity lg:bottom-8"
      :class="message ? 'opacity-100' : 'opacity-0'"
      role="status"
    >
      {{ message }}
    </p>

    <ShopsFormDrawer
      v-model:open="drawerOpen"
      :shop="editing"
      @saved="onSaved"
    />
  </div>
</template>
