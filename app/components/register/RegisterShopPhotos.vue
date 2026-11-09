<script setup lang="ts">
import type { ImageUpload } from '~/composables/useRegistration'

/** "Logo and cover photo" field: one button that opens a panel with the two upload slots. Both optional. */
withDefaults(defineProps<{ id: string, label?: string }>(), { label: 'Logo and cover photo' })

const logo = defineModel<ImageUpload | null>('logo', { default: null })
const cover = defineModel<ImageUpload | null>('cover', { default: null })
const open = ref(false)

const summary = computed(() => {
  if (logo.value && cover.value) return 'Logo and cover added'
  if (logo.value) return 'Logo added'
  if (cover.value) return 'Cover photo added'
  return ''
})
</script>

<template>
  <div>
    <p
      :id="`${id}-label`"
      class="mb-[7px] text-label leading-[normal] text-ink"
    >
      {{ label }}
    </p>

    <button
      :id="id"
      type="button"
      class="flex h-[54px] w-full items-center gap-2.5 rounded-input border border-field bg-surface px-[14px] text-left transition-colors hover:bg-g-25 focus-visible:border-g-500 focus-visible:shadow-focus focus-visible:outline-none"
      :aria-labelledby="`${id}-label ${id}-text`"
      aria-haspopup="dialog"
      @click="open = true"
    >
      <template v-if="summary">
        <span class="flex shrink-0 items-center gap-1.5">
          <img
            v-if="logo"
            :src="logo.previewUrl"
            alt=""
            class="size-8 rounded-full object-cover"
          >
          <img
            v-if="cover"
            :src="cover.previewUrl"
            alt=""
            class="h-8 w-12 rounded-badge object-cover"
          >
        </span>
        <span
          :id="`${id}-text`"
          class="min-w-0 flex-1 truncate text-sm font-semibold text-ink"
        >{{ summary }}</span>
        <span class="text-label font-bold text-g-700">Edit</span>
      </template>
      <template v-else>
        <IconUpload class="text-g-700" />
        <span
          :id="`${id}-text`"
          class="text-[15px] font-bold text-g-700"
        >Upload photos</span>
      </template>
    </button>

    <BaseModal
      v-model:open="open"
      title="Logo and cover photo"
      description="Optional for now. Customers see these on your shop page. JPG, PNG or WebP, up to 5 MB."
    >
      <div class="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-3">
        <RegisterImageUpload
          :id="`${id}-logo`"
          v-model="logo"
          label="Logo"
          hint="Square"
          class="h-36"
        />
        <RegisterImageUpload
          :id="`${id}-cover`"
          v-model="cover"
          label="Cover photo"
          hint="1200 × 600"
          class="h-36"
        />
      </div>
      <template #footer>
        <BaseButton
          block
          @click="open = false"
        >
          Done
        </BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
