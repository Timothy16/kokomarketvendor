<script setup lang="ts">
defineOptions({ inheritAttrs: false })

withDefaults(
  defineProps<{
    id: string
    label: string
    error?: string
    hint?: string
  }>(),
  { error: '', hint: '' },
)

const model = defineModel<string>({ default: '' })
const visible = ref(false)
const field = ref<{ focus: () => void } | null>(null)

defineExpose({ focus: () => field.value?.focus() })
</script>

<template>
  <BaseInput
    :id="id"
    ref="field"
    v-model="model"
    :label="label"
    :error="error"
    :hint="hint"
    :type="visible ? 'text' : 'password'"
    :class="{ 'tracking-[3px]': !visible && model }"
    v-bind="$attrs"
  >
    <template #trailing>
      <button
        type="button"
        class="grid size-9 place-items-center rounded-sm text-placeholder transition-colors hover:text-soft focus-visible:text-g-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
        :aria-label="visible ? 'Hide password' : 'Show password'"
        :aria-pressed="visible"
        :aria-controls="id"
        @click="visible = !visible"
      >
        <IconEyeOff v-if="visible" />
        <IconEye v-else />
      </button>
    </template>
  </BaseInput>
</template>
