<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ArrowRight, CheckCircle2, ClipboardList, Clock3, Search, Wrench, Map, List, ListFilter, ShieldAlert, RefreshCw, MapPin } from 'lucide-vue-next'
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
const refreshing = ref(false)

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
}).sort((a, b) => (({ berat: 0, sedang: 1, ringan: 2 } as Record<string, number>)[a.severity || 'ringan'] ?? 2) - (({ berat: 0, sedang: 1, ringan: 2 } as Record<string, number>)[b.severity || 'ringan'] ?? 2)))

const loadData = async (isRefresh = false) => {
  if (isRefresh) refreshing.value = true
  else loading.value = true
  error.value = ''
  try {
    const params = auth.user?.role === 'officer' ? { regionId: auth.user.regionId } : {}
    reports.value = (await api.get('/reports', { params })).data.data
  } catch (requestError) {
    error.value = errorMessage(requestError)
  } finally {
    loading.value = false
    refreshing.value = false
  }
}

onMounted(() => loadData())

const getSeverityClass = (sev: string) => {
  if (sev === 'berat') return 'bg-red-50 text-red-700 border-red-200'
  if (sev === 'sedang') return 'bg-amber-50 text-amber-700 border-amber-200'
  return 'bg-emerald-50 text-emerald-700 border-emerald-200'
}

const getSeverityHex = (sev: string) => {
  if (sev === 'berat') return '#ef4444'
  if (sev === 'sedang') return '#f59e0b'
  return '#10b981'
}

const customIcon = (sev: string) => L.icon({
  iconUrl: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="36" height="46" viewBox="0 0 30 38"><path fill="'+getSeverityHex(sev)+'" stroke="#ffffff" stroke-width="2.5" d="M15 1.5C7.54 1.5 1.5 7.54 1.5 15c0 10.2 13.5 21.5 13.5 21.5S28.5 25.2 28.5 15C28.5 7.54 22.46 1.5 15 1.5Z"/><circle cx="15" cy="15" r="5" fill="#ffffff"/></svg>')}`,
  iconSize: [36, 46],
  iconAnchor: [18, 46],
  popupAnchor: [0, -42],
})

const mapCenter = computed<[number, number]>(() => {
  if (filtered.value.length > 0 && filtered.value[0].lat && filtered.value[0].lng) {
    return [Number(filtered.value[0].lat), Number(filtered.value[0].lng)]
  }
  return [-8.7195, 116.2706]
})

const resetFilters = () => {
  status.value = null
  category.value = null
  severity.value = null
  search.value = ''
}
</script>

