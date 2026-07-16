<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Search, MapPinned, FileText, CheckCircle2, Building2 } from 'lucide-vue-next'
import InputText from 'primevue/inputtext'
import Button from 'primevue/button'

import { api } from '../services/api'
import type { Report } from '../types'

const router = useRouter()
const reports = ref<Report[]>([])
const searchId = ref('')

const resolvedCount = computed(() => reports.value.filter(r => r.status === 'selesai').length)
const totalCount = computed(() => reports.value.length)
const activeCount = computed(() => reports.value.filter(r => r.status === 'diproses').length)

function goToReport() {
  if (searchId.value.trim()) {
    router.push(`/reports/${searchId.value.trim()}`)
  } else {
    router.push('/reports/new')
  }
}

onMounted(async () => {
  try {
    reports.value = (await api.get('/reports')).data.data
  } catch (e) {
    // silently fail for stats
  }
})
</script>

<template>
  <div class="min-h-screen bg-slate-100 flex flex-col font-sans">
    
    <!-- ═══════════════════════════════════════════════
         HERO BANNER (Classic Government Style)
    ═══════════════════════════════════════════════ -->
    <div class="relative w-full h-[350px] md:h-[450px] bg-slate-900 border-b-4 border-yellow-500 overflow-hidden">
      <!-- Background Image (Road / Highway theme for Dishub) -->
      <div class="absolute inset-0 bg-[url('/hero-bg.png')] bg-cover bg-center bg-no-repeat opacity-50"></div>
      <div class="absolute inset-0 bg-gradient-to-r from-blue-900/95 to-blue-900/40"></div>
      
      <div class="relative z-10 max-w-7xl mx-auto px-4 h-full flex flex-col justify-center">
        <div class="max-w-2xl">
          <div class="inline-flex items-center gap-2 px-3 py-1 bg-blue-800/80 text-white text-xs font-bold mb-4 border border-blue-400">
            <Building2 :size="14" /> PORTAL LAYANAN PUBLIK
          </div>
          <h1 class="text-3xl md:text-5xl font-black text-white leading-tight uppercase mb-4 drop-shadow-md">
            Sistem Informasi <br> Pelaporan Infrastruktur <br> Jalan & Transportasi
          </h1>
          <p class="text-blue-100 text-lg md:text-xl font-medium max-w-xl">
            Layanan pengaduan resmi Dinas Perhubungan Kabupaten Lombok Tengah. Bersama wujudkan lalu lintas tertib dan aman.
          </p>
        </div>
      </div>
    </div>

    <!-- ═══════════════════════════════════════════════
         SEARCH & ACTION AREA (Rigid & Formal)
    ═══════════════════════════════════════════════ -->
    <main class="flex-grow max-w-7xl mx-auto px-4 w-full -mt-8 relative z-20 pb-16">
      
      <!-- Box Lapor / Cek Tiket -->
      <div class="bg-white p-6 md:p-8 shadow-lg border border-slate-200">
        <div class="flex flex-col md:flex-row items-center gap-6">
          <div class="w-full md:w-1/3 shrink-0">
            <h2 class="text-xl font-bold text-slate-800 flex items-center gap-2 mb-1">
              <Search :size="24" class="text-blue-700" /> Cek Status Laporan
            </h2>
            <p class="text-sm text-slate-500">Masukkan kode tiket laporan Anda.</p>
          </div>
          
          <div class="w-full md:w-2/3 flex flex-col sm:flex-row gap-0 border border-slate-300">
            <InputText 
              v-model="searchId"
              placeholder="Ketik Nomor Tiket Laporan..." 
              class="w-full px-4 py-3 md:py-4 text-base border-none rounded-none focus:ring-0 focus:outline-none bg-slate-50" 
              @keyup.enter="goToReport"
            />
            <Button 
              label="CARI TIKET" 
              class="rounded-none px-8 font-bold whitespace-nowrap bg-slate-800 text-white border-none hover:bg-slate-900" 
              @click="goToReport"
            />
          </div>
        </div>
        <div class="mt-6 border-t border-slate-200 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p class="text-sm text-slate-600 font-medium">
            Belum memiliki tiket? Buat laporan kerusakan infrastruktur jalan baru.
          </p>
          <Button 
            label="BUAT LAPORAN BARU" 
            icon="pi pi-file-edit"
            class="rounded-none px-6 py-2.5 font-bold whitespace-nowrap bg-blue-700 text-white border-none hover:bg-blue-800" 
            @click="() => router.push('/reports/new')"
          />
        </div>
      </div>

      <!-- ═══════════════════════════════════════════════
           STATISTIK PUBLIK
      ═══════════════════════════════════════════════ -->
      <div class="mt-12 mb-8 border-b-2 border-slate-300 pb-2">
        <h3 class="text-lg font-bold text-slate-800 uppercase flex items-center gap-2">
          <FileText :size="20" class="text-blue-800" /> Rekapitulasi Laporan Masuk
        </h3>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="bg-white border border-slate-200 p-6 flex items-start gap-4 shadow-sm hover:shadow-md transition-shadow">
          <div class="w-12 h-12 bg-blue-100 text-blue-800 flex items-center justify-center shrink-0">
            <MapPinned :size="24" />
          </div>
          <div>
            <p class="text-sm font-bold text-slate-500 uppercase">Total Laporan Masuk</p>
            <p class="text-3xl font-black text-slate-800 mt-1">{{ totalCount }}</p>
          </div>
        </div>
        
        <div class="bg-white border border-slate-200 p-6 flex items-start gap-4 shadow-sm hover:shadow-md transition-shadow">
          <div class="w-12 h-12 bg-yellow-100 text-yellow-700 flex items-center justify-center shrink-0">
            <Search :size="24" />
          </div>
          <div>
            <p class="text-sm font-bold text-slate-500 uppercase">Laporan Diproses</p>
            <p class="text-3xl font-black text-slate-800 mt-1">{{ activeCount }}</p>
          </div>
        </div>
        
        <div class="bg-white border border-slate-200 p-6 flex items-start gap-4 shadow-sm hover:shadow-md transition-shadow">
          <div class="w-12 h-12 bg-green-100 text-green-700 flex items-center justify-center shrink-0">
            <CheckCircle2 :size="24" />
          </div>
          <div>
            <p class="text-sm font-bold text-slate-500 uppercase">Laporan Selesai</p>
            <p class="text-3xl font-black text-slate-800 mt-1">{{ resolvedCount }}</p>
          </div>
        </div>
      </div>
      
    </main>
  </div>
</template>
