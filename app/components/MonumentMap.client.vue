<script setup lang="ts">
import type { LayerGroup, Map as LeafletMap, Marker } from 'leaflet'

export interface MapPoint {
  id: string
  title: string
  lat: number
  lng: number
  district?: string | null
  cover?: string | null
  href?: string
}

const props = defineProps<{ points: MapPoint[], label: string, selected?: string, zoom?: number }>()
const { t } = useI18n()
const wrapper = useTemplateRef<HTMLDivElement>('wrapper')
const element = useTemplateRef<HTMLDivElement>('element')
const markers = new Map<string, { point: MapPoint, marker: Marker }>()
let leaflet: typeof import('leaflet') | undefined
let map: LeafletMap | undefined
let layer: LayerGroup | undefined

// The card that previews a pin's monument. It sits above the map, on whichever side of the pin has room.
const CARD_WIDTH = 240
const CARD_HEIGHT = 240
const card = ref<{ point: MapPoint & { href: string }, left: number, top: number, arrow: number, below: boolean }>()
let closing: ReturnType<typeof setTimeout> | undefined
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max))

function keep() {
  clearTimeout(closing)
}
function hide() {
  keep()
  card.value = undefined
}
// A short delay lets the pointer travel from the pin onto the card.
function hideSoon() {
  keep()
  closing = setTimeout(hide, 250)
}
function show(point: MapPoint) {
  const { href } = point
  if (!map || !href) return
  keep()
  const pin = map.latLngToContainerPoint([point.lat, point.lng])
  const left = clamp(pin.x - CARD_WIDTH / 2, 8, map.getSize().x - CARD_WIDTH - 8)
  const below = pin.y < CARD_HEIGHT + 24
  card.value = { point: { ...point, href }, left, top: below ? pin.y + 22 : pin.y - 22, arrow: clamp(pin.x - left, 16, CARD_WIDTH - 16), below }
}

async function focusCard(point: MapPoint) {
  show(point)
  await nextTick()
  wrapper.value?.querySelector<HTMLAnchorElement>('.map-card')?.focus()
}

function close() {
  const id = card.value?.point.id
  const inCard = document.activeElement?.classList.contains('map-card')
  if (inCard && id) markers.get(id)?.marker.getElement()?.focus()
  hide()
}

function draw() {
  if (!leaflet || !map || !layer) return
  hide()
  layer.clearLayers()
  markers.clear()
  // The view comes first: before the map has one, pins have no element to attach to.
  if (props.points.length) {
    map.fitBounds(props.points.map((p) => [p.lat, p.lng] as [number, number]), { padding: [10, 10], maxZoom: props.zoom ?? 10, animate: false })
  }
  for (const point of props.points) {
    const icon = leaflet.divIcon({ className: 'map-pin', html: '<span class="pin"></span>', iconSize: [20, 20] })
    // A pin without a page to open is decoration: not clickable and not in the tab order.
    const clickable = Boolean(point.href)
    const marker = leaflet.marker([point.lat, point.lng], { icon, interactive: clickable, keyboard: clickable, riseOnHover: true }).addTo(layer)
    markers.set(point.id, { point, marker })
    const pin = marker.getElement()
    if (!pin || !clickable) continue
    pin.setAttribute('aria-label', point.title)
    marker.on('mouseover click', () => show(point))
    marker.on('mouseout', hideSoon)
    pin.addEventListener('focus', () => show(point))
    pin.addEventListener('blur', hideSoon)
    pin.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return
      event.preventDefault()
      focusCard(point)
    })
  }
}

onMounted(async () => {
  leaflet = await import('leaflet')
  if (!element.value) return
  map = leaflet.map(element.value, { scrollWheelZoom: false, zoomSnap: 0.25 })
  // Drop Leaflet's own credit line (with its flag). The OpenStreetMap credit below is required and stays.
  map.attributionControl.setPrefix(false)
  leaflet.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 17,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map)
  layer = leaflet.layerGroup().addTo(map)
  // The card is placed in screen coordinates, so it closes when the map moves under it.
  map.on('movestart zoomstart click', hide)
  draw()
})
onBeforeUnmount(() => {
  keep()
  map?.remove()
})

watch(() => props.points, draw)
watch(() => props.selected, (id) => {
  const found = id ? markers.get(id) : undefined
  if (!found || !map) return
  map.setView(found.marker.getLatLng(), 11, { animate: false })
  show(found.point)
})
</script>

<template>
  <div ref="wrapper" class="relative isolate" @keydown.esc="close">
    <div ref="element" class="size-full rounded-2xl border border-line" role="region" :aria-label="label" />
    <Transition name="map-card">
      <div
        v-if="card"
        :key="card.point.id"
        class="absolute z-[1000]"
        :class="{ '-translate-y-full': !card.below }"
        :style="{ left: `${card.left}px`, top: `${card.top}px`, width: `${CARD_WIDTH}px` }"
        @mouseenter="keep"
        @mouseleave="hideSoon"
        @focusin="keep"
        @focusout="hideSoon"
      >
        <span class="map-card-arrow" :class="card.below ? '-top-1.5' : '-bottom-1.5'" :style="{ left: `${card.arrow}px` }" aria-hidden="true" />
        <NuxtLink :to="card.point.href" class="map-card group">
          <img v-if="card.point.cover" :src="`/photos/${card.point.cover}`" alt="" width="240" height="135" class="aspect-video w-full object-cover">
          <span class="block p-3">
            <span class="block font-serif leading-snug font-semibold group-hover:text-brand">{{ card.point.title }}</span>
            <span v-if="card.point.district" class="mt-0.5 block text-sm text-muted">{{ card.point.district }}</span>
            <span class="mt-2 block text-sm font-semibold text-brand">{{ t('map.open') }} <span aria-hidden="true">&#8594;</span></span>
          </span>
        </NuxtLink>
      </div>
    </Transition>
  </div>
</template>