<template>
  <div class="space-y-8 pb-20 font-sans">
    <PageHeader
      showTimeGreeting
      :userName="auth.user?.fullName?.split(' ')[0] || 'Petugas'"
      title="Antrean Laporan"
      description="Tinjau daftar laporan warga berdasarkan urgensi, perbarui progres, dan kelola penanganan lapangan di wilayah Anda."
    >
      <template #actions>
        <button
          @click="loadData(true)"
          :disabled="refreshing || loading"
          class="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200/80 rounded-xl text-slate-700 hover:bg-slate-50 font-semibold text-xs shadow-2xs transition-all active:scale-95 disabled:opacity-50"
        >
          <RefreshCw :size="15" :class="{ 'animate-spin': refreshing }" />
          <span>Refresh Data</span>
        </button>
      </template>
    </PageHeader>
    
    <div v-if="error" class="bg-red-50 text-red-700 p-4 rounded-2xl border border-red-200 font-semibold text-sm flex items-center gap-3 shadow-2xs">
      <ShieldAlert class="shrink-0 text-red-500" /> {{ error }}
    </div>

    <!-- Stat Cards Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      <StatCard label="Total Laporan" :value="reports.length" note="Dalam cakupan tugas" :icon="ClipboardList" tone="primary" />
      <StatCard label="Perlu Ditinjau" :value="reports.filter((r) => r.status === 'menunggu').length" note="Menunggu verifikasi awal" :icon="Clock3" tone="yellow" />
      <StatCard label="Dalam Pekerjaan" :value="reports.filter((r) => r.status === 'diproses').length" note="Sedang ditangani tim teknis" :icon="Wrench" tone="plain" />
      <StatCard label="Selesai Ditangani" :value="reports.filter((r) => r.status === 'selesai').length" note="Hasil terdokumentasi" :icon="CheckCircle2" tone="green" />
    </div>

    <!-- Main Content Panel -->
    <article class="bg-white border border-slate-200/80 shadow-2xs rounded-2xl flex flex-col relative overflow-hidden">
      <!-- Toolbar -->
      <div class="bg-slate-50/60 p-6 border-b border-slate-100 space-y-4">
        
        <!-- Row 1: Search & View Toggle -->
        <div class="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
          <div class="relative flex-1 min-w-0 max-w-xl">
            <Search :size="18" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 z-10 pointer-events-none" />
            <InputText v-model="search" placeholder="Cari laporan, lokasi, atau deskripsi..." :style="{ paddingLeft: '2.5rem' }" class="w-full h-10 bg-white border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500 font-medium text-sm shadow-2xs" />
          </div>
          
          <div class="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/60 shrink-0 w-fit">
            <button @click="viewMode = 'table'" :class="['px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all', viewMode === 'table' ? 'bg-white text-blue-600 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900']">
              <List :size="15" /> Tabel
            </button>
            <button @click="viewMode = 'map'" :class="['px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all', viewMode === 'map' ? 'bg-white text-blue-600 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900']">
              <Map :size="15" /> Peta Interaktif
            </button>
          </div>
        </div>

        <!-- Row 2: Filters & Quick Reset -->
        <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div class="flex flex-wrap items-center gap-2.5 overflow-x-auto pb-1">
            <div class="flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-white px-3 py-1.5 rounded-xl border border-slate-200/80 shadow-2xs shrink-0">
              <ListFilter :size="15" class="text-blue-500" /> Filter
            </div>
            <Select v-model="status" :options="statuses" option-label="label" option-value="value" placeholder="Semua Status" showClear class="shrink-0 w-[165px] bg-white border border-slate-200/80 rounded-xl h-9 font-medium text-xs flex items-center shadow-2xs" />
            <Select v-model="category" :options="categories" option-label="label" option-value="value" placeholder="Semua Kategori" showClear class="shrink-0 w-[185px] bg-white border border-slate-200/80 rounded-xl h-9 font-medium text-xs flex items-center shadow-2xs" />
            <Select v-model="severity" :options="severities" option-label="label" option-value="value" placeholder="Semua Prioritas" showClear class="shrink-0 w-[170px] bg-white border border-slate-200/80 rounded-xl h-9 font-medium text-xs flex items-center shadow-2xs" />
            
            <button v-if="status || category || severity || search" @click="resetFilters" class="text-xs font-semibold text-blue-600 hover:text-blue-700 px-2 py-1 underline">
              Reset Filter
            </button>
          </div>
          
          <div class="text-xs font-semibold text-slate-500">
            Menampilkan <span class="text-slate-900 font-bold">{{ filtered.length }}</span> dari {{ reports.length }} Laporan
          </div>
        </div>
      </div>

      <!-- MAP VIEW -->
      <div v-if="viewMode === 'map'" class="h-[600px] w-full relative z-0">
        <LMap :zoom="13" :center="mapCenter" :use-global-leaflet="false">
          <LTileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            :max-zoom="19"
            :keep-buffer="8"
            attribution='&copy; OpenStreetMap contributors'
          />
          <LMarker v-for="report in filtered.filter(r => r.lat && r.lng)" :key="report.id" :lat-lng="[Number(report.lat!), Number(report.lng!)]" :icon="customIcon(report.severity)">
            <LPopup :options="{ className: 'custom-modern-popup min-w-[240px]' }">
              <div class="p-4">
                <div class="flex items-center justify-between gap-2 mb-2">
                  <span :class="['px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-full border', getSeverityClass(report.severity)]">
                    Prioritas {{ report.severity }}
                  </span>
                  <StatusBadge :status="report.status" />
                </div>
                
                <strong class="block font-bold text-slate-900 text-sm mb-1 leading-snug">{{ report.title }}</strong>
                <p class="flex items-start gap-1 text-xs text-slate-500 line-clamp-2 mb-4">
                  <MapPin :size="13" class="shrink-0 mt-0.5 text-slate-400" />
                  {{ report.address || report.regionName }}
                </p>
                
                <RouterLink :to="`/reports/${report.id}`" class="flex items-center justify-center gap-1.5 w-full text-center bg-blue-600 text-white text-xs font-bold py-2 px-3 rounded-xl hover:bg-blue-700 transition-colors shadow-2xs">
                  <span>Tinjau Laporan</span>
                  <ArrowRight :size="14" />
                </RouterLink>
              </div>
            </LPopup>
          </LMarker>
        </LMap>
      </div>

      <!-- TABLE / LIST VIEW -->
      <div v-else class="p-0 bg-white">
        <div v-if="loading" class="p-6">
          <SkeletonLoader type="table-row" :count="6" />
        </div>
        
        <div v-else-if="filtered.length">
          <!-- Mobile View -->
          <div class="block md:hidden p-4 space-y-4">
            <div v-for="report in filtered" :key="'m-' + report.id" class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs flex flex-col gap-3">
              <div class="flex justify-between items-center">
                <span :class="['px-2.5 py-0.5 text-xs font-bold uppercase rounded-full border', getSeverityClass(report.severity)]">
                  Prioritas {{ report.severity }}
                </span>
                <span class="text-xs text-slate-400 font-semibold font-mono">{{ new Date(report.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) }}</span>
              </div>
              
              <div>
                <strong class="block text-slate-900 font-bold text-sm mb-1">#{{ report.id }} &middot; {{ report.title }}</strong>
                <p class="text-xs text-slate-500 line-clamp-2 flex items-center gap-1">
                  <MapPin :size="13" class="shrink-0 text-slate-400" />
                  {{ report.address || report.regionName }}
                </p>
              </div>
              
              <div class="flex justify-between items-center mt-2 pt-3 border-t border-slate-100">
                <StatusBadge :status="report.status" />
                <RouterLink :to="`/reports/${report.id}`" class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 border border-blue-200/80 rounded-xl text-xs font-bold text-blue-600 hover:bg-blue-100 transition-colors shadow-2xs">
                  Tinjau <ArrowRight :size="14" />
                </RouterLink>
              </div>
            </div>
          </div>

          <!-- Desktop View: Clean Rounded Table -->
          <div class="hidden md:block overflow-x-auto">
            <table class="w-full text-left border-collapse min-w-[800px] bg-white">
              <thead class="bg-slate-50/80 text-slate-600 text-xs font-semibold uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th class="py-3.5 px-6 whitespace-nowrap w-28">Prioritas</th>
                  <th class="py-3.5 px-6 min-w-[240px]">Detail Laporan</th>
                  <th class="py-3.5 px-6">Lokasi</th>
                  <th class="py-3.5 px-6">Status</th>
                  <th class="py-3.5 px-6">Tgl Masuk</th>
                  <th class="py-3.5 px-6 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr v-for="report in filtered" :key="report.id" class="hover:bg-blue-50/40 transition-colors group">
                  <td class="py-4 px-6 whitespace-nowrap">
                    <span :class="['px-2.5 py-1 text-xs font-bold capitalize rounded-full border inline-block', getSeverityClass(report.severity)]">
                      {{ report.severity }}
                    </span>
                  </td>
                  <td class="py-4 px-6">
                    <strong class="block text-slate-900 font-bold mb-1 text-sm group-hover:text-blue-600 transition-colors">#{{ report.id }} &middot; {{ report.title }}</strong>
                    <span class="text-[11px] font-semibold text-blue-600 bg-blue-50 border border-blue-100/80 px-2 py-0.5 rounded-full inline-block capitalize">
                      {{ report.category.replaceAll('_', ' ') }}
                    </span>
                  </td>
                  <td class="py-4 px-6 text-xs text-slate-600 font-medium max-w-[220px] truncate" :title="report.address || report.regionName || ''">
                    <span class="flex items-center gap-1.5 truncate">
                      <MapPin :size="13" class="shrink-0 text-slate-400" />
                      <span class="truncate">{{ report.address || report.regionName }}</span>
                    </span>
                  </td>
                  <td class="py-4 px-6 whitespace-nowrap">
                    <StatusBadge :status="report.status" />
                  </td>
                  <td class="py-4 px-6 text-xs text-slate-500 font-medium whitespace-nowrap">
                    {{ new Date(report.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) }}
                  </td>
                  <td class="py-4 px-6 text-right whitespace-nowrap">
                    <RouterLink :to="`/reports/${report.id}`" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-700 bg-white hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all shadow-2xs">
                      <span>Tinjau</span>
                      <ArrowRight :size="14" />
                    </RouterLink>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        
        <div v-else class="flex flex-col items-center justify-center py-24 text-slate-400 bg-white">
          <Search :size="36" class="mb-3 text-slate-300" />
          <p class="font-bold text-sm text-slate-700 mb-1">Tidak ada laporan ditemukan</p>
          <p class="text-xs text-slate-500 mb-4">Tidak ada laporan yang sesuai dengan kriteria pencarian dan filter Anda.</p>
          <button @click="resetFilters" class="px-4 py-2 bg-slate-100 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-200 transition-colors">
            Reset Semua Filter
          </button>
        </div>
      </div>
      
    </article>
  </div>
</template>

<style>
/* Override leaflet popup styles to match modern rounded UI */
.custom-modern-popup .leaflet-popup-content-wrapper {
  padding: 0;
  border-radius: 16px !important;
  box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
  border: 1px solid #e2e8f0;
  overflow: hidden;
  background: #ffffff;
}
.custom-modern-popup .leaflet-popup-content {
  margin: 0;
  line-height: 1.5;
}
.custom-modern-popup .leaflet-popup-tip {
  box-shadow: none;
  background: #ffffff;
}
</style>
