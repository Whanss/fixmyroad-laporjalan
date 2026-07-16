<script setup lang="ts">
import type { ReportStatus } from '../types'

const props = defineProps<{ status: ReportStatus }>()

const getStatusClasses = () => {
  switch (props.status) {
    case 'menunggu': return 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200/80'
    case 'diverifikasi': return 'bg-blue-50 text-blue-700 border-blue-200/80 hover:bg-blue-100/80'
    case 'diproses': return 'bg-amber-50 text-amber-700 border-amber-200/80 hover:bg-amber-100/80'
    case 'selesai': return 'bg-emerald-50 text-emerald-700 border-emerald-200/80 hover:bg-emerald-100/80'
    case 'ditolak': return 'bg-red-50 text-red-700 border-red-200/80 hover:bg-red-100/80'
    default: return 'bg-slate-100 text-slate-700 border-slate-200'
  }
}

const getDotClasses = () => {
  switch (props.status) {
    case 'menunggu': return 'bg-slate-400'
    case 'diverifikasi': return 'bg-blue-500'
    case 'diproses': return 'bg-amber-500'
    case 'selesai': return 'bg-emerald-500'
    case 'ditolak': return 'bg-red-500'
    default: return 'bg-slate-400'
  }
}

const getTooltipText = () => {
  switch (props.status) {
    case 'menunggu': return 'Menunggu verifikasi awal petugas'
    case 'diverifikasi': return 'Laporan telah divalidasi'
    case 'diproses': return 'Sedang dalam pengerjaan teknis'
    case 'selesai': return 'Pengerjaan telah selesai'
    case 'ditolak': return 'Laporan tidak valid / spam'
    default: return ''
  }
}
</script>

<template>
  <div class="group relative inline-flex">
    <span :class="['inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold capitalize border whitespace-nowrap transition-all duration-200 cursor-default shadow-2xs', getStatusClasses()]">
      <span class="relative flex h-2 w-2 shrink-0">
        <span v-if="status === 'diproses' || status === 'diverifikasi'" :class="['animate-ping absolute inline-flex h-full w-full rounded-full opacity-75', getDotClasses()]"></span>
        <span :class="['relative inline-flex rounded-full h-2 w-2', getDotClasses()]"></span>
      </span>
      {{ status }}
    </span>
    
    <!-- Tooltip -->
    <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-slate-800 text-white text-[11px] font-medium rounded-xl shadow-xl whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible group-hover:-translate-y-1 transition-all duration-200 pointer-events-none z-50">
      {{ getTooltipText() }}
      <div class="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800" />
    </div>
  </div>
</template>
