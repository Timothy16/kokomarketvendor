<script setup lang="ts">
/**
 * Modal built on the native <dialog>: focus is trapped and the rest of the page is inert.
 * Phones: bottom sheet that rises up. From `sm`: centred modal (560 wide, rounded-modal, padding 32)
 * that fades and scales in. Same timing as BaseDrawer.
 */
withDefaults(
  defineProps<{
    title: string
    description?: string
  }>(),
  { description: '' },
)

const open = defineModel<boolean>('open', { default: false })
const dialog = ref<HTMLDialogElement | null>(null)
const titleId = useId()
const { visible, onCancel } = useDialogTransition(dialog, open)
</script>

<template>
  <dialog
    ref="dialog"
    :aria-labelledby="titleId"
    class="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden bg-transparent p-0 text-ink backdrop:bg-transparent"
    @cancel="onCancel"
    @close="open = false"
  >
    <div
      class="absolute inset-0 bg-overlay transition-opacity ease-out"
      :class="visible ? 'opacity-100 duration-500' : 'opacity-0 duration-300'"
      aria-hidden="true"
      @click="open = false"
    />

    <div class="pointer-events-none absolute inset-0 flex items-end justify-center sm:items-center sm:p-6">
      <div
        class="pointer-events-auto flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-modal bg-surface transition-[transform,opacity] will-change-transform sm:max-w-[560px] sm:rounded-modal"
        :class="visible
          ? 'translate-y-0 opacity-100 duration-700 ease-out-expo sm:scale-100'
          : 'translate-y-full duration-300 ease-in sm:translate-y-4 sm:scale-[0.97] sm:opacity-0'"
      >
        <header class="flex items-start gap-4 px-5 pb-1 pt-6 sm:px-8 sm:pt-8">
          <div class="min-w-0 flex-1">
            <!-- Optional icon above the title (e.g. the Packaging fee bag). -->
            <slot name="icon" />
            <h2
              :id="titleId"
              class="text-[22px] font-extrabold leading-[1.2] tracking-[-0.03em] text-ink sm:text-h2 sm:leading-[1.2]"
            >
              {{ title }}
            </h2>
            <p
              v-if="description"
              class="mt-1.5 text-body text-soft"
            >
              {{ description }}
            </p>
          </div>
          <BaseButton
            variant="secondary"
            size="icon"
            aria-label="Close"
            class="-mr-1 -mt-1 shrink-0"
            @click="open = false"
          >
            <IconX />
          </BaseButton>
        </header>

        <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-2 pt-5 sm:px-8">
          <slot />
        </div>

        <footer
          v-if="$slots.footer"
          class="flex gap-3 border-t border-line px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-4 sm:border-0 sm:px-8 sm:pb-8"
        >
          <slot name="footer" />
        </footer>
      </div>
    </div>
  </dialog>
</template>
