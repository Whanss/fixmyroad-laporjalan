<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { FileSearch } from 'lucide-vue-next'
import Paginator from 'primevue/paginator'
import { api, errorMessage } from '../services/api'
import type { Report } from '../types'
import ReportCard from '../components/ReportCard.vue'
import SkeletonLoader from '../components/SkeletonLoader.vue'

const reports = ref<Report[]>([])
const loading = ref(true)
const error = ref('')

// Pagination
const totalRecords = ref(0)
const first = ref(0)
const rows = ref(12)

async function fetchReports() {
  loading.value = true
  error.value = ''
  try {
    const page = Math.floor(first.value / rows.value) + 1
    const response = await api.get('/reports', {
      params: {
        page,
        limit: rows.value
      }
    })
    reports.value = response.data.data
    totalRecords.value = response.data.meta?.total || 0
  } catch (err) {
    error.value = errorMessage(err)
  } finally {
    loading.value = false
  }
}

function onPageChange(event: any) {
  first.value = event.first
  rows.value = event.rows
  fetchReports()
}

onMounted(() => {
  fetchReports()
})
</script>

<template>
  <div class="bg-slate-50 min-h-screen pt-12 pb-24">
    <!-- Header -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10 text-center animate-fade-in-up">
      <h1 class="text-3xl md:text-5xl font-black text-slate-900 tracking-tight mb-4">Feed Laporan Publik</h1>
      <p class="text-slate-600 text-lg max-w-2xl mx-auto">
        Transparansi penanganan infrastruktur publik. Pantau laporan yang masuk dari seluruh penjuru wilayah secara real-time.
      </p>
    </div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Error State -->
      <div v-if="error" class="bg-red-50 text-red-700 p-4 rounded-2xl border border-red-100 font-medium mb-8 text-center animate-fade-in-up">
        Gagal memuat laporan: {{ error }}
      </div>

      <!-- Feed Grid -->
      <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in-up" style="animation-delay: 150ms;">
        <SkeletonLoader type="card" :count="6" />
      </div>

      <div v-else-if="reports.length" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in-up" style="animation-delay: 150ms;">
        <ReportCard v-for="report in reports" :key="report.id" :report="report" />
      </div>

      <div v-else class="text-center py-24 bg-white rounded-3xl border border-slate-200 text-slate-500 shadow-sm max-w-2xl mx-auto animate-fade-in-up">
        <FileSearch :size="64" class="mx-auto mb-4 text-slate-300" />
        <p class="font-bold text-xl text-slate-700">Belum Ada Laporan</p>
        <p class="mt-2 text-sm">Jadilah yang pertama berkontribusi melaporkan fasilitas publik.</p>
      </div>

      <!-- Pagination Component -->
      <div v-if="totalRecords > rows" class="mt-12 bg-white rounded-2xl border border-slate-100 p-2 shadow-sm animate-fade-in-up" style="animation-delay: 300ms;">
        <Paginator 
          :first="first" 
          :rows="rows" 
          :totalRecords="totalRecords" 
          :rowsPerPageOptions="[12, 24, 48]" 
          @page="onPageChange"
          template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.animate-fade-in-up {
  opacity: 0;
  animation: fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
</style>
