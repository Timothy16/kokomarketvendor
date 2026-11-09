<script setup lang="ts">
/**
 * Side panel on the native <dialog>: 520 wide from the right with `shadow-drawer`,
 * header / scrolling body / sticky footer. Full screen on phones.
 */
defineProps<{ title: string }>()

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

function onClick(event: MouseEvent) {
  if (event.target === dialog.value) open.value = false
}
</script>

<template>
  <dialog
    ref="dialog"
    :aria-labelledby="titleId"
    class="m-0 ml-auto h-dvh max-h-none w-full max-w-none bg-transparent p-0 text-ink backdrop:bg-overlay sm:w-drawer"
    @close="open = false"
    @click="onClick"
  >
    <div class="flex h-full flex-col bg-surface shadow-drawer">
      <header class="flex items-center justify-between gap-4 border-b border-line px-5 pb-4 pt-[max(16px,env(safe-area-inset-top))] sm:px-7 sm:pb-5 sm:pt-6">
        <h2
          :id="titleId"
          class="text-[22px] font-extrabold leading-[1.2] tracking-[-0.03em] text-ink sm:text-h2 sm:leading-[1.2]"
        >
          {{ title }}
        </h2>
        <BaseButton
          variant="secondary"
          size="icon"
          aria-label="Close"
          class="shrink-0"
          @click="open = false"
        >
          <IconX />
        </BaseButton>
      </header>

      <div class="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
        <slot />
      </div>

      <footer
        v-if="$slots.footer"
        class="flex gap-3 border-t border-line px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-4 sm:px-7 sm:pb-6 sm:pt-5"
      >
        <slot name="footer" />
      </footer>
    </div>
  </dialog>
</template>
