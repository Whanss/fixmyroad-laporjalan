<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ArrowRight, CheckCircle2, ClipboardList, Clock3, Search, Wrench, Filter, Map, List, ListFilter, ShieldAlert } from 'lucide-vue-next'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import { api, errorMessage } from '../services/api'
import { useAuthStore } from '../stores/auth'
import type { Report, ReportStatus } from '../types'
import PageHeader from '../components/PageHeader.vue'
import StatCard from '../components/StatCard.vue'
import StatusBadge from '../components/StatusBadge.vue'
import SkeletonLoader from '../components/SkeletonLoader.vue'

// Map Components
import { LMap, LTileLayer, LMarker, LPopup } from '@vue-leaflet/vue-leaflet'
import L from 'leaflet'

const auth = useAuthStore()
const reports = ref<Report[]>([])
const status = ref<ReportStatus | null>(null)
const category = ref<string | null>(null)
const severity = ref<string | null>(null)
const search = ref('')
const error = ref('')
const loading = ref(true)

const viewMode = ref<'table' | 'map'>('table')

import { REPORT_CATEGORIES, REPORT_STATUSES, SEVERITY_LEVELS } from '../constants'
const statuses = REPORT_STATUSES.filter(s => s.value !== '')
const categories = REPORT_CATEGORIES.filter(c => c.value !== null)
const severities = SEVERITY_LEVELS.filter(s => s.value !== '')

const filtered = computed(() => reports.value.filter((item) => {
  const query = search.value.toLowerCase()
  return (!status.value || item.status === status.value)
    && (!category.value || item.category === category.value)
    && (!severity.value || item.severity === severity.value)
    && (!query || `${item.title} ${item.address}`.toLowerCase().includes(query))
}).sort((a, b) => ({ berat: 0, sedang: 1, ringan: 2 }[a.severity] - { berat: 0, sedang: 1, ringan: 2 }[b.severity])))

onMounted(async () => {
  loading.value = true
  try {
    const params = auth.user?.role === 'officer' ? { regionId: auth.user.regionId } : {}
    reports.value = (await api.get('/reports', { params })).data.data
  } catch (requestError) { error.value = errorMessage(requestError) }
  finally { loading.value = false }
})

const getSeverityClass = (sev: string) => {
  if (sev === 'berat') return 'bg-red-100 text-red-700 border-red-200'
  if (sev === 'sedang') return 'bg-amber-100 text-amber-700 border-amber-200'
  return 'bg-yellow-50 text-yellow-700 border-yellow-200'
}

const getSeverityHex = (sev: string) => {
  if (sev === 'berat') return '#ef4444'
  if (sev === 'sedang') return '#f59e0b'
  return '#eab308'
}

const customIcon = (sev: string) => L.icon({
  iconUrl: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="36" height="46" viewBox="0 0 30 38"><path fill="'+getSeverityHex(sev)+'" stroke="#ffffff" stroke-width="2" d="M15 1.5C7.54 1.5 1.5 7.54 1.5 15c0 10.2 13.5 21.5 13.5 21.5S28.5 25.2 28.5 15C28.5 7.54 22.46 1.5 15 1.5Z"/><circle cx="15" cy="15" r="5" fill="#ffffff"/></svg>')}`,
  iconSize: [36, 46],
  iconAnchor: [18, 46],
  popupAnchor: [0, -42],
})

const mapCenter = computed<[number, number]>(() => {
  if (filtered.value.length > 0 && filtered.value[0].lat && filtered.value[0].lng) {
    return [parseFloat(filtered.value[0].lat), parseFloat(filtered.value[0].lng)]
  }
  return [-8.7195, 116.2706]
})
</script>

