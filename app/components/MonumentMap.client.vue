<script setup lang="ts">
import type { LayerGroup, Map as LeafletMap, Marker } from 'leaflet'

export interface MapPoint {
  id: string
  title: string
  lat: number
  lng: number
  district?: string | null
  href?: string
}

const props = defineProps<{ points: MapPoint[], label: string, selected?: string, zoom?: number }>()
const { t } = useI18n()
const router = useRouter()
const element = useTemplateRef<HTMLDivElement>('element')
const markers = new Map<string, Marker>()
let leaflet: typeof import('leaflet') | undefined
let map: LeafletMap | undefined
let layer: LayerGroup | undefined

/** Popup built from DOM nodes, so titles are never parsed as HTML. */
function popup(point: MapPoint) {
  const box = document.createElement('div')
  const name = document.createElement('strong')
  name.textContent = point.title
  box.append(name)
  if (point.district) box.append(document.createElement('br'), point.district)
  if (point.href) {
    const link = document.createElement('a')
    link.href = point.href
    link.textContent = t('map.open')
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return
      event.preventDefault()
      router.push(point.href!)
    })
    box.append(document.createElement('br'), link)
  }
  return box
}

function draw() {
  if (!leaflet || !map || !layer) return
  layer.clearLayers()
  markers.clear()
  for (const point of props.points) {
    const icon = leaflet.divIcon({ className: '', html: '<span class="pin"></span>', iconSize: [20, 20] })
    // A pin without a page to open is decoration: not clickable and not in the tab order.
    const clickable = Boolean(point.href)
    const marker = leaflet.marker([point.lat, point.lng], { icon, title: point.title, alt: point.title, interactive: clickable, keyboard: clickable }).addTo(layer)
    if (point.href) marker.bindPopup(popup(point))
    markers.set(point.id, marker)
  }
  if (props.points.length) {
    map.fitBounds(props.points.map((p) => [p.lat, p.lng] as [number, number]), { padding: [10, 10], maxZoom: props.zoom ?? 10 })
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
  draw()
})
onBeforeUnmount(() => map?.remove())

watch(() => props.points, draw)
watch(() => props.selected, (id) => {
  const marker = id ? markers.get(id) : undefined
  if (!marker || !map) return
  map.setView(marker.getLatLng(), 11)
  marker.openPopup()
})
</script>

<template>
  <div ref="element" class="rounded-2xl border border-line" role="region" :aria-label="label" />
</template>
