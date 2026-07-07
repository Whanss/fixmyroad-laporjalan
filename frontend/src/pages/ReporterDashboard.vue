<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ArrowRight, CheckCircle2, ClipboardList, Clock3, Plus, FileSearch, ShieldCheck } from 'lucide-vue-next'
import Button from 'primevue/button'
import Paginator from 'primevue/paginator'
import { api, errorMessage } from '../services/api'
import type { Report } from '../types'
import PageHeader from '../components/PageHeader.vue'
import StatCard from '../components/StatCard.vue'
import StatusBadge from '../components/StatusBadge.vue'
import ReportCard from '../components/ReportCard.vue'
import SkeletonLoader from '../components/SkeletonLoader.vue'

const reports = ref<Report[]>([])
const error = ref('')
const loading = ref(true)
const activeTab = ref('Semua')

const totalRecords = ref(0)
const first = ref(0)
const rows = ref(20)

const completed = ref(0)
const active = ref(0)
const waiting = ref(0)

const tabs = ['Semua', 'Menunggu', 'Diproses', 'Selesai']

const filteredReports = computed(() => reports.value) // Backend filter or leave as is if frontend filtering only part of the page

async function load() {
  loading.value = true
  try { 
    let statusFilter = ''
    if (activeTab.value === 'Menunggu') statusFilter = 'menunggu'
    else if (activeTab.value === 'Selesai') statusFilter = 'selesai'
    // For 'Diproses' it's tricky to filter via simple query if it means 'diverifikasi' or 'diproses'. 
    // Backend only accepts single status string currently. So we will rely on frontend filtering if needed, 
    // BUT since we are paginating we should ask backend for everything or update backend.
    // For now we will fetch everything and rely on frontend filtering if totalRecords is small.
    // Actually, backend supports `status`. We will pass `statusFilter` if we have a direct match.

    const page = Math.floor(first.value / rows.value) + 1
    const response = await api.get('/reports', { 
      params: { 
        mine: true, 
        page, 
        limit: rows.value,
        ...(statusFilter ? { status: statusFilter } : {})
      } 
    }) 
    
    // Custom filter for 'Diproses' on frontend if we couldn't send to backend
    let data = response.data.data
    if (activeTab.value === 'Diproses') {
      data = data.filter((item: Report) => ['diverifikasi', 'diproses'].includes(item.status))
    }
    
    reports.value = data
    totalRecords.value = response.data.meta?.total || 0
    
    // To update stats accurately we need a separate endpoint, but for now we can just use the total length if we fetch a lot
    // Or we just fetch page 1 with limit 1000 in background to get stats.
    if (page === 1 && activeTab.value === 'Semua') {
      completed.value = data.filter((item: Report) => item.status === 'selesai').length
      active.value = data.filter((item: Report) => ['diverifikasi', 'diproses'].includes(item.status)).length
      waiting.value = data.filter((item: Report) => item.status === 'menunggu').length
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

import { watch } from 'vue'
watch(activeTab, () => {
  first.value = 0
  load()
})

onMounted(load)
</script>

<template>
  <div class="space-y-8 animate-fade-in pb-20">
    <PageHeader eyebrow="Ruang Warga" title="Laporan Saya" description="Pantau status, riwayat penanganan, dan hasil akhir dari seluruh aduan infrastruktur yang pernah Anda kirimkan.">
      <template #actions>
        <RouterLink to="/reports/new">
          <Button label="Buat Laporan Baru" class="shadow-[0_10px_20px_rgba(20,184,166,0.2)] hover:shadow-[0_15px_30px_rgba(20,184,166,0.3)] hover:-translate-y-1 transition-all rounded-xl px-6 py-3 font-bold text-base bg-primary-600 border-none text-white">
            <template #icon><Plus :size="20" class="mr-2" /></template>
          </Button>
        </RouterLink>
      </template>
    </PageHeader>
    
    <div v-if="error" class="bg-red-50 text-red-700 p-4 rounded-2xl border border-red-100 font-medium flex items-center gap-3">
      <ShieldCheck class="shrink-0" /> {{ error }}
    </div>

    <!-- Stat Cards Grid -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <StatCard label="Total Laporan" :value="reports.length" note="Seluruh tiket diajukan" :icon="ClipboardList" tone="primary" />
      <StatCard label="Dalam Penanganan" :value="active" note="Sedang diverifikasi / diproses" :icon="Clock3" tone="yellow" />
      <StatCard label="Selesai Ditangani" :value="completed" note="Laporan telah didokumentasikan" :icon="CheckCircle2" tone="green" />
    </div>

    <!-- Pill Morph Tabs -->
    <div class="flex items-center gap-2 p-1.5 bg-slate-100/80 backdrop-blur-md rounded-2xl w-max shadow-inner mx-auto md:mx-0 overflow-x-auto max-w-full hide-scrollbar">
      <button 
        v-for="tab in tabs" 
        :key="tab"
        @click="activeTab = tab"
        :class="['relative px-6 py-2.5 text-sm font-bold rounded-xl transition-colors z-10 whitespace-nowrap', activeTab === tab ? 'text-slate-900' : 'text-slate-500 hover:text-slate-700']"
      >
        <span class="relative z-20">{{ tab }}</span>
        <div v-if="activeTab === tab" class="absolute inset-0 bg-white rounded-xl shadow-sm z-10 animate-morph border border-slate-200/50"></div>
      </button>
    </div>

    <!-- Desktop Table View -->
    <article class="bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden hidden md:flex flex-col">
      <header class="bg-slate-50/50 p-6 border-b border-slate-100 flex justify-between items-center">
        <div>
          <span class="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Riwayat Layanan</span>
          <h2 class="text-xl font-bold text-slate-900">Daftar Tiket Laporan</h2>
        </div>
        <span class="text-xs font-bold bg-white border border-slate-200 px-4 py-1.5 rounded-full text-slate-600 shadow-sm">{{ filteredReports.length }} Tiket</span>
      </header>
      
      <div class="p-0 overflow-x-auto">
        <div v-if="loading" class="p-6">
          <SkeletonLoader type="table-row" :count="5" />
        </div>
        
        <table v-else-if="filteredReports.length" class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50/80 border-b border-slate-100">
              <th class="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-widest whitespace-nowrap">ID Tiket</th>
              <th class="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-widest min-w-[250px]">Laporan</th>
              <th class="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-widest">Lokasi</th>
              <th class="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-widest">Status</th>
              <th class="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-widest">Tgl Masuk</th>
              <th class="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-widest text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="report in filteredReports" :key="report.id" class="hover:bg-slate-50 transition-colors group">
              <td class="py-5 px-6 text-slate-900 font-bold">#{{ report.id }}</td>
              <td class="py-5 px-6">
                <strong class="block text-slate-900 font-bold mb-1 line-clamp-1">{{ report.title }}</strong>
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
              <td class="py-5 px-6 text-right">
                <RouterLink :to="`/reports/${report.id}`" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50 hover:text-primary-600 hover:border-primary-200 transition-all shadow-sm">
                  Lihat Detail <ArrowRight :size="16" />
                </RouterLink>
              </td>
            </tr>
          </tbody>
        </table>
        
        <div v-else class="flex flex-col items-center justify-center py-20 text-slate-400 bg-slate-50/50">
          <FileSearch :size="64" class="mb-4 text-slate-300" />
          <p class="font-bold text-xl text-slate-700 mb-2">Tidak Ditemukan</p>
          <p class="text-sm">Tidak ada laporan yang sesuai dengan tab yang dipilih.</p>
        </div>
      </div>
      
      <!-- Pagination Component -->
      <div class="border-t border-slate-100 p-2 bg-slate-50/50">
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

    <!-- Mobile Card View (Swipeable visual style) -->
    <div class="md:hidden grid grid-cols-1 gap-6">
      <div v-if="loading"><SkeletonLoader type="card" :count="3" /></div>
      <ReportCard v-else-if="filteredReports.length" v-for="report in filteredReports" :key="report.id" :report="report" />
      <div v-else class="text-center py-16 bg-white rounded-3xl border border-slate-200 text-slate-500 shadow-sm">
        <FileSearch :size="48" class="mx-auto mb-3 text-slate-300" />
        <p class="font-bold text-lg text-slate-700">Kosong</p>
      </div>
    </div>
  </div>
</template>

<style>
@keyframes morph {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}
.animate-morph {
  animation: morph 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-in {
  animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
.hide-scrollbar::-webkit-scrollbar {
  display: none;
}
.hide-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