<template>
  <div class="space-y-8 animate-fade-in pb-20">
    <PageHeader eyebrow="Operasional Penanganan" title="Antrean Laporan" description="Tinjau daftar laporan warga berdasarkan urgensi dan perbarui progres pekerjaan lapangan di wilayah Anda." />
    
    <div v-if="error" class="bg-red-50 text-red-700 p-4 rounded-2xl border border-red-100 font-medium flex items-center gap-3">
      <ShieldAlert class="shrink-0" /> {{ error }}
    </div>

    <!-- Stat Cards Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6">
      <StatCard label="Total Laporan" :value="reports.length" note="Dalam cakupan tugas" :icon="ClipboardList" tone="primary" />
      <StatCard label="Perlu Ditinjau" :value="reports.filter((r) => r.status === 'menunggu').length" note="Menunggu verifikasi awal" :icon="Clock3" tone="yellow" />
      <StatCard label="Dalam Pekerjaan" :value="reports.filter((r) => r.status === 'diproses').length" note="Sedang ditangani tim teknis" :icon="Wrench" tone="plain" />
      <StatCard label="Selesai Ditangani" :value="reports.filter((r) => r.status === 'selesai').length" note="Hasil terdokumentasi" :icon="CheckCircle2" tone="green" />
    </div>

    <!-- Main Content Panel -->
    <article class="bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden flex flex-col relative">
      <!-- Toolbar -->
      <div class="bg-slate-50/80 backdrop-blur-md p-6 border-b border-slate-100 space-y-4 relative z-10">
        
        <!-- Row 1: Search & View Toggle -->
        <div class="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
          <div class="relative flex-1 min-w-0">
            <Search :size="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 z-10 pointer-events-none" />
            <InputText v-model="search" placeholder="Cari laporan atau lokasi..." :style="{ paddingLeft: '2.75rem' }" class="w-full h-12 bg-white border-slate-200 rounded-xl focus:ring-primary-500 font-medium text-sm transition-all shadow-sm" />
          </div>
          
          <div class="flex items-center bg-white p-1 rounded-xl border border-slate-200 shadow-sm shrink-0 w-fit">
            <button @click="viewMode = 'table'" :class="['px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all', viewMode === 'table' ? 'bg-slate-100 text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700']">
              <List :size="16" /> Tabel
            </button>
            <button @click="viewMode = 'map'" :class="['px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all', viewMode === 'map' ? 'bg-primary-50 text-primary-700 shadow-sm' : 'text-slate-500 hover:text-slate-700']">
              <Map :size="16" /> Peta
            </button>
          </div>
        </div>

        <!-- Row 2: Filters — all in one line -->
        <div class="flex items-center gap-3 overflow-x-auto pb-1">
          <div class="flex items-center gap-2 text-sm font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200/50 shrink-0">
            <ListFilter :size="16" /> Filter
          </div>
          <Select v-model="status" :options="statuses" option-label="label" option-value="value" placeholder="Semua Status" showClear class="shrink-0 w-[170px] bg-white border-slate-200 rounded-xl shadow-sm h-10 font-medium text-sm flex items-center" />
          <Select v-model="category" :options="categories" option-label="label" option-value="value" placeholder="Semua Kategori" showClear class="shrink-0 w-[185px] bg-white border-slate-200 rounded-xl shadow-sm h-10 font-medium text-sm flex items-center" />
          <Select v-model="severity" :options="severities" option-label="label" option-value="value" placeholder="Semua Tingkat" showClear class="shrink-0 w-[180px] bg-white border-slate-200 rounded-xl shadow-sm h-10 font-medium text-sm flex items-center" />
        </div>
      </div>

      <!-- MAP VIEW -->
      <div v-if="viewMode === 'map'" class="h-[600px] w-full relative z-0">
        <LMap :zoom="13" :center="mapCenter" :use-global-leaflet="false">
          <LTileLayer
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            attribution='&copy; OpenStreetMap &copy; CARTO'
          />
          <LMarker v-for="report in filtered.filter(r => r.lat && r.lng)" :key="report.id" :lat-lng="[parseFloat(report.lat!), parseFloat(report.lng!)]" :icon="customIcon(report.severity)">
            <LPopup :options="{ className: 'custom-popup min-w-[200px]' }">
              <div class="p-3">
                <span :class="['px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border mb-2 inline-block', getSeverityClass(report.severity)]">
                  {{ report.severity }}
                </span>
                <strong class="block font-bold text-slate-900 mb-1 leading-tight">{{ report.title }}</strong>
                <p class="text-xs text-slate-500 line-clamp-2 mb-3">{{ report.address }}</p>
                <RouterLink :to="`/reports/${report.id}`" class="block w-full text-center bg-primary-600 text-white text-xs font-bold py-2 rounded-lg hover:bg-primary-700 transition-colors">
                  Lihat Detail
                </RouterLink>
              </div>
            </LPopup>
          </LMarker>
        </LMap>
      </div>

      <!-- TABLE VIEW -->
      <div v-else class="p-0 overflow-x-auto scrollbar-thin">
        <div v-if="loading" class="p-6">
          <SkeletonLoader type="table-row" :count="6" />
        </div>
        
        <table v-else-if="filtered.length" class="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr class="bg-slate-50/80 border-b border-slate-100">
              <th class="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">Prioritas</th>
              <th class="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-wider min-w-[220px]">Detail Laporan</th>
              <th class="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Lokasi</th>
              <th class="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Status</th>
              <th class="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Tgl Masuk</th>
              <th class="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="report in filtered" :key="report.id" class="hover:bg-slate-50/80 transition-colors group relative">
              <td class="py-5 px-6">
                <!-- Heatmap line logic simulated via badge -->
                <span :class="['px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border', getSeverityClass(report.severity)]">
                  {{ report.severity }}
                </span>
              </td>
              <td class="py-5 px-6">
                <strong class="block text-slate-900 font-bold mb-1.5 text-sm group-hover:text-primary-600 transition-colors">#{{ report.id }} &middot; {{ report.title }}</strong>
                <span class="text-[10px] font-bold text-primary-600 bg-primary-50 px-2 py-0.5 rounded uppercase tracking-wider border border-primary-100">
                  {{ report.category.replaceAll('_', ' ') }}
                </span>
              </td>
              <td class="py-5 px-6 text-sm text-slate-600 font-medium max-w-[200px] truncate" :title="report.address || report.regionName">
                {{ report.address || report.regionName }}
              </td>
              <td class="py-5 px-6">
                <StatusBadge :status="report.status" />
              </td>
              <td class="py-5 px-6 text-sm text-slate-500 font-medium whitespace-nowrap">
                {{ new Date(report.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) }}
              </td>
              <td class="py-5 px-6 text-right relative z-10">
                <RouterLink :to="`/reports/${report.id}`" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50 hover:text-primary-600 hover:border-primary-200 transition-all shadow-sm">
                  Tinjau <ArrowRight :size="16" />
                </RouterLink>
              </td>
            </tr>
          </tbody>
        </table>
        
        <div v-else class="flex flex-col items-center justify-center py-24 text-slate-400 bg-slate-50/30">
          <Search :size="64" class="mb-4 text-slate-300" />
          <p class="font-bold text-xl text-slate-700 mb-2">Tidak ada data ditemukan</p>
          <p class="text-sm">Tidak ada laporan yang sesuai dengan kriteria filter Anda.</p>
        </div>
      </div>
      
      <!-- Footer Info -->
      <div v-if="viewMode === 'table'" class="px-6 py-4 border-t border-slate-100 bg-slate-50/50 text-[11px] font-bold text-slate-500 uppercase tracking-widest text-right flex justify-between items-center">
        <span>Berdasarkan Filter</span>
        <span>Menampilkan {{ filtered.length }} dari {{ reports.length }} Laporan</span>
      </div>
    </article>
  </div>
</template>

<style>
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-in {
  animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

/* Override leaflet popup styles */
.custom-popup .leaflet-popup-content-wrapper {
  padding: 0;
  border-radius: 16px;
  box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
  border: 1px solid #f1f5f9;
  overflow: hidden;
}
.custom-popup .leaflet-popup-content {
  margin: 0;
  line-height: 1.5;
}
.custom-popup .leaflet-popup-tip {
  box-shadow: none;
}
</style>
