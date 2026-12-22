<script setup lang="ts">
/**
 * Save button at the bottom of a settings card. Phones: pinned above the bottom nav while the card is on screen.
 * Inside a <form>, pass `submit` so Enter in a field saves too (listen to the form's submit, not `save`).
 */
const props = defineProps<{ label: string, loading?: boolean, submit?: boolean }>()
const emit = defineEmits<{ save: [] }>()
</script>

<template>
  <div class="sticky bottom-[calc(80px+env(safe-area-inset-bottom))] -mx-5 -mb-5 mt-6 flex justify-end rounded-b-card border-t border-line bg-surface px-5 py-3 sm:-mx-6 sm:-mb-6 sm:px-6 lg:static lg:mx-0 lg:mb-0 lg:border-0 lg:bg-transparent lg:p-0">
    <BaseButton
      :type="submit ? 'submit' : 'button'"
      :loading="loading"
      class="w-full sm:w-auto sm:min-w-[228px]"
      @click="!props.submit && emit('save')"
    >
      {{ label }}
    </BaseButton>
  </div>
</template>
