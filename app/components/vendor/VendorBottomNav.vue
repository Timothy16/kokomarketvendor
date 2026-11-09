<script setup lang="ts">
/** Phone and tablet navigation: 80 high, fixed to the bottom. "More" opens a sheet with the rest. */
const { items, isActive } = useVendorNav()
const { logOut } = useVendorAccount()
const route = useRoute()

const MAIN = ['/dashboard', '/orders', '/menu', '/shops']
const mainItems = computed(() => items.value.filter(item => MAIN.includes(item.to)))
const moreItems = computed(() => items.value.filter(item => !MAIN.includes(item.to)))
const moreActive = computed(() => moreItems.value.some(item => isActive(item.to)) || isActive('/support'))
const moreBadge = computed(() => moreItems.value.reduce((sum, item) => sum + (item.badge?.count ?? 0), 0))

const moreOpen = ref(false)
watch(() => route.fullPath, () => (moreOpen.value = false))

// Short notice when a locked item is tapped.
const notice = ref('')
let noticeTimer: ReturnType<typeof setTimeout> | undefined
function showLocked(label: string) {
  notice.value = `${label} opens after your shop is approved.`
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => (notice.value = ''), 3000)
}
onBeforeUnmount(() => clearTimeout(noticeTimer))
</script>

<template>
  <nav
    class="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]"
    aria-label="Main"
  >
    <p
      class="pointer-events-none absolute inset-x-4 bottom-[calc(100%+12px)] mx-auto max-w-sm rounded-input bg-ink px-4 py-3 text-center text-sm font-semibold text-white shadow-auth-card transition-opacity"
      :class="notice ? 'opacity-100' : 'opacity-0'"
      role="status"
    >
      {{ notice }}
    </p>

    <ul class="mx-auto grid h-20 max-w-xl grid-cols-5">
      <li
        v-for="item in mainItems"
        :key="item.to"
      >
        <button
          v-if="item.locked"
          type="button"
          class="relative flex size-full flex-col items-center justify-center gap-1 text-[11px] font-semibold text-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-g-500"
          @click="showLocked(item.label)"
        >
          <span class="relative">
            <VendorNavIcon :name="item.icon" />
            <span class="absolute -right-2 -top-1.5 grid size-4 place-items-center rounded-full bg-surface text-faint">
              <IconLock :size="11" />
            </span>
          </span>
          {{ item.label }}
          <span class="sr-only">(after approval)</span>
        </button>
        <NuxtLink
          v-else
          :to="item.to"
          class="flex size-full flex-col items-center justify-center gap-1 text-[11px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-g-500"
          :class="isActive(item.to) ? 'text-g-700' : 'text-soft'"
          :aria-current="isActive(item.to) ? 'page' : undefined"
        >
          <span
            class="relative grid h-7 w-12 place-items-center rounded-full transition-colors"
            :class="{ 'bg-g-50': isActive(item.to) }"
          >
            <VendorNavIcon :name="item.icon" />
            <VendorNavBadge
              v-if="item.badge"
              :count="item.badge.count"
              :tone="item.badge.tone"
              label="new"
              size="sm"
              class="absolute -top-1.5 right-0.5"
            />
          </span>
          {{ item.label }}
        </NuxtLink>
      </li>
      <li>
        <button
          type="button"
          class="flex size-full flex-col items-center justify-center gap-1 text-[11px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-g-500"
          :class="moreActive ? 'text-g-700' : 'text-soft'"
          aria-haspopup="dialog"
          @click="moreOpen = true"
        >
          <span
            class="relative grid h-7 w-12 place-items-center rounded-full"
            :class="{ 'bg-g-50': moreActive }"
          >
            <IconMore />
            <span
              v-if="moreBadge"
              class="absolute right-2 top-0.5 size-2 rounded-full bg-faint"
              aria-hidden="true"
            />
          </span>
          More
        </button>
      </li>
    </ul>

    <BaseModal
      v-model:open="moreOpen"
      title="More"
    >
      <ul class="flex flex-col gap-1">
        <li
          v-for="item in moreItems"
          :key="item.to"
        >
          <span
            v-if="item.locked"
            class="flex h-12 items-center gap-3 rounded-input px-3 text-[15px] font-medium text-faint"
            aria-disabled="true"
          >
            <VendorNavIcon :name="item.icon" />
            <span class="flex-1">{{ item.label }}</span>
            <BaseTag size="sm">After approval</BaseTag>
          </span>
          <NuxtLink
            v-else
            :to="item.to"
            class="flex h-12 items-center gap-3 rounded-input px-3 text-[15px] font-medium text-ink hover:bg-g-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            :class="{ 'bg-g-50 font-semibold text-g-700': isActive(item.to) }"
          >
            <VendorNavIcon :name="item.icon" />
            <span class="flex-1">{{ item.label }}</span>
            <VendorNavBadge
              v-if="item.badge"
              :count="item.badge.count"
              :tone="item.badge.tone"
              label="open"
            />
            <IconChevronRight class="text-faint" />
          </NuxtLink>
        </li>
        <li>
          <NuxtLink
            to="/support"
            class="flex h-12 items-center gap-3 rounded-input px-3 text-[15px] font-medium text-ink hover:bg-g-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
          >
            <IconHelpCircle />
            <span class="flex-1">Help &amp; support</span>
            <IconChevronRight class="text-faint" />
          </NuxtLink>
        </li>
      </ul>
      <VendorAlertsCard class="mt-3" />
      <button
        type="button"
        class="mb-4 mt-3 flex h-12 w-full items-center gap-3 rounded-input px-3 text-left text-[15px] font-medium text-soft hover:bg-g-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
        @click="logOut"
      >
        <IconLogOut />
        Log out
      </button>
    </BaseModal>
  </nav>
</template>
