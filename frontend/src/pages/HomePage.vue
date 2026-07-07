<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { FileSearch, MapPinned, AlertCircle } from 'lucide-vue-next'
import Accordion from 'primevue/accordion'
import AccordionContent from 'primevue/accordioncontent'
import AccordionHeader from 'primevue/accordionheader'
import AccordionPanel from 'primevue/accordionpanel'
import Select from 'primevue/select'

import { api, errorMessage } from '../services/api'
import type { Report } from '../types'
import { REPORT_CATEGORIES } from '../constants'

import ReportMap from '../components/ReportMap.vue'
import RadialOrbitalTimeline from '../components/RadialOrbitalTimeline.vue'

// Import New Home Components
import HeroSection from '../components/home/HeroSection.vue'
import StatsBanner from '../components/home/StatsBanner.vue'
import LogoMarquee from '../components/home/LogoMarquee.vue'
import BentoServices from '../components/home/BentoServices.vue'
import SopStepper from '../components/home/SopStepper.vue'
import TestimonialCarousel from '../components/home/TestimonialCarousel.vue'
import CtaMarquee from '../components/home/CtaMarquee.vue'

const reports = ref<Report[]>([])
const loading = ref(true)
const error = ref('')
const category = ref<string | null>(null)
const categories = REPORT_CATEGORIES

const filteredReports = computed(() => category.value ? reports.value.filter((item) => item.category === category.value) : reports.value)
const resolved = computed(() => reports.value.filter((item) => item.status === 'selesai').length)
const inProgress = computed(() => reports.value.filter((item) => ['diverifikasi', 'diproses'].includes(item.status)).length)
const waiting = computed(() => reports.value.filter((item) => item.status === 'menunggu').length)

onMounted(async () => {
  try { reports.value = (await api.get('/reports')).data.data }
  catch (requestError) { error.value = errorMessage(requestError) }
  finally { loading.value = false }
})
</script>

