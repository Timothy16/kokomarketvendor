<script setup lang="ts">
const title = useVendorTitle()
const route = useRoute()
const parent = computed(() => route.meta.vendorParent)
const titleTag = computed(() => route.meta.vendorTitleTag?.() ?? null)

// Orders, Earnings and Complaints open only after approval, also from a link or a refresh.
// The page isn't rendered at all until then, so none of its data loads.
const { isApproved } = useVendorAccount()
const lockedFeature = computed(() => (isApproved.value ? null : route.meta.approvalFeature ?? null))
</script>

<!--
  Signed-in vendor app: white sidebar (desktop) or bottom nav (phones and tablets), top bar, bg-app content.
  On desktop the app sits in a rounded card like the auth pages, and only the content scrolls.
-->
<template>
  <div class="min-h-dvh bg-app lg:p-4">
    <div class="flex min-h-dvh w-full bg-app lg:h-[calc(100dvh-32px)] lg:min-h-0 lg:overflow-hidden lg:rounded-card lg:shadow-auth-card">
      <VendorSidebar class="hidden lg:flex" />
      <div class="flex min-w-0 flex-1 flex-col">
        <VendorTopBar />
        <main class="flex-1 px-4 pb-[calc(80px+32px+env(safe-area-inset-bottom))] pt-5 md:px-8 md:pt-7 lg:overflow-y-auto lg:pb-10">
          <!-- On desktop the title is in the top bar. -->
          <div class="mb-5 lg:hidden">
            <NuxtLink
              v-if="parent"
              :to="parent.to"
              class="mb-1.5 inline-flex items-center gap-1 rounded-sm text-sm font-semibold text-g-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            >
              <IconChevronLeft :size="16" />
              {{ parent.label }}
            </NuxtLink>
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <h1 class="text-[22px] font-extrabold leading-[1.2] tracking-[-0.03em] text-ink">
                {{ title }}
              </h1>
              <BaseTag
                v-if="titleTag && !lockedFeature"
                :tone="titleTag.tone"
              >
                {{ titleTag.label }}
              </BaseTag>
            </div>
          </div>
          <VendorLockedFeature
            v-if="lockedFeature"
            :feature="lockedFeature"
          />
          <slot v-else />
        </main>
      </div>
    </div>
    <VendorBottomNav class="lg:hidden" />
    <VendorToast />
    <OrdersDialogs />
  </div>
</template>
