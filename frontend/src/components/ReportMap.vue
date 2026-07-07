<script setup lang="ts">
import { computed } from 'vue'
import { LMap, LMarker, LPopup, LTileLayer } from '@vue-leaflet/vue-leaflet'
import L from 'leaflet'
import type { Report } from '../types'
import { RouterLink } from 'vue-router'
import { ExternalLink, Calendar, MapPin } from 'lucide-vue-next'

const props = defineProps<{ reports: Report[] }>()

const center = computed<[number, number]>(() => {
  const first = props.reports[0]
  return first ? [first.lat, first.lng] : [-8.7195, 116.2706]
})

const getMarkerIcon = (severity: string) => {
  let color = '#3b82f6' // default blue
  if (severity === 'ringan') color = '#10b981' // emerald
  if (severity === 'sedang') color = '#f59e0b' // amber
  if (severity === 'berat') color = '#ef4444' // red
  
  const markerSvg = encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="36" height="46" viewBox="0 0 30 38">
      <filter id="glow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
      <path fill="${color}" stroke="#ffffff" stroke-width="2" filter="url(#glow)"
        d="M15 1.5C7.54 1.5 1.5 7.54 1.5 15c0 10.2 13.5 21.5 13.5 21.5S28.5 25.2 28.5 15C28.5 7.54 22.46 1.5 15 1.5Z"/>
      <circle cx="15" cy="15" r="5" fill="#ffffff"/>
    </svg>
  `)
  
  return L.icon({
    iconUrl: `data:image/svg+xml,${markerSvg}`,
    iconSize: [36, 46],
    iconAnchor: [18, 46],
    popupAnchor: [0, -42],
  })
}

const formatDate = (dateString: string) => {
  const d = new Date(dateString)
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(d)
}

const getSeverityLabel = (severity: string) => {
  switch (severity) {
    case 'ringan': return 'Ringan'
    case 'sedang': return 'Sedang'
    case 'berat': return 'Berat'
    default: return 'Tidak Diketahui'
  }
}

const getSeverityColor = (severity: string) => {
  switch (severity) {
    case 'ringan': return 'text-emerald-700 bg-emerald-100'
    case 'sedang': return 'text-amber-700 bg-amber-100'
    case 'berat': return 'text-red-700 bg-red-100'
    default: return 'text-slate-700 bg-slate-100'
  }
}
</script>

<template>
  <div class="w-full h-full relative z-0">
    <LMap class="w-full h-full z-0" :zoom="12" :center="center" :use-global-leaflet="false">
      <!-- Using CartoDB Voyager tile layer for a cleaner, modern look -->
      <LTileLayer
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
      />
      <LMarker
        v-for="report in reports"
        :key="report.id"
        :lat-lng="[report.lat, report.lng]"
        :icon="getMarkerIcon(report.severityLevel)"
      >
        <LPopup :options="{ className: 'custom-popup' }">
          <div class="p-1 min-w-[240px]">
            <img v-if="report.coverUrl" :src="report.coverUrl" class="w-full h-32 object-cover rounded-lg mb-3 shadow-sm" alt="Thumbnail" />
            
            <div class="flex items-center gap-2 mb-2">
              <span :class="['px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider', getSeverityColor(report.severityLevel)]">
                {{ getSeverityLabel(report.severityLevel) }}
              </span>
              <span class="text-[10px] font-semibold text-slate-500 uppercase tracking-wider bg-slate-100 px-2 py-0.5 rounded">
                {{ report.status }}
              </span>
            </div>
            
            <h4 class="font-bold text-slate-900 text-sm mb-2 leading-tight">{{ report.title }}</h4>
            
            <div class="flex flex-col gap-1.5 mb-4">
              <div class="flex items-start gap-1.5 text-slate-600 text-xs">
                <MapPin :size="14" class="shrink-0 mt-0.5" />
                <span class="line-clamp-2 leading-tight">{{ report.locationDesc }}</span>
              </div>
              <div class="flex items-center gap-1.5 text-slate-500 text-xs">
                <Calendar :size="14" />
                <span>{{ formatDate(report.createdAt) }}</span>
              </div>
            </div>
            
            <RouterLink :to="`/reports/${report.id}`" class="flex items-center justify-center gap-1.5 w-full py-2 bg-primary-600 hover:bg-primary-500 text-white text-xs font-bold rounded-lg transition-colors !text-white !no-underline shadow-sm">
              Lihat Detail Laporan <ExternalLink :size="14" />
            </RouterLink>
          </div>
        </LPopup>
      </LMarker>
    </LMap>
  </div>
</template>

<style>
/* Override leaflet popup styles */
.custom-popup .leaflet-popup-content-wrapper {
  padding: 0;
  border-radius: 16px;
  box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
  border: 1px solid #f1f5f9;
}
.custom-popup .leaflet-popup-content {
  margin: 12px;
  width: auto !important;
}
.custom-popup .leaflet-popup-tip {
  box-shadow: none;
}
/* Ensure the popup links don't inherit default blue color */
.custom-popup a {
  color: white !important;
}
</style>
