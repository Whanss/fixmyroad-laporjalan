<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { MapPinned, AlertCircle } from 'lucide-vue-next'
import Select from 'primevue/select'
import { api, errorMessage } from '../services/api'
import type { Report } from '../types'
import { REPORT_CATEGORIES } from '../constants'
import ReportMap from '../components/ReportMap.vue'

const reports = ref<Report[]>([])
const loading = ref(true)
const error = ref('')
const category = ref<string | null>(null)
const categories = [...REPORT_CATEGORIES]

const filteredReports = computed(() => category.value ? reports.value.filter((item) => item.category === category.value) : reports.value)

onMounted(async () => {
  try { reports.value = (await api.get('/reports')).data.data }
  catch (requestError) { error.value = errorMessage(requestError) }
  finally { loading.value = false }
})
</script>

<template>
  <div class="min-h-screen bg-slate-50 pt-8 pb-32">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex flex-col md:flex-row justify-between items-end gap-6 mb-10 border-b border-slate-200 pb-6">
        <div class="max-w-2xl">
          <h1 class="text-3xl font-extrabold text-slate-900 tracking-tight mb-2">Peta Laporan Wilayah</h1>
          <p class="text-slate-600 text-base leading-relaxed">Transparansi penuh penanganan fasilitas lalu lintas di seluruh wilayah Lombok Tengah. Setiap titik mewakili laporan dari warga.</p>
        </div>
        <div class="w-full md:w-64 shrink-0 bg-white rounded-lg border border-slate-300">
          <Select v-model="category" :options="categories" option-label="label" option-value="value" placeholder="Filter Kategori Laporan" class="w-full border-none shadow-sm" />
        </div>
      </div>
      
      <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-2">
        <div v-if="error" class="bg-red-50 text-red-700 p-4 rounded-lg font-medium flex items-center gap-2">
          <AlertCircle /> {{ error }}
        </div>
        <div v-else-if="loading" class="h-[70vh] flex flex-col items-center justify-center text-slate-400 bg-slate-50 rounded-lg border border-dashed border-slate-200">
          <MapPinned :size="48" class="mb-4 opacity-50 animate-pulse" />
          <p class="text-lg font-medium">Memuat data spasial...</p>
        </div>
        <div v-else class="rounded-lg overflow-hidden h-[70vh] relative bg-slate-100 border border-slate-200">
          <ReportMap :reports="filteredReports" />
        </div>
      </div>
    </div>
  </div>
</template>
