<script setup lang="ts">
import type { SetupTask } from '~/composables/useShopSetup'

const props = withDefaults(defineProps<{ task: SetupTask, primary?: boolean }>(), { primary: false })
const emit = defineEmits<{ action: [action: NonNullable<SetupTask['action']>] }>()
const done = computed(() => props.task.status === 'done')
</script>

<template>
  <li
    class="flex flex-col rounded-card border p-5 sm:p-6"
    :class="done ? 'border-g-100 bg-g-25' : 'border-line bg-surface'"
  >
    <div class="flex items-start justify-between gap-3">
      <span
        class="grid size-10 shrink-0 place-items-center rounded-input text-g-700"
        :class="done ? 'bg-surface' : 'bg-g-50'"
      >
        <IconMenuBook v-if="task.icon === 'menu'" />
        <IconClock v-else-if="task.icon === 'clock'" />
        <IconWhatsapp v-else-if="task.icon === 'whatsapp'" />
        <IconShoppingBag v-else-if="task.icon === 'bag'" />
        <IconFile
          v-else-if="task.icon === 'file'"
          :size="20"
        />
        <IconImage
          v-else-if="task.icon === 'image'"
          :size="20"
        />
        <IconShieldCheck
          v-else
          :size="20"
        />
      </span>
      <BaseTag :tone="done ? 'success' : 'neutral'">
        {{ task.tag }}
      </BaseTag>
    </div>

    <h3 class="mt-4 text-[17px] font-bold leading-[1.3] text-ink">
      {{ task.title }}
    </h3>
    <p class="mt-1.5 text-sm leading-[1.5] text-soft">
      {{ task.description }}
    </p>

    <div
      v-if="!done"
      class="mt-auto pt-5"
    >
      <BaseButton
        :to="task.action ? undefined : task.actionTo"
        :variant="primary ? 'primary' : 'light'"
        size="sm"
        :aria-haspopup="task.action ? 'dialog' : undefined"
        @click="task.action && emit('action', task.action)"
      >
        {{ task.actionLabel }}
        <span class="sr-only">: {{ task.title }}</span>
      </BaseButton>
    </div>
  </li>
</template>
