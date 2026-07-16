<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ArrowRight, CheckCircle2, ClipboardList, Clock3, Plus, FileSearch, ShieldCheck, MapPin, Sparkles, HelpCircle, Activity } from 'lucide-vue-next'
import Paginator from 'primevue/paginator'
import Chart from 'chart.js/auto'
import { api, errorMessage } from '../services/api'
import { useAuthStore } from '../stores/auth'
import type { Report } from '../types'
import PageHeader from '../components/PageHeader.vue'
import StatCard from '../components/StatCard.vue'
import StatusBadge from '../components/StatusBadge.vue'
import ReportCard from '../components/ReportCard.vue'
import SkeletonLoader from '../components/SkeletonLoader.vue'

const auth = useAuthStore()
const reports = ref<Report[]>([])
const allMyReports = ref<Report[]>([])
const error = ref('')
const loading = ref(true)
const activeTab = ref('Semua')

const totalRecords = ref(0)
const first = ref(0)
const rows = ref(20)

const completed = ref(0)
const active = ref(0)
const waiting = ref(0)
const rejected = ref(0)

const statusCanvas = ref<HTMLCanvasElement | null>(null)
let statusChart: Chart | null = null

const tabs = ['Semua', 'Menunggu', 'Diproses', 'Selesai']

const filteredReports = computed(() => reports.value)

const renderMiniChart = () => {
  if (!statusCanvas.value) return
  statusChart?.destroy()

  const total = allMyReports.value.length || (completed.value + active.value + waiting.value + rejected.value)
  if (!total) return

  statusChart = new Chart(statusCanvas.value, {
    type: 'doughnut',
    data: {
      labels: ['Menunggu', 'Diproses', 'Selesai', 'Ditolak'],
      datasets: [{
        data: [waiting.value, active.value, completed.value, rejected.value],
        backgroundColor: ['#64748b', '#f59e0b', '#10b981', '#ef4444'],
        borderWidth: 2,
        borderColor: '#ffffff',
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.95)',
          titleFont: { family: 'Plus Jakarta Sans', size: 12, weight: 'bold' },
          bodyFont: { family: 'Plus Jakarta Sans', size: 11 },
          padding: 10,
          cornerRadius: 10,
        }
      },
      cutout: '74%',
      animation: { duration: 600, easing: 'easeOutQuart' }
    }
  })
}

async function load() {
  loading.value = true
  try { 
    let statusFilter = ''
    if (activeTab.value === 'Menunggu') statusFilter = 'menunggu'
    else if (activeTab.value === 'Selesai') statusFilter = 'selesai'

    const page = Math.floor(first.value / rows.value) + 1
    const [response, allRes] = await Promise.all([
      api.get('/reports', { 
        params: { 
          mine: true, 
          page, 
          limit: rows.value,
          ...(statusFilter ? { status: statusFilter } : {})
        } 
      }),
      page === 1 && activeTab.value === 'Semua' ? api.get('/reports', { params: { mine: true, limit: 100 } }) : Promise.resolve(null)
    ])
    
    let data = response.data.data
    if (activeTab.value === 'Diproses') {
      data = data.filter((item: Report) => ['diverifikasi', 'diproses'].includes(item.status))
    }
    
    reports.value = data
    totalRecords.value = response.data.meta?.total || 0
    
    if (allRes) {
      allMyReports.value = allRes.data.data || data
      const all = allMyReports.value
      completed.value = all.filter((item: Report) => item.status === 'selesai').length
      active.value = all.filter((item: Report) => ['diverifikasi', 'diproses'].includes(item.status)).length
      waiting.value = all.filter((item: Report) => item.status === 'menunggu').length
      rejected.value = all.filter((item: Report) => item.status === 'ditolak').length
      await nextTick()
      renderMiniChart()
    }
  }
  catch (requestError) { error.value = errorMessage(requestError) }
  finally { loading.value = false }
}

function onPageChange(event: any) {
  first.value = event.first
  rows.value = event.rows
  load()
}

watch(activeTab, () => {
  first.value = 0
  load()
})

onMounted(load)

onBeforeUnmount(() => {
  statusChart?.destroy()
})
</script>

