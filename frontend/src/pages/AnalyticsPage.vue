<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { BarChart3, CheckCircle2, Clock3, Download, FileText, RefreshCw, Layers, Sparkles } from 'lucide-vue-next'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Chart from 'chart.js/auto'
import { api, errorMessage } from '../services/api'
import type { AnalyticsFilter, AnalyticsSummary, Region } from '../types'
import PageHeader from '../components/PageHeader.vue'
import StatCard from '../components/StatCard.vue'

const summary = ref<AnalyticsSummary | null>(null)
const regions = ref<Region[]>([])
const loading = ref(true)
const exporting = ref(false)
const error = ref('')
const statusCanvas = ref<HTMLCanvasElement | null>(null)
const regionCanvas = ref<HTMLCanvasElement | null>(null)
let statusChart: Chart | null = null
let regionChart: Chart | null = null

const filters = ref<any>({
  regionId: null, dateFrom: null, dateTo: null, category: null, severity: null, status: null,
})

import { REPORT_CATEGORIES, REPORT_STATUSES, SEVERITY_LEVELS } from '../constants'
const categories = REPORT_CATEGORIES.filter(c => c.value !== null)
const statuses = REPORT_STATUSES.filter(s => s.value !== '')
const severities = SEVERITY_LEVELS.filter(s => s.value !== '')

function cleanParams() {
  return Object.fromEntries(Object.entries(filters.value).filter(([, value]) => value))
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const [summaryResponse, regionResponse] = await Promise.all([
      api.get('/analytics/summary', { params: cleanParams() }),
      api.get('/regions'),
    ])
    summary.value = summaryResponse.data.data
    regions.value = regionResponse.data.data
    await nextTick()
    renderCharts()
  } catch (requestError) {
    error.value = errorMessage(requestError)
  } finally {
    loading.value = false
  }
}

function renderCharts() {
  if (!summary.value) return
  statusChart?.destroy()
  regionChart?.destroy()
  
  if (statusCanvas.value) {
    statusChart = new Chart(statusCanvas.value, {
      type: 'doughnut',
      data: {
        labels: summary.value.byStatus.map((item) => item.label),
        datasets: [{ 
          data: summary.value.byStatus.map((item) => Number(item.total)), 
          backgroundColor: ['#eab308', '#3b82f6', '#8b5cf6', '#10b981', '#ef4444'], 
          borderWidth: 0,
          hoverOffset: 10
        }],
      },
      options: { 
        responsive: true, 
        maintainAspectRatio: false, 
        plugins: { 
          legend: { position: 'right', labels: { usePointStyle: true, padding: 20, font: { family: 'Plus Jakarta Sans', weight: 'bold', size: 12 } } },
          tooltip: {
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            titleFont: { family: 'Plus Jakarta Sans', size: 14, weight: 'bold' },
            bodyFont: { family: 'Plus Jakarta Sans', size: 13 },
            padding: 12,
            cornerRadius: 12,
          }
        },
        cutout: '75%',
        animation: { animateScale: true, animateRotate: true, duration: 2000, easing: 'easeOutQuart' }
      },
    })
  }
  
  if (regionCanvas.value) {
    // create gradient for bars
    const ctx = regionCanvas.value.getContext('2d');
    let gradientTotal = '#3b82f6';
    let gradientCompleted = '#10b981';
    
    if (ctx) {
      gradientTotal = ctx.createLinearGradient(0, 0, 0, 400) as any;
      (gradientTotal as any).addColorStop(0, '#60a5fa');
      (gradientTotal as any).addColorStop(1, '#2563eb');
      
      gradientCompleted = ctx.createLinearGradient(0, 0, 0, 400) as any;
      (gradientCompleted as any).addColorStop(0, '#34d399');
      (gradientCompleted as any).addColorStop(1, '#059669');
    }

    regionChart = new Chart(regionCanvas.value, {
      type: 'bar',
      data: {
        labels: summary.value.byRegion.map((item) => item.label),
        datasets: [
          { label: 'Total Laporan', data: summary.value.byRegion.map((item) => Number(item.total)), backgroundColor: gradientTotal, borderRadius: 6, barPercentage: 0.6, categoryPercentage: 0.8 },
          { label: 'Selesai', data: summary.value.byRegion.map((item) => Number(item.completed)), backgroundColor: gradientCompleted, borderRadius: 6, barPercentage: 0.6, categoryPercentage: 0.8 },
        ],
      },
      options: { 
        responsive: true, 
        maintainAspectRatio: false, 
        scales: { 
          y: { beginAtZero: true, grid: { color: '#f1f5f9', tickLength: 0 }, border: { display: false }, ticks: { precision: 0, font: { family: 'Plus Jakarta Sans', weight: 'bold' }, padding: 10 } },
          x: { grid: { display: false }, border: { display: false }, ticks: { font: { family: 'Plus Jakarta Sans', weight: 'bold' }, padding: 10 } }
        },
        plugins: {
          legend: { position: 'top', align: 'end', labels: { usePointStyle: true, boxWidth: 8, font: { family: 'Plus Jakarta Sans', weight: 'bold' }, padding: 20 } },
          tooltip: {
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            titleFont: { family: 'Plus Jakarta Sans', size: 14, weight: 'bold' },
            bodyFont: { family: 'Plus Jakarta Sans', size: 13 },
            padding: 12,
            cornerRadius: 12,
          }
        },
        animation: { duration: 2000, easing: 'easeOutQuart' }
      },
    })
  }
}

