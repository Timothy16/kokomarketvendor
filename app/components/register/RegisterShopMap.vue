<script setup lang="ts">
import type { Map as MapLibreMap } from 'maplibre-gl'
import type { MapPoint } from '~/composables/useRegistration'
import 'maplibre-gl/dist/maplibre-gl.css'

/**
 * Shop location map (MapLibre + MapTiler tiles).
 * The pin always sits in the middle of the map: "Move pin" lets the vendor pan the map under it.
 * Typing a landmark moves the map there until the vendor moves the pin themselves.
 * Without a key, or if the tiles fail to load, a static placeholder is shown instead.
 */
const props = defineProps<{
  area: string
  landmark: string
}>()

const location = defineModel<MapPoint | null>('location', { default: null })
const moved = defineModel<boolean>('moved', { default: false })

const NAIROBI: MapPoint = { lng: 36.8219, lat: -1.2921 }
const MAP_STYLE = 'streets-v2-light'

const key = useRuntimeConfig().public.maptilerApiKey as string
const container = ref<HTMLDivElement | null>(null)
const ready = ref(false)
const failed = ref(!key)
const moving = ref(false)
const status = ref('')
let map: MapLibreMap | null = null

/** "Opposite Yaya Centre, Argwings Kodhek Rd" → title + detail lines on the pin label. */
const pinTitle = computed(() => props.landmark.split(',')[0]?.trim() || props.area || 'Your shop')
const pinDetail = computed(() => {
  const rest = props.landmark.split(',').slice(1).map(s => s.trim()).filter(Boolean)
  return [...rest, props.area].filter(Boolean).join(', ') || 'Nairobi'
})

function setInteractive(on: boolean) {
  if (!map) return
  const handlers = [map.dragPan, map.scrollZoom, map.boxZoom, map.doubleClickZoom, map.touchZoomRotate, map.keyboard]
  handlers.forEach(handler => (on ? handler.enable() : handler.disable()))
}

onMounted(async () => {
  if (!key || !container.value) return
  const { Map, AttributionControl } = await import('maplibre-gl')
  const start = location.value ?? NAIROBI
  map = new Map({
    container: container.value,
    style: `https://api.maptiler.com/maps/${MAP_STYLE}/style.json?key=${key}`,
    center: [start.lng, start.lat],
    zoom: location.value ? 16 : 13,
    attributionControl: false,
    dragRotate: false,
    pitchWithRotate: false,
  })
  map.addControl(new AttributionControl({ compact: true }), 'bottom-right')
  setInteractive(false)

  map.on('load', () => {
    ready.value = true
    if (!location.value && (props.landmark || props.area)) searchLandmark()
  })
  map.on('error', (event) => {
    // A bad key or blocked style means no map at all: fall back to the placeholder.
    if (!ready.value) {
      failed.value = true
      console.warn('[RegisterShopMap] map failed to load', event.error)
    }
  })
  map.on('moveend', () => {
    // Only moves made in "Move pin" mode count as placing the pin.
    if (!moving.value) return
    const center = map!.getCenter()
    location.value = { lng: center.lng, lat: center.lat }
    moved.value = true
  })
})

onBeforeUnmount(() => {
  map?.remove()
  map = null
})

function toggleMove() {
  moving.value = !moving.value
  setInteractive(moving.value)
  if (moving.value) {
    status.value = 'Drag the map, or use the arrow keys, until the pin is on your shop. Then press Done.'
    nextTick(() => map?.getCanvas().focus())
  }
  else if (map) {
    const center = map.getCenter()
    location.value = { lng: center.lng, lat: center.lat }
    moved.value = true
    status.value = 'Pin saved.'
  }
}

// Landmark search (MapTiler geocoding), limited to Kenya and biased to Nairobi.
let searchTimer: ReturnType<typeof setTimeout> | undefined
let searchAbort: AbortController | undefined

async function searchLandmark() {
  if (!map || !ready.value || moved.value) return
  const query = [props.landmark, props.area, 'Nairobi'].filter(Boolean).join(', ')
  searchAbort?.abort()
  searchAbort = new AbortController()
  try {
    const url = `https://api.maptiler.com/geocoding/${encodeURIComponent(query)}.json`
      + `?key=${key}&country=ke&limit=1&proximity=${NAIROBI.lng},${NAIROBI.lat}`
    const result = await $fetch<{ features: { center: [number, number] }[] }>(url, { signal: searchAbort.signal })
    const center = result.features[0]?.center
    if (!center || !map || moved.value) return
    map.flyTo({ center, zoom: 16, duration: 900 })
    location.value = { lng: center[0], lat: center[1] }
  }
  catch {
    // Search is a convenience: the vendor can still move the pin by hand.
  }
}

