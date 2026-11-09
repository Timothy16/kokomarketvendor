<script setup lang="ts">
const { account, isApproved, logOut, setPreviewState } = useVendorAccount()
const name = computed(() => shortName(account.value.ownerName))
const { failed, imageRef, onError } = useImageFallback(() => account.value.avatarUrl)
const isDev = import.meta.dev

const itemClass = 'flex w-full items-center gap-2.5 rounded-sm px-2.5 py-2 text-left text-sm font-semibold text-ink hover:bg-g-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500'
</script>

<template>
  <BasePopover
    align="right"
    :label="`Account menu for ${account.ownerName}`"
  >
    <template #trigger>
      <span class="flex items-center gap-2.5 rounded-full">
        <NuxtImg
          v-if="account.avatarUrl && !failed"
          ref="imageRef"
          :src="account.avatarUrl"
          alt=""
          width="36"
          height="36"
          densities="x1 x2"
          class="size-9 shrink-0 rounded-full object-cover"
          @error="onError"
        />
        <span
          v-else
          class="grid size-9 shrink-0 place-items-center rounded-full bg-g-50 text-label font-bold text-g-700"
          aria-hidden="true"
        >{{ name.slice(0, 1) }}</span>
        <span class="hidden whitespace-nowrap text-[15px] font-semibold text-ink md:inline">{{ name }}</span>
      </span>
    </template>

    <template #default="{ close }">
      <div class="min-w-[220px]">
        <p class="px-2.5 pb-2 pt-1.5 text-caption text-soft">
          Signed in as <span class="block font-semibold text-ink">{{ account.ownerName }}</span>
        </p>
        <button
          type="button"
          :class="itemClass"
          @click="logOut"
        >
          <IconLogOut />
          Log out
        </button>

        <!-- Development only: preview both account states with sample data. -->
        <div
          v-if="isDev"
          class="mt-1.5 border-t border-line pt-1.5"
        >
          <p class="px-2.5 py-1 text-overline uppercase text-faint">
            Preview (dev only)
          </p>
          <button
            type="button"
            :class="itemClass"
            :aria-pressed="!isApproved"
            @click="setPreviewState('in-review'); close(true)"
          >
            Not approved yet
            <IconCheck
              v-if="!isApproved"
              class="ml-auto text-g-500"
            />
          </button>
          <button
            type="button"
            :class="itemClass"
            :aria-pressed="isApproved"
            @click="setPreviewState('approved'); close(true)"
          >
            Approved, 2 shops
            <IconCheck
              v-if="isApproved"
              class="ml-auto text-g-500"
            />
          </button>
        </div>
      </div>
    </template>
  </BasePopover>
</template>
