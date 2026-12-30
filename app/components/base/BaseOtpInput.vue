<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    id: string
    label: string
    length?: number
    error?: string
    /** Focus the first box when a dialog opens. */
    autofocus?: boolean
  }>(),
  { length: 6, error: '', autofocus: false },
)

/** Entered code. Empty boxes in the middle are stored as spaces; trailing blanks are trimmed. */
const model = defineModel<string>({ default: '' })
const boxes = ref<HTMLInputElement[]>([])

const digits = computed(() =>
  Array.from({ length: props.length }, (_, i) => (model.value[i] ?? '').trim()),
)

function setDigits(next: string[]) {
  model.value = next.slice(0, props.length).map(d => d || ' ').join('').trimEnd()
}

function focusBox(i: number) {
  const box = boxes.value[Math.max(0, Math.min(i, props.length - 1))]
  box?.focus()
  box?.select()
}

function onInput(i: number, event: Event) {
  const input = event.target as HTMLInputElement
  const typed = input.value.replace(/\D/g, '')
  if (!typed) {
    input.value = digits.value[i] ?? ''
    return
  }
  // Typing or autofill can deliver several digits into one box.
  const next = [...digits.value]
  for (const [offset, char] of [...typed].entries()) {
    if (i + offset < props.length) next[i + offset] = char
  }
  setDigits(next)
  input.value = next[i] ?? ''
  focusBox(i + typed.length)
}

function onKeydown(i: number, event: KeyboardEvent) {
  if (event.key === 'Backspace') {
    event.preventDefault()
    const next = [...digits.value]
    if (next[i]) {
      next[i] = ''
    }
    else if (i > 0) {
      next[i - 1] = ''
      focusBox(i - 1)
    }
    setDigits(next)
  }
  else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    focusBox(i - 1)
  }
  else if (event.key === 'ArrowRight') {
    event.preventDefault()
    focusBox(i + 1)
  }
}

function onPaste(event: ClipboardEvent) {
  const pasted = event.clipboardData?.getData('text').replace(/\D/g, '') ?? ''
  if (!pasted) return
  event.preventDefault()
  setDigits([...pasted])
  focusBox(pasted.length)
}

defineExpose({
  focus: () => {
    const firstEmpty = digits.value.findIndex(d => !d)
    focusBox(firstEmpty === -1 ? props.length - 1 : firstEmpty)
  },
})
</script>

<template>
  <fieldset>
    <legend
      :id="`${id}-label`"
      class="sr-only"
    >
      {{ label }}
    </legend>
    <div
      class="grid gap-2 sm:gap-2.5"
      :class="length === 4 ? 'grid-cols-4' : 'grid-cols-6'"
    >
      <input
        v-for="(digit, i) in digits"
        :id="i === 0 ? id : undefined"
        :key="i"
        ref="boxes"
        :value="digit"
        type="text"
        inputmode="numeric"
        pattern="[0-9]*"
        :maxlength="length"
        :autocomplete="i === 0 ? 'one-time-code' : 'off'"
        :autofocus="autofocus && i === 0"
        :aria-label="`Digit ${i + 1} of ${length}`"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="error ? `${id}-error` : undefined"
        class="h-[58px] w-full min-w-0 rounded-input border bg-surface text-center text-[22px] font-semibold text-ink outline-none transition-[border-color,box-shadow] duration-150 focus:border-[1.5px] disabled:cursor-not-allowed disabled:bg-app disabled:text-faint sm:h-[62px]"
        :class="error ? 'border-danger-solid' : 'border-field focus:border-g-500 focus:shadow-focus'"
        @input="onInput(i, $event)"
        @keydown="onKeydown(i, $event)"
        @paste="onPaste"
        @focus="($event.target as HTMLInputElement).select()"
      >
    </div>
    <p
      v-if="error"
      :id="`${id}-error`"
      class="mt-2 text-caption text-danger"
    >
      {{ error }}
    </p>
  </fieldset>
</template>
