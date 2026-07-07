<script setup lang="ts">
import { Camera, MapPinned, ClipboardCheck, PhoneCall, ChevronRight, BarChart3, Clock } from 'lucide-vue-next'
import { RouterLink } from 'vue-router'
</script>

<template>
  <section class="py-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div class="text-center max-w-3xl mx-auto mb-20">
      <h2 class="text-xs font-bold text-primary-600 uppercase tracking-[0.2em] mb-3">Layanan Terpadu</h2>
      <h3 class="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-6">Akses Cepat Fasilitas Platform</h3>
      <p class="text-lg text-slate-600 leading-relaxed">
        Antarmuka modern yang dirancang untuk efisiensi maksimal. Temukan semua yang Anda butuhkan dalam satu tampilan interaktif yang terintegrasi.
      </p>
    </div>
    
    <!-- Bento Grid Layout -->
    <div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 auto-rows-[240px] gap-6">
      
      <!-- Primary Action (Large Card - spans 2 cols, 2 rows on large screens) -->
      <RouterLink to="/reports/new" class="group relative md:col-span-2 md:row-span-2 rounded-3xl overflow-hidden bg-slate-950 p-10 flex flex-col justify-end transition-transform duration-500 hover:-translate-y-2">
        <!-- Background Glow -->
        <div class="absolute inset-0 bg-gradient-to-t from-primary-900/80 via-slate-900 to-slate-950 z-0"></div>
        <div class="absolute -right-20 -bottom-20 w-80 h-80 bg-primary-600/40 blur-[80px] rounded-full group-hover:bg-primary-500/60 transition-colors duration-700"></div>
        
        <div class="relative z-10 flex flex-col h-full">
          <div class="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md text-white border border-white/20 flex items-center justify-center mb-auto group-hover:scale-110 group-hover:bg-primary-500 transition-all duration-500 shadow-2xl">
            <Camera :size="32" />
          </div>
          <div>
            <h4 class="text-3xl font-black text-white mb-3">Lapor Kerusakan</h4>
            <p class="text-slate-300 text-lg max-w-md leading-relaxed mb-6">
              Kirim bukti visual faktual, titik lokasi GPS yang presisi, dan keterangan kondisi langsung dari lokasi.
            </p>
            <div class="inline-flex items-center text-primary-300 font-bold group-hover:text-white transition-colors">
              Mulai buat laporan <ChevronRight :size="20" class="ml-1 group-hover:translate-x-2 transition-transform duration-300" />
            </div>
          </div>
        </div>
        <!-- Animated border -->
        <div class="absolute inset-0 border-2 border-transparent group-hover:border-primary-500/30 rounded-3xl transition-colors duration-500 pointer-events-none"></div>
      </RouterLink>

      <!-- Map Card -->
      <a href="#peta" class="group relative md:col-span-2 lg:col-span-2 rounded-3xl overflow-hidden bg-white border border-slate-200 p-8 flex flex-col justify-between transition-all duration-500 hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] hover:-translate-y-1">
        <div class="absolute right-0 top-0 w-64 h-full bg-gradient-to-l from-slate-50 to-transparent pointer-events-none"></div>
        
        <div class="flex items-start justify-between relative z-10">
          <div class="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300 shadow-sm">
            <MapPinned :size="28" />
          </div>
          <div class="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
            <ChevronRight :size="20" class="group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
        
        <div class="relative z-10 mt-8">
          <h4 class="text-xl font-bold text-slate-900 mb-2">Peta Transparansi</h4>
          <p class="text-slate-600 leading-relaxed max-w-sm">Pantau sebaran, kepadatan, dan status pengerjaan secara real-time pada peta spasial interaktif.</p>
        </div>
      </a>

      <!-- Dashboard Card -->
      <RouterLink to="/dashboard" class="group relative rounded-3xl overflow-hidden bg-white border border-slate-200 p-8 flex flex-col justify-between transition-all duration-500 hover:shadow-[0_20px_40px_rgba(16,185,129,0.1)] hover:-translate-y-1 hover:border-emerald-200">
        <div class="flex items-start justify-between">
          <div class="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-300 shadow-sm">
            <ClipboardCheck :size="28" />
          </div>
        </div>
        
        <div>
          <h4 class="text-xl font-bold text-slate-900 mb-2">Ruang Kerja</h4>
          <p class="text-slate-600 text-sm leading-relaxed">Kelola dan pantau seluruh riwayat laporan pribadi Anda.</p>
        </div>
      </RouterLink>

      <!-- Contact/Support Card -->
      <a href="#kontak" class="group relative rounded-3xl overflow-hidden bg-slate-50 border border-slate-200 p-8 flex flex-col justify-between transition-all duration-500 hover:shadow-[0_20px_40px_rgba(0,0,0,0.05)] hover:-translate-y-1 hover:bg-slate-100">
        <div class="flex items-start justify-between">
          <div class="w-14 h-14 rounded-2xl bg-white text-slate-600 shadow-sm flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
            <PhoneCall :size="28" />
          </div>
        </div>
        
        <div>
          <h4 class="text-xl font-bold text-slate-900 mb-2">Pusat Bantuan</h4>
          <p class="text-slate-600 text-sm leading-relaxed">Hubungi operator untuk informasi lebih lanjut.</p>
        </div>
      </a>

    </div>
  </section>
</template>
