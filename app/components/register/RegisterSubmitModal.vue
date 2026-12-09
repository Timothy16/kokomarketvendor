<script setup lang="ts">
/**
 * "Ready to submit?" check before the shop goes for review.
 * Recaps the shop, then says what happens next so the vendor knows what to expect.
 */
withDefaults(
  defineProps<{
    shopName?: string
    summary?: string
    email?: string
    pending?: boolean
  }>(),
  { shopName: '', summary: '', email: '', pending: false },
)

const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ confirm: [] }>()
</script>

<template>
  <BaseModal
    v-model:open="open"
    title="Ready to send your shop for review?"
    description="You've done the hard part. Here's what happens next."
  >
    <template #icon>
      <span
        class="mb-4 ml-2 mt-2 grid size-14 place-items-center rounded-full bg-g-50 text-g-700 ring-8 ring-g-25 sm:size-16"
        aria-hidden="true"
      >
        <IconShieldCheck :size="26" />
      </span>
    </template>

    <div
      v-if="shopName"
      class="flex items-center gap-3 rounded-card border border-line px-4 py-3"
    >
      <span
        class="grid size-10 shrink-0 place-items-center rounded-full bg-g-50 text-g-700"
        aria-hidden="true"
      >
        <IconStore :size="18" />
      </span>
      <div class="min-w-0">
        <p class="truncate text-[15px] font-bold leading-[normal] text-ink">
          {{ shopName }}
        </p>
        <p
          v-if="summary"
          class="mt-0.5 truncate text-caption text-soft"
        >
          {{ summary }}
        </p>
      </div>
    </div>

    <ol class="mt-5 flex flex-col gap-4">
      <li class="flex gap-3">
        <span
          class="grid size-7 shrink-0 place-items-center rounded-full bg-g-50 text-xs font-bold text-g-700"
          aria-hidden="true"
        >1</span>
        <div>
          <p class="text-body font-semibold text-ink">
            We check your details
          </p>
          <p class="mt-0.5 text-caption leading-[1.45] text-soft">
            Our team reviews your business in 1–2 working days.
          </p>
        </div>
      </li>
      <li class="flex gap-3">
        <span
          class="grid size-7 shrink-0 place-items-center rounded-full bg-g-50 text-xs font-bold text-g-700"
          aria-hidden="true"
        >2</span>
        <div>
          <p class="text-body font-semibold text-ink">
            We let you know
          </p>
          <p class="mt-0.5 break-words text-caption leading-[1.45] text-soft">
            <template v-if="email">
              You'll get an email at <span class="font-semibold text-ink">{{ email }}</span>.
            </template>
            <template v-else>
              You'll get an email as soon as we're done.
            </template>
          </p>
        </div>
      </li>
      <li class="flex gap-3">
        <span
          class="grid size-7 shrink-0 place-items-center rounded-full bg-g-50 text-xs font-bold text-g-700"
          aria-hidden="true"
        >3</span>
        <div>
          <p class="text-body font-semibold text-ink">
            Get your shop ready
          </p>
          <p class="mt-0.5 text-caption leading-[1.45] text-soft">
            Meanwhile, open your dashboard and start adding your menu.
          </p>
        </div>
      </li>
    </ol>

    <p class="mt-5 flex items-start gap-2 rounded-input bg-app px-3.5 py-3 text-caption leading-[1.45] text-soft">
      <IconInfo
        :size="15"
        class="mt-0.5 shrink-0 text-g-700"
      />
      You can't edit these details while we review them.
    </p>

    <template #footer>
      <BaseButton
        variant="secondary"
        class="w-[120px] shrink-0 sm:w-[200px]"
        :disabled="pending"
        @click="open = false"
      >
        Not yet
      </BaseButton>
      <BaseButton
        class="flex-1"
        :loading="pending"
        @click="emit('confirm')"
      >
        Yes, submit
      </BaseButton>
    </template>
  </BaseModal>
</template>
