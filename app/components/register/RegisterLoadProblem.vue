<script setup lang="ts">
/** Shown when a sign-up step can't load its choices from the API. */
const props = defineProps<{ message: string }>()
const emit = defineEmits<{ retry: [] }>()
const ended = computed(() => props.message === SIGNUP_ENDED)
</script>

<template>
  <div
    class="rounded-card border border-danger-solid/30 bg-row-problem p-4 sm:px-5"
    role="alert"
  >
    <p class="text-[15px] font-bold leading-[1.35] text-ink">
      {{ ended ? 'Your sign-up session has ended' : 'We couldn\'t load this step' }}
    </p>
    <p class="mt-1 text-caption leading-[1.45] text-soft">
      {{ message }}
    </p>
    <div class="mt-3.5 flex flex-wrap gap-2.5">
      <template v-if="ended">
        <BaseButton
          size="sm"
          to="/login"
        >
          Log in
        </BaseButton>
        <BaseButton
          size="sm"
          variant="secondary"
          to="/register"
        >
          Start again
        </BaseButton>
      </template>
      <BaseButton
        v-else
        size="sm"
        variant="light"
        @click="emit('retry')"
      >
        Try again
      </BaseButton>
    </div>
  </div>
</template>
