<script setup lang="ts">
/**
 * Small floating menu (shop switcher, account menu).
 * Opens from the trigger, closes on outside click, Esc (focus returns to the trigger) or navigation.
 */
withDefaults(defineProps<{ align?: 'left' | 'right', label: string }>(), { align: 'left' })

const open = ref(false)
const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const panelId = useId()
const route = useRoute()

function close(returnFocus = false) {
  open.value = false
  if (returnFocus) trigger.value?.focus()
}

function onDocumentClick(event: MouseEvent) {
  if (open.value && root.value && !root.value.contains(event.target as Node)) close()
}

watch(() => route.fullPath, () => close())
onMounted(() => document.addEventListener('click', onDocumentClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocumentClick))
</script>

<template>
  <div
    ref="root"
    class="relative"
    @keydown.esc="close(true)"
  >
    <button
      ref="trigger"
      type="button"
      :aria-expanded="open"
      :aria-controls="panelId"
      :aria-label="label"
      class="w-full rounded-input text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
      @click="open = !open"
    >
      <slot
        name="trigger"
        :open="open"
      />
    </button>
    <div
      v-show="open"
      :id="panelId"
      class="absolute top-[calc(100%+6px)] z-30 min-w-full overflow-hidden rounded-input border border-line bg-surface p-1.5 shadow-auth-card"
      :class="align === 'right' ? 'right-0' : 'left-0'"
    >
      <slot :close="close" />
    </div>
  </div>
</template>
