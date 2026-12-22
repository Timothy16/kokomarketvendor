<script setup lang="ts">
/**
 * Item photos (up to 3, the first is the cover): "Change" and remove on each, "Add photo" while there's room.
 * With `upload`, each photo uploads as soon as it's picked and its id goes in `ids` (same order as the photos).
 */
const props = defineProps<{
  kind: 'meal' | 'grocery'
  name: string
  upload?: (file: File) => Promise<{ ok: true, id: string } | { ok: false, message: string }>
}>()
const photos = defineModel<string[]>({ required: true })
const ids = defineModel<string[]>('ids', { default: () => [] })
/** True while a photo uploads (the form waits for it before saving). */
const busy = defineModel<boolean>('busy', { default: false })

const input = ref<HTMLInputElement | null>(null)
/** Which photo is being changed; -1 adds a new one. */
const target = ref(-1)
/** The tile showing an upload in progress. */
const uploadingIndex = ref(-1)
const error = ref('')

function pick(index: number) {
  if (busy.value) return
  target.value = index
  input.value?.click()
}

function remove(index: number) {
  if (busy.value) return
  photos.value = photos.value.filter((_, i) => i !== index)
  ids.value = ids.value.filter((_, i) => i !== index)
  error.value = ''
}

async function onFile(event: Event) {
  const el = event.target as HTMLInputElement
  const file = el.files?.[0]
  el.value = ''
  if (!file) return
  error.value = ''
  const index = target.value >= 0 ? target.value : photos.value.length
  const before = { photos: [...photos.value], ids: [...ids.value] }
  const url = URL.createObjectURL(file)
  const next = [...photos.value]
  next[index] = url
  photos.value = next.slice(0, MAX_PHOTOS)
  if (!props.upload) return

  busy.value = true
  uploadingIndex.value = index
  const result = await props.upload(file)
  busy.value = false
  uploadingIndex.value = -1
  if (!result.ok) {
    // Put back what was there.
    photos.value = before.photos
    ids.value = before.ids
    error.value = result.message
    return
  }
  const nextIds = [...before.ids]
  nextIds[index] = result.id
  ids.value = nextIds.slice(0, MAX_PHOTOS)
}

const tile = 'relative h-[96px] w-[124px] shrink-0 overflow-hidden rounded-card sm:h-[112px] sm:w-[150px]'
</script>

<template>
  <div>
    <div class="flex flex-wrap gap-3 sm:gap-4">
      <div
        v-for="(src, i) in photos"
        :key="i"
        :class="tile"
      >
        <MenuThumb
          :src="src"
          :kind="props.kind"
          :alt="`${name || 'Item'} photo ${i + 1}`"
          class="size-full"
        />
        <span
          v-if="i === 0 && photos.length > 1"
          class="absolute left-2 top-2 rounded-sm bg-surface px-2 py-0.5 text-xs font-bold text-ink shadow-sm"
        >Cover</span>
        <span
          v-if="uploadingIndex === i"
          class="absolute inset-0 grid place-items-center bg-overlay text-sm font-bold text-white"
          role="status"
        >Uploading…</span>
        <template v-else>
          <button
            type="button"
            class="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-surface text-soft shadow-sm transition-colors hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 disabled:opacity-50"
            :disabled="busy"
            @click="remove(i)"
          >
            <IconX :size="14" />
            <span class="sr-only">Remove photo {{ i + 1 }}</span>
          </button>
          <button
            type="button"
            class="absolute bottom-2 right-2 rounded-sm bg-surface px-2.5 py-1 text-sm font-bold text-g-700 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 disabled:opacity-50"
            :disabled="busy"
            @click="pick(i)"
          >
            Change<span class="sr-only"> photo {{ i + 1 }}</span>
          </button>
        </template>
      </div>
      <button
        v-if="photos.length < MAX_PHOTOS"
        type="button"
        :class="[tile, 'flex flex-col items-center justify-center gap-1.5 border-[1.5px] border-dashed border-field bg-surface text-sm font-semibold text-soft transition-colors hover:border-g-500 hover:text-g-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 disabled:cursor-not-allowed disabled:opacity-50']"
        :disabled="busy"
        @click="pick(-1)"
      >
        <IconUpload :size="20" />
        Add photo
      </button>
      <input
        ref="input"
        type="file"
        :accept="upload ? 'image/jpeg,image/png' : 'image/*'"
        class="sr-only"
        tabindex="-1"
        aria-hidden="true"
        @change="onFile"
      >
    </div>
    <p
      v-if="error"
      class="mt-2 text-caption text-danger"
      role="alert"
    >
      {{ error }}
    </p>
    <p
      v-else-if="upload"
      class="mt-2 text-caption text-soft"
    >
      Up to {{ MAX_PHOTOS }} JPG or PNG photos, 5 MB each. The first is the cover.
    </p>
  </div>
</template>
