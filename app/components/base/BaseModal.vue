<script setup lang="ts">
/**
 * Modal built on the native <dialog>: focus is trapped, Esc closes it and the rest of the page is inert.
 * Phones get a bottom sheet; from `sm` up it is a centred modal (560 wide, rounded-modal, padding 32).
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

watch(open, (value) => {
  const el = dialog.value
  if (!el) return
  if (value && !el.open) el.showModal()
  if (!value && el.open) el.close()
}, { flush: 'post' })

onMounted(() => {
  if (open.value) dialog.value?.showModal()
})

/** Clicking the dark overlay (the dialog element itself, outside the panel) closes it. */
function onClick(event: MouseEvent) {
  if (event.target === dialog.value) open.value = false
}
</script>

<template>
  <dialog
    ref="dialog"
    :aria-labelledby="titleId"
    class="m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-hidden rounded-t-modal bg-transparent p-0 text-ink backdrop:bg-overlay sm:m-auto sm:max-w-[560px] sm:rounded-modal"
    @close="open = false"
    @click="onClick"
  >
    <div class="flex max-h-[92dvh] flex-col bg-surface">
      <header class="flex items-start gap-4 px-5 pb-1 pt-6 sm:px-8 sm:pt-8">
        <div class="min-w-0 flex-1">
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

      <div class="min-h-0 flex-1 overflow-y-auto px-5 pb-2 pt-5 sm:px-8">
        <slot />
      </div>

      <footer
        v-if="$slots.footer"
        class="flex gap-3 border-t border-line px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-4 sm:border-0 sm:px-8 sm:pb-8"
      >
        <slot name="footer" />
      </footer>
    </div>
  </dialog>
</template>