<template>
  <div class="space-y-8 pb-20 font-sans">
    <PageHeader
      showTimeGreeting
      :userName="auth.user?.fullName?.split(' ')[0] || 'Warga'"
      title="Laporan Saya"
      description="Pantau status terkini, riwayat tindak lanjut, dan hasil perbaikan dari seluruh aduan infrastruktur yang Anda kirimkan."
    >
      <template #actions>
        <RouterLink to="/reports/new">
          <button class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs bg-blue-600 text-white hover:bg-blue-700 shadow-sm hover:shadow active:scale-95 transition-all">
            <Plus :size="16" />
            <span>Buat Laporan Baru</span>
          </button>
        </RouterLink>
      </template>
    </PageHeader>
    
    <div v-if="error" class="bg-red-50 text-red-700 p-4 rounded-2xl border border-red-200 font-semibold text-sm flex items-center gap-3 shadow-2xs">
      <ShieldCheck class="shrink-0 text-red-500" /> {{ error }}
    </div>

    <!-- Stat Cards Grid -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
      <StatCard label="Total Laporan" :value="allMyReports.length || reports.length" note="Seluruh tiket diajukan" :icon="ClipboardList" tone="primary" />
      <StatCard label="Dalam Penanganan" :value="active" note="Sedang diverifikasi / diproses" :icon="Clock3" tone="yellow" />
      <StatCard label="Selesai Ditangani" :value="completed" note="Laporan telah didokumentasikan" :icon="CheckCircle2" tone="green" />
    </div>

    <!-- 2-Column Section: Status Lifecycle Stepper & Quick Actions -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      <!-- Stepper Lifecycle Progress -->
      <article class="dashboard-card p-6 lg:col-span-2 flex flex-col justify-between">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 pb-4 border-b border-slate-100">
          <div>
            <h2 class="text-base font-bold text-slate-900 flex items-center gap-2">
              <Activity :size="18" class="text-blue-600" /> Alur Penyelesaian Laporan
            </h2>
            <p class="text-xs text-slate-500 mt-0.5">Tahapan proses verifikasi dan perbaikan lapangan oleh Dinas</p>
          </div>
          <span class="text-xs font-semibold px-3 py-1 bg-slate-100 text-slate-600 rounded-full w-fit">
            {{ allMyReports.length || reports.length }} Tiket Aktif
          </span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 my-auto py-2">
          
          <!-- Step 1: Menunggu -->
          <div class="relative bg-slate-50/80 rounded-2xl p-4 border border-slate-200/80 flex items-center gap-4">
            <div class="w-11 h-11 rounded-xl bg-slate-200/80 text-slate-700 font-bold flex items-center justify-center shrink-0">
              <span class="text-base">{{ waiting }}</span>
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-1.5 mb-0.5">
                <span class="w-2 h-2 rounded-full bg-slate-400"></span>
                <strong class="text-xs font-bold text-slate-800">Menunggu Verifikasi</strong>
              </div>
              <p class="text-[11px] text-slate-500 leading-tight">Pemeriksaan awal oleh admin dinas</p>
            </div>
          </div>

          <!-- Step 2: Diproses -->
          <div class="relative bg-amber-50/60 rounded-2xl p-4 border border-amber-200/80 flex items-center gap-4">
            <div class="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 font-bold flex items-center justify-center shrink-0">
              <span class="text-base">{{ active }}</span>
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-1.5 mb-0.5">
                <span class="relative flex h-2 w-2">
                  <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span class="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                </span>
                <strong class="text-xs font-bold text-slate-800">Sedang Diproses</strong>
              </div>
              <p class="text-[11px] text-slate-500 leading-tight">Tim teknis bekerja di lokasi</p>
            </div>
          </div>

          <!-- Step 3: Selesai -->
          <div class="relative bg-emerald-50/60 rounded-2xl p-4 border border-emerald-200/80 flex items-center gap-4">
            <div class="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center shrink-0">
              <span class="text-base">{{ completed }}</span>
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-1.5 mb-0.5">
                <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                <strong class="text-xs font-bold text-slate-800">Selesai Ditangani</strong>
              </div>
              <p class="text-[11px] text-slate-500 leading-tight">Perbaikan selesai & terverifikasi</p>
            </div>
          </div>

        </div>

        <div class="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span class="flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-red-500"></span>
            <span>Ditolak / Tidak Valid: <strong class="text-slate-800">{{ rejected }}</strong></span>
          </span>
          <RouterLink to="/panduan" class="text-blue-600 font-semibold hover:underline flex items-center gap-1">
            Pelajari standar verifikasi <ArrowRight :size="13" />
          </RouterLink>
        </div>
      </article>

      <!-- Mini Chart & Quick Actions Panel -->
      <article class="dashboard-card p-6 lg:col-span-1 flex flex-col justify-between">
        <h2 class="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Sparkles :size="18" class="text-amber-500" /> Aksi Cepat & Proporsi
        </h2>

        <div class="flex items-center gap-4 py-2 my-auto">
          <div class="w-24 h-24 relative shrink-0">
            <canvas ref="statusCanvas"></canvas>
            <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span class="text-xs font-extrabold text-slate-800">{{ allMyReports.length || reports.length }}</span>
            </div>
          </div>
          <div class="space-y-1.5 flex-1 min-w-0 text-xs">
            <div class="flex items-center justify-between">
              <span class="flex items-center gap-1.5 text-slate-600"><span class="w-2 h-2 rounded-full bg-amber-500"></span> Diproses</span>
              <strong class="font-bold text-slate-800">{{ active }}</strong>
            </div>
            <div class="flex items-center justify-between">
              <span class="flex items-center gap-1.5 text-slate-600"><span class="w-2 h-2 rounded-full bg-emerald-500"></span> Selesai</span>
              <strong class="font-bold text-slate-800">{{ completed }}</strong>
            </div>
            <div class="flex items-center justify-between">
              <span class="flex items-center gap-1.5 text-slate-600"><span class="w-2 h-2 rounded-full bg-slate-400"></span> Menunggu</span>
              <strong class="font-bold text-slate-800">{{ waiting }}</strong>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2.5 mt-6 pt-4 border-t border-slate-100">
          <RouterLink to="/peta-laporan" class="flex items-center justify-center gap-1.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors">
            <MapPin :size="15" class="text-blue-500" />
            <span>Peta Publik</span>
          </RouterLink>
          <RouterLink to="/panduan" class="flex items-center justify-center gap-1.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors">
            <HelpCircle :size="15" class="text-teal-500" />
            <span>Panduan</span>
          </RouterLink>
        </div>
      </article>

    </div>

    <!-- Tab Filter Bar -->
    <div class="flex items-center gap-2 bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200/80 w-fit overflow-x-auto max-w-full shadow-2xs">
      <button 
        v-for="tab in tabs" 
        :key="tab"
        @click="activeTab = tab"
        :class="['px-5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap', activeTab === tab ? 'bg-white text-blue-600 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900']"
      >
        {{ tab }}
      </button>
    </div>

    <!-- Desktop Table View -->
    <article class="bg-white border border-slate-200/80 shadow-2xs rounded-2xl overflow-hidden hidden md:flex flex-col">
      <header class="bg-slate-50/80 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
        <div>
          <h2 class="text-base font-bold text-slate-900">Daftar Tiket Laporan Saya</h2>
          <p class="text-xs text-slate-500 mt-0.5">Riwayat pengajuan pada kategori <span class="font-bold text-blue-600">{{ activeTab }}</span></p>
        </div>
        <span class="text-xs font-semibold bg-white border border-slate-200/80 px-3.5 py-1.5 rounded-xl shadow-2xs text-slate-700">
          {{ totalRecords || filteredReports.length }} Tiket
        </span>
      </header>
      
      <div class="p-0 overflow-x-auto bg-white">
        <div v-if="loading" class="p-6">
          <SkeletonLoader type="table-row" :count="5" />
        </div>
        
        <table v-else-if="filteredReports.length" class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50/60 border-b border-slate-100 text-slate-600 text-xs font-semibold uppercase tracking-wider">
              <th class="py-3.5 px-6 whitespace-nowrap w-28">ID Tiket</th>
              <th class="py-3.5 px-6 min-w-[260px]">Laporan Infrastruktur</th>
              <th class="py-3.5 px-6">Lokasi</th>
              <th class="py-3.5 px-6">Status</th>
              <th class="py-3.5 px-6">Tgl Masuk</th>
              <th class="py-3.5 px-6 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="report in filteredReports" :key="report.id" class="hover:bg-blue-50/40 transition-colors group">
              <td class="py-4 px-6 text-slate-900 font-bold text-sm">#{{ report.id }}</td>
              <td class="py-4 px-6">
                <strong class="block text-slate-900 font-bold text-sm mb-1 line-clamp-1 group-hover:text-blue-600 transition-colors">{{ report.title }}</strong>
                <span class="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100/80 inline-block capitalize">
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
                <RouterLink :to="`/reports/${report.id}`" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-700 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all shadow-2xs">
                  <span>Lihat Detail</span>
                  <ArrowRight :size="14" />
                </RouterLink>
              </td>
            </tr>
          </tbody>
        </table>
        
        <div v-else class="flex flex-col items-center justify-center py-20 text-slate-400 bg-white m-4 rounded-2xl border border-dashed border-slate-200">
          <FileSearch :size="44" class="mb-3 text-slate-300" />
          <p class="font-bold text-sm text-slate-700 mb-0.5">Belum ada laporan</p>
          <p class="text-xs text-slate-500 mb-4">Tidak ada aduan yang sesuai dengan status tab yang dipilih.</p>
          <RouterLink to="/reports/new">
            <button class="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 transition-colors">
              Buat Laporan Baru Sekarang
            </button>
          </RouterLink>
        </div>
      </div>
      
      <!-- Pagination Component -->
      <div class="border-t border-slate-100 p-3 bg-slate-50/60 flex items-center justify-between">
        <Paginator 
          :first="first" 
          :rows="rows" 
          :totalRecords="totalRecords" 
          :rowsPerPageOptions="[10, 20, 50]" 
          @page="onPageChange"
          template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
        />
      </div>
    </article>

    <!-- Mobile Card View -->
    <div class="md:hidden grid grid-cols-1 gap-4">
      <div v-if="loading"><SkeletonLoader type="card" :count="3" /></div>
      <ReportCard v-else-if="filteredReports.length" v-for="report in filteredReports" :key="report.id" :report="report" />
      <div v-else class="text-center py-16 bg-white border border-slate-200/80 rounded-2xl text-slate-500 shadow-2xs p-6">
        <FileSearch :size="40" class="mx-auto mb-3 text-slate-300" />
        <p class="font-bold text-sm text-slate-800 mb-1">Belum ada aduan</p>
        <p class="text-xs text-slate-500 mb-4">Mulai berpartisipasi dengan melaporkan masalah infrastruktur di wilayah Anda.</p>
        <RouterLink to="/reports/new">
          <button class="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-sm">
            Buat Laporan Baru
          </button>
        </RouterLink>
      </div>
    </div>
  </div>
</template>
