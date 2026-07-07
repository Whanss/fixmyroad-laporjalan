<script setup lang="ts">
import AnimatedCounter from '../AnimatedCounter.vue'

defineProps<{
  reportsCount: number
  waitingCount: number
  inProgressCount: number
  resolvedCount: number
}>()
</script>

<template>
  <section class="relative z-20 -mt-10 mx-4 sm:mx-8 max-w-7xl lg:mx-auto">
    <div class="bg-white/80 backdrop-blur-xl border border-white shadow-2xl shadow-slate-200/50 rounded-3xl overflow-hidden p-2">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-2">
        <div class="relative group p-6 rounded-2xl hover:bg-slate-50 transition-all duration-300">
          <div class="absolute inset-0 bg-gradient-to-br from-slate-100/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl pointer-events-none"></div>
          <p class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Total Laporan Masuk</p>
          <p class="text-4xl font-black text-slate-800">
            <AnimatedCounter :value="reportsCount" />
          </p>
        </div>
        
        <div class="relative group p-6 rounded-2xl hover:bg-slate-50 transition-all duration-300">
          <div class="absolute inset-0 bg-gradient-to-br from-amber-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl pointer-events-none"></div>
          <div class="absolute right-4 top-4 w-2 h-2 rounded-full bg-amber-400 opacity-50 group-hover:animate-ping"></div>
          <p class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Menunggu Verifikasi</p>
          <p class="text-4xl font-black text-amber-500">
            <AnimatedCounter :value="waitingCount" />
          </p>
        </div>
        
        <div class="relative group p-6 rounded-2xl hover:bg-slate-50 transition-all duration-300">
          <div class="absolute inset-0 bg-gradient-to-br from-primary-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl pointer-events-none"></div>
          <div class="absolute right-4 top-4 w-2 h-2 rounded-full bg-primary-500 opacity-50 group-hover:animate-ping"></div>
          <p class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Dalam Penanganan</p>
          <p class="text-4xl font-black text-primary-600">
            <AnimatedCounter :value="inProgressCount" />
          </p>
        </div>
        
        <div class="relative group p-6 rounded-2xl hover:bg-slate-50 transition-all duration-300">
          <div class="absolute inset-0 bg-gradient-to-br from-emerald-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl pointer-events-none"></div>
          <div class="absolute right-4 top-4 w-2 h-2 rounded-full bg-emerald-500 opacity-50 group-hover:animate-ping"></div>
          <p class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Selesai Ditangani</p>
          <p class="text-4xl font-black text-emerald-500">
            <AnimatedCounter :value="resolvedCount" />
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
