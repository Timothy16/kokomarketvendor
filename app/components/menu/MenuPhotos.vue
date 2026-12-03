<script setup lang="ts">
/** Item photos (up to 2): "Change" on each, "Add photo" while there's room. Shown from the device until the API exists. */
const props = defineProps<{ kind: 'meal' | 'grocery', name: string }>()
const photos = defineModel<string[]>({ required: true })

const input = ref<HTMLInputElement | null>(null)
/** Which photo is being changed; -1 adds a new one. */
const target = ref(-1)

function pick(index: number) {
  target.value = index
  input.value?.click()
}

function onFile(event: Event) {
  const el = event.target as HTMLInputElement
  const file = el.files?.[0]
  el.value = ''
  if (!file) return
  // TODO: connect API: upload the photo and keep its URL.
  const url = URL.createObjectURL(file)
  const next = [...photos.value]
  if (target.value >= 0) next[target.value] = url
  else next.push(url)
  photos.value = next.slice(0, MAX_PHOTOS)
}

const tile = 'relative h-[96px] w-[124px] shrink-0 overflow-hidden rounded-card sm:h-[112px] sm:w-[150px]'
</script>

<template>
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
      <button
        type="button"
        class="absolute bottom-2 right-2 rounded-sm bg-surface px-2.5 py-1 text-sm font-bold text-g-700 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
        @click="pick(i)"
      >
        Change<span class="sr-only"> photo {{ i + 1 }}</span>
      </button>
    </div>
    <button
      v-if="photos.length < MAX_PHOTOS"
      type="button"
      :class="[tile, 'flex flex-col items-center justify-center gap-1.5 border-[1.5px] border-dashed border-field bg-surface text-sm font-semibold text-soft transition-colors hover:border-g-500 hover:text-g-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500']"
      @click="pick(-1)"
    >
      <IconUpload :size="20" />
      Add photo
    </button>
    <input
      ref="input"
      type="file"
      accept="image/*"
      class="sr-only"
      tabindex="-1"
      aria-hidden="true"
      @change="onFile"
    >
  </div>
</template>
