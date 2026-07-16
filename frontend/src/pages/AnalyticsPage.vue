<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { BarChart3, CheckCircle2, Clock3, Download, FileText, RefreshCw, Layers, Sparkles, Filter, Activity } from 'lucide-vue-next'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Chart from 'chart.js/auto'
import { api, errorMessage } from '../services/api'
import type { AnalyticsSummary, Region } from '../types'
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

import { REPORT_CATEGORIES, REPORT_STATUSES } from '../constants'
const categories = REPORT_CATEGORIES.filter(c => c.value !== null)
const statuses = REPORT_STATUSES.filter(s => s.value !== '')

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
          backgroundColor: ['#f59e0b', '#3b82f6', '#8b5cf6', '#10b981', '#ef4444'], 
          borderWidth: 2,
          borderColor: '#ffffff',
          hoverOffset: 6
        }],
      },
      options: { 
        responsive: true, 
        maintainAspectRatio: false, 
        plugins: { 
          legend: { position: 'right', labels: { usePointStyle: true, boxWidth: 8, padding: 18, font: { family: 'Plus Jakarta Sans', weight: 600, size: 12 }, color: '#334155' } },
          tooltip: {
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            titleFont: { family: 'Plus Jakarta Sans', size: 13, weight: 'bold' },
            bodyFont: { family: 'Plus Jakarta Sans', size: 12 },
            padding: 12,
            cornerRadius: 12,
          }
        },
        cutout: '72%',
        animation: { duration: 600, easing: 'easeOutQuart' }
      },
    })
  }
  
  if (regionCanvas.value) {
    regionChart = new Chart(regionCanvas.value, {
      type: 'bar',
      data: {
        labels: summary.value.byRegion.map((item) => item.label),
        datasets: [
          { label: 'Total Laporan', data: summary.value.byRegion.map((item) => Number(item.total)), backgroundColor: '#3b82f6', borderRadius: 8, barPercentage: 0.65, categoryPercentage: 0.8 },
          { label: 'Selesai', data: summary.value.byRegion.map((item) => Number(item.completed)), backgroundColor: '#10b981', borderRadius: 8, barPercentage: 0.65, categoryPercentage: 0.8 },
        ],
      },
      options: { 
        responsive: true, 
        maintainAspectRatio: false, 
        scales: { 
          y: { beginAtZero: true, grid: { color: '#f1f5f9' }, border: { display: false }, ticks: { precision: 0, font: { family: 'Plus Jakarta Sans', weight: 600 }, color: '#64748b' } },
          x: { grid: { display: false }, border: { display: false }, ticks: { font: { family: 'Plus Jakarta Sans', weight: 600 }, color: '#475569' } }
        },
        plugins: {
          legend: { position: 'top', align: 'end', labels: { usePointStyle: true, boxWidth: 8, font: { family: 'Plus Jakarta Sans', weight: 600 }, color: '#334155' } },
          tooltip: {
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            titleFont: { family: 'Plus Jakarta Sans', size: 13, weight: 'bold' },
            bodyFont: { family: 'Plus Jakarta Sans', size: 12 },
            padding: 12,
            cornerRadius: 12,
          }
        },
        animation: { duration: 600, easing: 'easeOutQuart' }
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

const resetFilters = () => {
  filters.value = { regionId: null, dateFrom: null, dateTo: null, category: null, severity: null, status: null }
  load()
}

onMounted(load)
onBeforeUnmount(() => { statusChart?.destroy(); regionChart?.destroy() })
</script>

<template>
  <div class="space-y-8 pb-20 font-sans">
    
    <PageHeader
      eyebrow="Eksekutif & Statistik"
      title="Analisis Laporan"
      description="Pantau volume pengaduan warga, metrik kinerja operasional, dan sebaran penyelesaian per wilayah secara real-time."
    >
      <template #actions>
        <button
          @click="exportCsv"
          :disabled="exporting"
          class="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-xs shadow-sm hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-50"
        >
          <Download :size="16" />
          <span>{{ exporting ? 'Mengunduh...' : 'Unduh CSV Laporan' }}</span>
        </button>
      </template>
    </PageHeader>

    <div v-if="error" class="bg-red-50 text-red-700 p-4 rounded-2xl border border-red-200 font-semibold text-sm flex items-center gap-3 shadow-2xs">
      <Activity class="shrink-0 text-red-500" />
      <span>{{ error }}</span>
    </div>

    <!-- Modern Filter Panel -->
    <section class="bg-white border border-slate-200/80 rounded-2xl shadow-2xs overflow-hidden">
      <div class="border-b border-slate-100 bg-slate-50/60 px-6 py-4 flex items-center justify-between">
        <h2 class="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Filter :size="16" class="text-blue-600" /> Filter Parameter Analitik
        </h2>
        <button v-if="Object.values(filters).some(Boolean)" @click="resetFilters" class="text-xs font-semibold text-blue-600 hover:text-blue-700 underline">
          Reset Filter
        </button>
      </div>
      
      <div class="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1.5">Mulai Tanggal</label>
          <InputText v-model="filters.dateFrom" type="date" fluid class="w-full px-3.5 py-2 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500 bg-white text-slate-800 text-xs font-medium h-10 shadow-2xs" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1.5">Sampai Tanggal</label>
          <InputText v-model="filters.dateTo" type="date" fluid class="w-full px-3.5 py-2 border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500 bg-white text-slate-800 text-xs font-medium h-10 shadow-2xs" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1.5">Wilayah</label>
          <Select v-model="filters.regionId" :options="regions" option-label="name" option-value="id" placeholder="Semua Wilayah" showClear fluid class="border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500 h-10 flex items-center text-xs font-medium shadow-2xs" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1.5">Kategori</label>
          <Select v-model="filters.category" :options="categories" option-label="label" option-value="value" placeholder="Semua Kategori" showClear fluid class="border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500 h-10 flex items-center text-xs font-medium shadow-2xs" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1.5">Status</label>
          <Select v-model="filters.status" :options="statuses" option-label="label" option-value="value" placeholder="Semua Status" showClear fluid class="border border-slate-200/80 rounded-xl focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500 h-10 flex items-center text-xs font-medium shadow-2xs" />
        </div>
        <div>
          <button @click="load" :disabled="loading" class="w-full bg-slate-900 text-white rounded-xl hover:bg-slate-800 font-bold text-xs h-10 shadow-sm active:scale-95 transition-all disabled:opacity-50">
            Terapkan Filter
          </button>
        </div>
      </div>
    </section>

    <div v-if="loading" class="flex flex-col items-center justify-center py-24 text-slate-400">
      <RefreshCw :size="32" class="animate-spin mb-3 text-blue-600" />
      <p class="font-bold text-sm text-slate-700">Memproses Data Analitik...</p>
    </div>
    
    <template v-else-if="summary">
      <!-- Overview Metrics -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard label="Total Laporan" :value="summary.overview.total" note="Pada filter aktif" :icon="FileText" tone="primary" />
        <StatCard label="Tingkat Selesai" :value="`${summary.overview.completionRate}%`" note="Laporan terselesaikan" :icon="CheckCircle2" tone="green" />
        <StatCard label="Waktu Verifikasi" :value="`${summary.averageVerificationHours} Jam`" note="Rata-rata sejak dibuat" :icon="Clock3" tone="yellow" />
        <StatCard label="Sedang Diproses" :value="summary.overview.inProgress" note="Dalam pengerjaan aktif" :icon="BarChart3" tone="plain" />
      </div>

      <!-- Charts -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <article class="dashboard-card p-6 lg:col-span-1 flex flex-col justify-between">
          <div class="mb-4">
            <h2 class="text-base font-bold text-slate-900 flex items-center gap-2">
              <PieChart :size="18" class="text-blue-600 shrink-0" /> Status Laporan
            </h2>
            <p class="text-xs text-slate-500 mt-0.5">Proporsi aduan berdasarkan status</p>
          </div>
          <div class="h-[320px] relative flex flex-col items-center justify-center flex-1 my-auto">
            <div class="absolute inset-0 flex items-center justify-center pointer-events-none pr-16 sm:pr-24">
              <div class="text-center">
                <span class="block text-3xl font-black text-slate-900">{{ summary.overview.total }}</span>
                <span class="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Total</span>
              </div>
            </div>
            <canvas ref="statusCanvas"></canvas>
          </div>
        </article>

        <article class="dashboard-card p-6 lg:col-span-2 flex flex-col justify-between">
          <div class="mb-4">
            <h2 class="text-base font-bold text-slate-900 flex items-center gap-2">
              <Layers :size="18" class="text-blue-600 shrink-0" /> Volume & Penyelesaian Per Wilayah
            </h2>
            <p class="text-xs text-slate-500 mt-0.5">Perbandingan total laporan masuk dan selesai di tiap kecamatan</p>
          </div>
          <div class="h-[320px] flex-1">
            <canvas ref="regionCanvas"></canvas>
          </div>
        </article>
      </div>

      <!-- Detail Table -->
      <article class="bg-white border border-slate-200/80 rounded-2xl shadow-2xs overflow-hidden">
        <header class="px-6 py-4 border-b border-slate-100 bg-slate-50/60 flex items-center justify-between">
          <div>
            <h2 class="text-base font-bold text-slate-900 flex items-center gap-2">
              <Sparkles :size="18" class="text-amber-500" /> Komposisi Pengaduan Berdasarkan Kategori
            </h2>
            <p class="text-xs text-slate-500 mt-0.5">Rincian aduan infrastruktur yang diterima dan proporsi kontribusinya</p>
          </div>
        </header>
        <div class="p-0 overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-slate-50/80 border-b border-slate-100 text-slate-600 text-xs font-semibold uppercase tracking-wider">
                <th class="py-3.5 px-6">Kategori Infrastruktur</th>
                <th class="py-3.5 px-6 text-center w-32">Jumlah</th>
                <th class="py-3.5 px-6 min-w-[240px]">Proporsi Persentase (%)</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="item in summary.byCategory" :key="item.label" class="hover:bg-blue-50/40 transition-colors">
                <td class="py-4 px-6 text-sm font-bold text-slate-900 capitalize">{{ item.label.replaceAll('_', ' ') }}</td>
                <td class="py-4 px-6 text-sm font-bold text-blue-600 text-center">{{ item.total }}</td>
                <td class="py-4 px-6">
                  <div class="flex items-center gap-3">
                    <div class="flex-1 h-3 rounded-full bg-slate-100 overflow-hidden border border-slate-200/60">
                      <div class="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-500" :style="{ width: `${summary.overview.total ? Math.round(Number(item.total) * 100 / summary.overview.total) : 0}%` }"></div>
                    </div>
                    <span class="text-xs font-bold text-slate-700 w-12 text-right font-mono">{{ summary.overview.total ? Math.round(Number(item.total) * 100 / summary.overview.total) : 0 }}%</span>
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
