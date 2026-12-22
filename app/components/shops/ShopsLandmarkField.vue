<script setup lang="ts">
import type { ShopPin } from '#shared/types/vendor-api'

/**
 * Landmark field with place suggestions (MapTiler geocoding, Kenya, nearest Nairobi first).
 * Picking a suggestion fills the field and sets the pin; typing again clears the pin.
 */
withDefaults(defineProps<{ id: string, label: string, placeholder?: string, error?: string }>(), { placeholder: '', error: '' })

const landmark = defineModel<string>({ required: true })
const pin = defineModel<ShopPin | null>('pin', { required: true })

interface Place { id: string, name: string, detail: string, pin: ShopPin }

const key = useRuntimeConfig().public.maptilerApiKey as string
const NAIROBI = '36.8219,-1.2921'
const places = ref<Place[]>([])
const open = ref(false)
const active = ref(-1)
let timer: ReturnType<typeof setTimeout> | undefined
let abort: AbortController | undefined

async function search(query: string) {
  abort?.abort()
  abort = new AbortController()
  try {
    const url = `https://api.maptiler.com/geocoding/${encodeURIComponent(query)}.json`
      + `?key=${key}&country=ke&limit=5&autocomplete=true&proximity=${NAIROBI}&language=en`
    const result = await $fetch<{ features: { id: string, text: string, place_name: string, center: [number, number] }[] }>(url, { signal: abort.signal })
    places.value = result.features.map(f => ({
      id: f.id,
      name: f.text,
      detail: f.place_name.replace(/^[^,]*,\s*/, '').replace(/,\s*Kenya$/, ''),
      pin: { latitude: f.center[1], longitude: f.center[0] },
    }))
    active.value = -1
    open.value = places.value.length > 0
  }
  catch {
    // Suggestions are a help: the vendor can still type the landmark.
  }
}

function onInput() {
  pin.value = null
  clearTimeout(timer)
  const query = landmark.value.trim()
  if (!key || query.length < 3) {
    open.value = false
    return
  }
  timer = setTimeout(() => search(query), 300)
}

function choose(place: Place) {
  landmark.value = place.detail ? `${place.name}, ${place.detail}` : place.name
  pin.value = place.pin
  open.value = false
}

function onKeydown(event: KeyboardEvent) {
  if (!open.value) return
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    const step = event.key === 'ArrowDown' ? 1 : -1
    active.value = (active.value + step + places.value.length) % places.value.length
  }
  else if (event.key === 'Enter' && active.value >= 0) {
    event.preventDefault()
    event.stopPropagation()
    choose(places.value[active.value]!)
  }
  else if (event.key === 'Escape') {
    event.stopPropagation()
    open.value = false
  }
}

onBeforeUnmount(() => {
  clearTimeout(timer)
  abort?.abort()
})
</script>

<template>
  <div class="relative">
    <BaseInput
      :id="id"
      v-model="landmark"
      :label="label"
      :placeholder="placeholder"
      :error="error"
      autocomplete="off"
      role="combobox"
      aria-autocomplete="list"
      :aria-expanded="open"
      :aria-controls="`${id}-list`"
      :aria-activedescendant="open && active >= 0 ? `${id}-option-${active}` : undefined"
      @input="onInput"
      @keydown="onKeydown"
      @blur="open = false"
    >
      <template #leading>
        <IconMapPin :size="18" />
      </template>
    </BaseInput>
    <ul
      v-show="open"
      :id="`${id}-list`"
      role="listbox"
      :aria-label="`${label} suggestions`"
      class="absolute inset-x-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-input border border-line bg-surface p-1.5 shadow-auth-card"
    >
      <li
        v-for="(place, i) in places"
        :id="`${id}-option-${i}`"
        :key="place.id"
        role="option"
        :aria-selected="i === active"
        class="flex cursor-pointer items-start gap-2.5 rounded-sm px-3 py-2.5"
        :class="i === active ? 'bg-g-50' : 'hover:bg-g-25'"
        @mousedown.prevent="choose(place)"
      >
        <IconMapPin
          :size="16"
          class="mt-0.5 shrink-0 text-soft"
        />
        <span class="min-w-0">
          <span class="block truncate text-[15px] font-semibold text-ink">{{ place.name }}</span>
          <span
            v-if="place.detail"
            class="block truncate text-caption text-soft"
          >{{ place.detail }}</span>
        </span>
      </li>
    </ul>
  </div>
</template>