watch(() => [props.landmark, props.area], () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(searchLandmark, 700)
})
onBeforeUnmount(() => {
  clearTimeout(searchTimer)
  searchAbort?.abort()
})
</script>

<template>
  <div class="relative h-40 overflow-hidden rounded-input border border-line bg-chip sm:h-[146px]">
    <!-- Live map -->
    <div
      v-if="!failed"
      ref="container"
      class="absolute inset-0 [&_.maplibregl-canvas:focus-visible]:outline-none"
      role="region"
      :aria-label="moving ? 'Map. Use the arrow keys to move the map under the pin.' : 'Map showing your shop location'"
    />

    <!-- Placeholder: no key yet, or the map could not load -->
    <svg
      v-else
      class="absolute inset-0 size-full"
      viewBox="0 0 624 146"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <rect
        width="624"
        height="146"
        class="fill-chip"
      />
      <rect
        x="50"
        y="18"
        width="68"
        height="38"
        rx="4"
        class="fill-line"
      />
      <rect
        x="88"
        y="96"
        width="56"
        height="32"
        rx="4"
        class="fill-line"
      />
      <rect
        x="398"
        y="90"
        width="88"
        height="42"
        rx="4"
        class="fill-line"
      />
      <rect
        x="476"
        y="14"
        width="58"
        height="54"
        rx="4"
        class="fill-line"
      />
      <path
        d="M0 86h624M195 0v146M220 146L338 0M222 0l390 146"
        class="stroke-surface"
        stroke-width="9"
        fill="none"
      />
    </svg>

    <!-- Pin, always in the middle -->
    <div
      class="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full"
      aria-hidden="true"
    >
      <svg
        width="26"
        height="34"
        viewBox="0 0 26 34"
        class="drop-shadow"
      >
        <path
          d="M13 33s12-11 12-20A12 12 0 0 0 1 13c0 9 12 20 12 20z"
          class="fill-g-500 stroke-surface"
          stroke-width="2"
        />
        <circle
          cx="13"
          cy="13"
          r="4.5"
          class="fill-surface"
        />
      </svg>
    </div>

    <!-- Pin label -->
    <div
      v-if="!moving"
      class="pointer-events-none absolute left-1/2 top-1/2 ml-5 hidden max-w-[45%] -translate-y-[calc(100%+6px)] rounded-sm bg-surface px-2.5 py-1.5 shadow-md sm:block"
    >
      <p class="truncate text-xs font-bold leading-[1.3] text-ink">
        {{ pinTitle }}
      </p>
      <p class="truncate text-[11px] leading-[1.3] text-soft">
        {{ pinDetail }}
      </p>
    </div>

    <!-- Move pin -->
    <button
      type="button"
      class="absolute bottom-2.5 left-2.5 flex h-8 items-center gap-1.5 rounded-sm bg-surface px-2.5 text-xs font-bold text-g-700 shadow-sm transition-colors hover:bg-g-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 disabled:cursor-not-allowed disabled:text-faint"
      :disabled="failed || !ready"
      :aria-pressed="moving"
      @click="toggleMove"
    >
      <IconCheck
        v-if="moving"
        :size="14"
      />
      <IconMapPin
        v-else
        :size="14"
      />
      {{ moving ? 'Done' : 'Move pin' }}
      <span
        v-if="failed"
        class="font-semibold text-warning"
      >· Coming soon</span>
    </button>

    <p
      v-if="moving"
      class="pointer-events-none absolute inset-x-2.5 top-2.5 rounded-sm bg-surface/95 px-2.5 py-1.5 text-center text-xs font-semibold text-ink shadow-sm"
    >
      Drag the map to put the pin on your shop
    </p>

    <a
      v-if="!failed"
      href="https://www.maptiler.com"
      target="_blank"
      rel="noopener"
      class="absolute bottom-2.5 right-9 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
    >
      <!-- MapTiler's logo is required on the free plan; it is an external SVG, so a plain img. -->
      <img
        src="https://api.maptiler.com/resources/logo.svg"
        alt="MapTiler"
        width="67"
        height="20"
        class="h-5 w-auto"
      >
    </a>

    <p
      class="sr-only"
      aria-live="polite"
    >
      {{ status }}
    </p>
  </div>
</template>
