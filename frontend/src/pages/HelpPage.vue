<script setup lang="ts">
import SopStepper from '../components/home/SopStepper.vue'
</script>

<template>
  <div class="min-h-screen bg-slate-50 pt-8 pb-32">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center mb-10 border-b border-slate-200 pb-6">
        <h1 class="text-3xl font-extrabold text-slate-900 tracking-tight mb-2">Panduan Melapor</h1>
        <p class="text-slate-600 text-base leading-relaxed">Tata cara dan alur penanganan laporan fasilitas perlengkapan jalan oleh Dinas Perhubungan.</p>
      </div>
      
      <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
        <SopStepper />
      </div>
    </div>
  </div>
</template>