<template>
  <HeroSection />
  
  <StatsBanner 
    :reportsCount="reports.length"
    :waitingCount="waiting"
    :inProgressCount="inProgress"
    :resolvedCount="resolved"
  />

  <SopStepper />

  <LogoMarquee />

  <BentoServices />

  <!-- Interactive Map Section -->
  <section id="peta" class="bg-slate-100 py-32 border-y border-slate-200">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex flex-col md:flex-row justify-between items-end gap-6 mb-10">
        <div class="max-w-2xl">
          <h2 class="text-xs font-bold text-primary-600 uppercase tracking-[0.2em] mb-3">Peta Laporan Publik</h2>
          <h3 class="text-4xl font-extrabold text-slate-900 tracking-tight">Persebaran Infrastruktur</h3>
          <p class="mt-4 text-slate-600 text-lg leading-relaxed">Setiap titik merepresentasikan laporan warga yang masuk ke dalam sistem. Laporan bersifat transparan dan dapat diklik untuk melihat detail penanganan.</p>
        </div>
        <div class="w-full md:w-64 shrink-0 bg-white rounded-xl shadow-sm">
          <Select v-model="category" :options="categories" option-label="label" option-value="value" placeholder="Filter kategori" class="w-full border-none" />
        </div>
      </div>
      
      <div class="bg-white rounded-3xl shadow-xl shadow-slate-200/40 p-4 border border-slate-200 relative group">
        <div class="absolute inset-0 border-2 border-transparent group-hover:border-primary-500/30 rounded-3xl transition-colors duration-500 pointer-events-none z-20"></div>
        
        <div v-if="error" class="bg-red-50 text-red-700 p-4 rounded-xl font-medium flex items-center gap-2">
          <AlertCircle /> {{ error }}
        </div>
        <div v-else-if="loading" class="h-[600px] flex flex-col items-center justify-center text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
          <MapPinned :size="48" class="mb-4 opacity-50 animate-pulse" />
          <p class="text-lg font-medium">Memuat data koordinat spasial...</p>
        </div>
        <div v-else class="rounded-2xl overflow-hidden h-[600px] z-10 relative bg-slate-100">
          <ReportMap :reports="filteredReports" />
        </div>
      </div>
    </div>
  </section>

  <!-- Latest Reports (Radial Orbital Timeline) -->
  <section class="py-32 bg-slate-950 relative border-t border-slate-800">
    <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-900/20 blur-[120px] rounded-full pointer-events-none z-0"></div>
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      <div class="text-center mb-16">
        <h2 class="text-xs font-bold text-primary-400 uppercase tracking-[0.2em] mb-3">Pantauan Terkini</h2>
        <h3 class="text-4xl md:text-5xl font-extrabold text-white mb-6 tracking-tight">Orbit Laporan Interaktif</h3>
        <p class="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed">Eksplorasi laporan warga terbaru melalui antarmuka kosmik yang dinamis. Klik pada orbit untuk melihat rincian bukti visual dan status penanganan.</p>
      </div>
      
      <div v-if="filteredReports.length">
        <RadialOrbitalTimeline :reports="filteredReports.slice(0, 5)" />
      </div>
      <div v-else class="py-24 text-center bg-slate-900/50 rounded-3xl border border-dashed border-slate-800">
        <FileSearch :size="64" class="mx-auto text-slate-700 mb-6" />
        <h3 class="text-2xl font-bold text-white mb-3">Data Tidak Ditemukan</h3>
        <p class="text-slate-500 max-w-sm mx-auto">Belum ada laporan yang sesuai dengan kategori yang Anda pilih saat ini di dalam sistem.</p>
      </div>
    </div>
  </section>

  <TestimonialCarousel :reports="reports" />

  <!-- FAQ Section (Upgraded Styling) -->
  <section id="faq" class="py-32 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
    <div class="text-center mb-16">
      <h2 class="text-xs font-bold text-primary-600 uppercase tracking-[0.2em] mb-3">Pusat Bantuan</h2>
      <h3 class="text-4xl font-extrabold text-slate-900 tracking-tight">Pertanyaan yang Sering Diajukan</h3>
    </div>
    
    <div class="bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 p-3 overflow-hidden">
      <Accordion value="0">
        <AccordionPanel value="0">
          <AccordionHeader class="group flex justify-between items-center w-full p-6 bg-transparent hover:bg-slate-50 transition-colors rounded-xl font-bold text-lg text-slate-800">
            Apakah pelaporan di platform ini memungut biaya?
          </AccordionHeader>
          <AccordionContent class="px-6 pb-6 pt-2 text-slate-600 leading-relaxed bg-transparent">
            <p>Sama sekali tidak. Registrasi akun, proses pengajuan laporan, hingga pemantauan status penanganan bebas biaya. Platform ini merupakan fasilitas keterbukaan informasi publik resmi yang didanai oleh pajak warga.</p>
          </AccordionContent>
        </AccordionPanel>
        <AccordionPanel value="1">
          <AccordionHeader class="group flex justify-between items-center w-full p-6 bg-transparent hover:bg-slate-50 transition-colors rounded-xl font-bold text-lg text-slate-800 border-t border-slate-100">
            Infrastruktur seperti apa saja yang berada dalam cakupan laporan?
          </AccordionHeader>
          <AccordionContent class="px-6 pb-6 pt-2 text-slate-600 leading-relaxed bg-transparent">
            <p>Anda dapat mengadukan seluruh fasilitas publik yang berhubungan dengan teknis jalan raya, yang mencakup namun tidak terbatas pada: jalan berlubang/amblas, rambu lalu lintas rusak, lampu penerangan jalan mati, marka pudar, drainase mampet, trotoar rusak, hingga kerusakan struktur jembatan.</p>
          </AccordionContent>
        </AccordionPanel>
        <AccordionPanel value="2">
          <AccordionHeader class="group flex justify-between items-center w-full p-6 bg-transparent hover:bg-slate-50 transition-colors rounded-xl font-bold text-lg text-slate-800 border-t border-slate-100">
            Bagaimana mekanisme pemberitahuan jika laporan saya ditindaklanjuti?
          </AccordionHeader>
          <AccordionContent class="px-6 pb-6 pt-2 text-slate-600 leading-relaxed bg-transparent">
            <p>Sistem akan memperbarui timeline riwayat di Dashboard Anda secara real-time. Anda cukup memasukkan nomor tiket di bilah lacak halaman utama, atau masuk ke Ruang Kerja Anda. Bukti otentik berupa foto sesudah penanganan ("After") juga akan ditampilkan pada tiket yang telah berstatus selesai.</p>
          </AccordionContent>
        </AccordionPanel>
      </Accordion>
    </div>
  </section>

  <CtaMarquee />
</template>
