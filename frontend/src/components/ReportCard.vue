<script setup lang="ts">
import { ArrowUpRight, CalendarDays, MapPin, ThumbsUp } from 'lucide-vue-next'
import type { Report } from '../types'
import StatusBadge from './StatusBadge.vue'

const props = defineProps<{ report: Report }>()

const categoryLabels: Record<string, string> = {
  jalan_rusak: 'Jalan Rusak',
  rambu: 'Rambu Lalu Lintas',
  lampu_jalan: 'Lampu Penerangan',
  marka_jalan: 'Marka Jalan',
  drainase: 'Saluran Drainase',
  trotoar: 'Fasilitas Trotoar',
  jembatan: 'Struktur Jembatan',
  lainnya: 'Lainnya',
}

const getSeverityClass = (sev: string) => {
  if (sev === 'berat') return 'bg-red-500 text-white shadow-red-500/30'
  if (sev === 'sedang') return 'bg-amber-500 text-white shadow-amber-500/30'
  return 'bg-yellow-400 text-yellow-950 shadow-yellow-400/30'
}
</script>

<template>
  <RouterLink :to="`/reports/${report.id}`" class="group flex flex-col bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
    <!-- Card Image -->
    <div class="relative h-48 w-full bg-slate-100 overflow-hidden shrink-0">
      <img v-if="report.coverUrl" :src="report.coverUrl" :alt="report.title" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
      <div v-else class="absolute inset-0 flex flex-col items-center justify-center text-slate-400">
        <MapPin :size="32" class="mb-2 opacity-50" />
        <span class="text-xs font-semibold uppercase tracking-widest">No Image</span>
      </div>
      
      <!-- Severity Badge Overlay -->
      <div class="absolute top-4 right-4">
        <span :class="['px-3 py-1 text-xs font-bold uppercase tracking-widest rounded-full shadow-lg backdrop-blur-sm', getSeverityClass(report.severity)]">
          Prioritas {{ report.severity }}
        </span>
      </div>
    </div>

    <!-- Card Body -->
    <div class="p-5 flex flex-col flex-grow">
      <div class="flex items-center justify-between mb-3">
        <span class="text-xs font-bold text-primary-600 uppercase tracking-widest">{{ categoryLabels[report.category] || report.category }}</span>
        <StatusBadge :status="report.status" />
      </div>
      
      <h3 class="text-lg font-bold text-slate-900 mb-2 leading-snug group-hover:text-primary-600 transition-colors line-clamp-2">
        {{ report.title }}
      </h3>
      
      <p class="flex items-start gap-1.5 text-sm text-slate-500 mb-6 line-clamp-2">
        <MapPin :size="16" class="shrink-0 mt-0.5 text-slate-400" />
        {{ report.address || report.regionName }}
      </p>
      
      <!-- Card Footer -->
      <div class="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between text-slate-500">
        <div class="flex items-center gap-4 text-xs font-semibold">
          <span class="flex items-center gap-1.5">
            <CalendarDays :size="14" class="text-slate-400" />
            {{ new Date(report.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) }}
          </span>
          <span class="flex items-center gap-1.5" title="Dukungan Warga">
            <ThumbsUp :size="14" class="text-slate-400" />
            {{ report.upvoteCount }}
          </span>
        </div>
        
        <div class="w-8 h-8 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 group-hover:bg-primary-50 group-hover:text-primary-600 group-hover:border-primary-200 transition-colors">
          <ArrowUpRight :size="16" />
        </div>
      </div>
    </div>
  </RouterLink>
</template>
