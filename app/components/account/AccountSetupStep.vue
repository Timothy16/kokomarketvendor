<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    description: string
    done: boolean
    actionLabel?: string
    actionTo?: string
    /** Only the first open step gets the solid primary button. */
    primary?: boolean
  }>(),
  { actionLabel: '', actionTo: '', primary: false },
)
</script>

<template>
  <li class="flex items-center gap-3.5 border-b border-line py-4 last:border-b-0 sm:gap-4">
    <span
      class="grid size-7 shrink-0 place-items-center self-start rounded-full sm:self-center"
      :class="done ? 'bg-g-500 text-white' : 'border-2 border-field'"
      aria-hidden="true"
    >
      <IconCheck
        v-if="done"
        :size="13"
      />
    </span>
    <div class="min-w-0 flex-1">
      <p
        class="text-h3 leading-[1.3]"
        :class="done ? 'text-soft' : 'text-ink'"
      >
        {{ title }}
        <span class="sr-only">({{ done ? 'done' : 'to do' }})</span>
      </p>
      <p class="mt-0.5 text-sm leading-[1.45] text-soft">
        {{ description }}
      </p>
    </div>
    <BaseButton
      v-if="!done && actionLabel && actionTo"
      :to="actionTo"
      :variant="primary ? 'primary' : 'light'"
      size="sm"
      class="shrink-0"
    >
      {{ actionLabel }}
    </BaseButton>
  </li>
</template>