async function exportCsv() {
  exporting.value = true
  try {
    const response = await api.get('/analytics/export.csv', { params: cleanParams(), responseType: 'blob' })
    const url = URL.createObjectURL(response.data)
    const link = document.createElement('a')
    link.href = url
    link.download = `laporjalan-reports-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
  } catch (requestError) {
    error.value = errorMessage(requestError)
  } finally {
    exporting.value = false
  }
}

onMounted(load)
onBeforeUnmount(() => { statusChart?.destroy(); regionChart?.destroy() })
</script>

<template>
  <div class="space-y-8 animate-fade-in pb-20">
    <PageHeader eyebrow="Pelaporan dan Kinerja" title="Analisis Laporan" description="Pantau volume pengaduan, tingkat penyelesaian, dan metrik operasional harian.">
      <template #actions>
        <Button label="Unduh CSV Laporan" :loading="exporting" @click="exportCsv" class="bg-white text-slate-800 border-slate-200 hover:bg-slate-50 hover:border-slate-300 font-bold px-6 shadow-sm rounded-xl h-12">
          <template #icon><Download :size="18" class="mr-2 text-primary-600" /></template>
        </Button>
      </template>
    </PageHeader>

    <div v-if="error" class="bg-red-50 text-red-700 p-4 rounded-2xl border border-red-100 font-medium">
      {{ error }}
    </div>

    <!-- Premium Filter Panel with Animated Gradient Background -->
    <section class="relative rounded-3xl overflow-hidden p-6 shadow-xl shadow-slate-200/40 border border-slate-100 group">
      <div class="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 z-0"></div>
      <div class="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 z-0 mix-blend-overlay"></div>
      
      <!-- Animated Orbs -->
      <div class="absolute top-0 -left-20 w-64 h-64 bg-primary-500/20 rounded-full blur-3xl group-hover:bg-primary-500/30 transition-colors duration-700 z-0"></div>
      <div class="absolute -bottom-20 -right-20 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl group-hover:bg-blue-500/30 transition-colors duration-700 z-0"></div>
      
      <div class="relative z-10 flex flex-col sm:flex-row gap-4 items-end mb-6">
        <div>
          <h2 class="text-xl font-bold text-white flex items-center gap-2"><Sparkles class="text-primary-400" :size="20"/> Filter Analitik</h2>
          <p class="text-sm text-slate-400">Sesuaikan rentang waktu dan parameter data</p>
        </div>
      </div>
      
      <div class="relative z-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 items-end">
        <div>
          <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Mulai Tanggal</label>
          <InputText v-model="filters.dateFrom" type="date" fluid :style="{ color: 'white', backgroundColor: 'rgba(30,41,59,0.5)' }" class="border-slate-700 focus:ring-primary-500 h-11 rounded-xl" />
        </div>
        <div>
          <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Sampai Tanggal</label>
          <InputText v-model="filters.dateTo" type="date" fluid :style="{ color: 'white', backgroundColor: 'rgba(30,41,59,0.5)' }" class="border-slate-700 focus:ring-primary-500 h-11 rounded-xl" />
        </div>
        <div>
          <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Wilayah</label>
          <Select v-model="filters.regionId" :options="regions" option-label="name" option-value="id" placeholder="Semua Wilayah" showClear fluid :style="{ color: 'white', backgroundColor: 'rgba(30,41,59,0.5)' }" class="analytics-dark-select border-slate-700 focus:ring-primary-500 h-11 rounded-xl flex items-center" />
        </div>
        <div>
          <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Kategori</label>
          <Select v-model="filters.category" :options="categories" option-label="label" option-value="value" placeholder="Semua Kategori" showClear fluid :style="{ color: 'white', backgroundColor: 'rgba(30,41,59,0.5)' }" class="analytics-dark-select border-slate-700 focus:ring-primary-500 h-11 rounded-xl flex items-center" />
        </div>
        <div>
          <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Status</label>
          <Select v-model="filters.status" :options="statuses" option-label="label" option-value="value" placeholder="Semua Status" showClear fluid :style="{ color: 'white', backgroundColor: 'rgba(30,41,59,0.5)' }" class="analytics-dark-select border-slate-700 focus:ring-primary-500 h-11 rounded-xl flex items-center" />
        </div>
        <div>
          <Button label="Terapkan Filter" :loading="loading" @click="load" fluid class="bg-primary-600 border-none hover:bg-primary-500 text-white font-bold shadow-lg shadow-primary-500/20 h-11 rounded-xl transition-all hover:-translate-y-0.5" />
        </div>
      </div>
    </section>

    <div v-if="loading" class="flex flex-col items-center justify-center py-24 text-slate-400">
      <div class="relative w-16 h-16 flex items-center justify-center mb-4">
        <div class="absolute inset-0 border-4 border-slate-200 border-t-primary-600 rounded-full animate-spin"></div>
        <BarChart3 :size="24" class="text-primary-500" />
      </div>
      <p class="font-bold text-lg text-slate-700 mb-1">Memproses Data...</p>
      <p class="text-sm">Menyusun visualisasi analitik untuk Anda.</p>
    </div>
    
    <template v-else-if="summary">
      <!-- Overview Metrics - Animated Stat Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6">
        <StatCard class="hover:-translate-y-2 hover:shadow-2xl transition-all duration-300" label="Total Laporan" :value="summary.overview.total" note="Pada filter aktif" :icon="FileText" tone="navy" />
        <StatCard class="hover:-translate-y-2 hover:shadow-2xl transition-all duration-300" label="Tingkat Selesai" :value="`${summary.overview.completionRate}%`" note="Laporan terselesaikan" :icon="CheckCircle2" tone="green" />
        <StatCard class="hover:-translate-y-2 hover:shadow-2xl transition-all duration-300" label="Waktu Verifikasi" :value="`${summary.averageVerificationHours} Jam`" note="Rata-rata sejak dibuat" :icon="Clock3" tone="yellow" />
        <StatCard class="hover:-translate-y-2 hover:shadow-2xl transition-all duration-300" label="Sedang Diproses" :value="summary.overview.inProgress" note="Dalam pengerjaan aktif" :icon="BarChart3" tone="primary" />
      </div>

      <!-- Charts -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <article class="bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden lg:col-span-1 flex flex-col group">
          <header class="p-6 border-b border-slate-100 bg-slate-50/50">
            <span class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Distribusi</span>
            <h2 class="text-xl font-bold text-slate-900 group-hover:text-primary-600 transition-colors">Status Laporan</h2>
          </header>
          <div class="p-6 h-80 relative flex items-center justify-center flex-1">
            <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div class="text-center">
                <span class="block text-4xl font-black text-slate-900">{{ summary.overview.total }}</span>
                <span class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total</span>
              </div>
            </div>
            <canvas ref="statusCanvas"></canvas>
          </div>
        </article>

        <article class="bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden lg:col-span-2 flex flex-col group">
          <header class="p-6 border-b border-slate-100 bg-slate-50/50">
            <span class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Per Wilayah Operasional</span>
            <h2 class="text-xl font-bold text-slate-900 group-hover:text-primary-600 transition-colors">Volume dan Penyelesaian</h2>
          </header>
          <div class="p-6 h-80 flex-1">
            <canvas ref="regionCanvas"></canvas>
          </div>
        </article>
      </div>

      <!-- Detail Table -->
      <article class="bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden">
        <header class="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-4">
          <div class="w-12 h-12 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center shrink-0 border border-primary-100 shadow-sm">
            <Layers :size="24" />
          </div>
          <div>
            <span class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Rincian Kategori</span>
            <h2 class="text-xl font-bold text-slate-900">Komposisi Pengaduan</h2>
          </div>
        </header>
        <div class="p-0 overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-white border-b border-slate-100">
                <th class="py-5 px-8 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Kategori Infrastruktur</th>
                <th class="py-5 px-8 text-[11px] font-bold text-slate-400 uppercase tracking-wider text-right">Jumlah Laporan</th>
                <th class="py-5 px-8 text-[11px] font-bold text-slate-400 uppercase tracking-wider text-right min-w-[200px]">Proporsi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="item in summary.byCategory" :key="item.label" class="hover:bg-slate-50/80 transition-colors group">
                <td class="py-5 px-8 font-extrabold text-slate-800 capitalize group-hover:text-primary-600 transition-colors">{{ item.label.replaceAll('_', ' ') }}</td>
                <td class="py-5 px-8 font-bold text-slate-600 text-right text-lg">{{ item.total }}</td>
                <td class="py-5 px-8 text-right">
                  <div class="flex items-center justify-end gap-4">
                    <span class="text-sm font-bold text-slate-500 w-12">{{ summary.overview.total ? Math.round(Number(item.total) * 100 / summary.overview.total) : 0 }}%</span>
                    <div class="flex-1 max-w-[150px] h-2.5 bg-slate-100 rounded-full overflow-hidden shadow-inner">
                      <div class="h-full bg-gradient-to-r from-primary-400 to-primary-600 rounded-full transition-all duration-1000 ease-out" :style="{ width: `${summary.overview.total ? Math.round(Number(item.total) * 100 / summary.overview.total) : 0}%` }"></div>
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>
    </template>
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

/* PrimeVue overrides for dark-themed filter inputs */
.analytics-dark-select .p-select-label {
  color: white !important;
}
.analytics-dark-select .p-select-label.p-placeholder {
  color: rgba(148, 163, 184, 0.7) !important;
}
.analytics-dark-select .p-select-dropdown-icon {
  color: rgba(148, 163, 184, 0.7) !important;
}
.analytics-dark-select .p-select-clear-icon {
  color: rgba(148, 163, 184, 0.7) !important;
}
</style>
