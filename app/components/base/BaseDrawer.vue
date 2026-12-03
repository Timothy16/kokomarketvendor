<script setup lang="ts">
/**
 * Side panel on the native <dialog>: header / scrolling body / sticky footer.
 * Desktop: 520 wide, slides in from the right with `shadow-drawer`.
 * Phones: full-screen sheet that rises from the bottom.
 * The backdrop fades, the panel glides in (700ms, out-expo) and the content follows a beat later.
 */
withDefaults(defineProps<{ title: string, description?: string }>(), { description: '' })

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
    <!-- Overlay: fades in, click to close -->
    <div
      class="absolute inset-0 bg-overlay transition-opacity ease-out"
      :class="visible ? 'opacity-100 duration-500' : 'opacity-0 duration-300'"
      aria-hidden="true"
      @click="open = false"
    />

    <!-- Panel -->
    <div
      class="absolute inset-x-0 bottom-0 top-0 flex flex-col bg-surface shadow-drawer transition-transform will-change-transform sm:left-auto sm:w-drawer"
      :class="visible
        ? 'translate-x-0 translate-y-0 duration-700 ease-out-expo'
        : 'translate-y-full duration-300 ease-in sm:translate-x-full sm:translate-y-0'"
    >
      <header class="flex items-center justify-between gap-4 border-b border-line px-5 pb-4 pt-[max(16px,env(safe-area-inset-top))] sm:px-7 sm:pb-5 sm:pt-6">
        <div class="min-w-0 flex-1">
          <h2
            :id="titleId"
            class="text-[22px] font-extrabold leading-[1.2] tracking-[-0.03em] text-ink sm:text-h2 sm:leading-[1.2]"
          >
            {{ title }}
          </h2>
          <p
            v-if="description"
            class="mt-1 text-sm text-soft sm:text-[15px]"
          >
            {{ description }}
          </p>
        </div>
        <!-- Optional tag or action beside the close button -->
        <slot name="aside" />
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

      <!-- Content settles in just after the panel -->
      <div
        class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 transition-[opacity,transform] sm:px-7 sm:py-6"
        :class="visible ? 'translate-y-0 opacity-100 delay-150 duration-500 ease-out-expo' : 'translate-y-2 opacity-0 duration-150'"
      >
        <slot />
      </div>

      <footer
        v-if="$slots.footer"
        class="flex gap-3 border-t border-line bg-surface px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-4 sm:px-7 sm:pb-6 sm:pt-5"
      >
        <slot name="footer" />
      </footer>
    </div>
  </dialog>
</template>
