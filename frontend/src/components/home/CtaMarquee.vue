<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { ArrowRight } from 'lucide-vue-next'
</script>

<template>
  <section class="relative bg-slate-950 py-24 overflow-hidden border-t border-slate-900">
    <!-- Animated Marquee Background -->
    <div class="absolute inset-0 opacity-[0.03] pointer-events-none overflow-hidden flex flex-col justify-center gap-8 -rotate-3 scale-110">
      <div class="flex whitespace-nowrap animate-marquee-fast">
        <span class="text-8xl font-black uppercase mx-4 text-white">LAPOR. PANTAU. SELESAI.</span>
        <span class="text-8xl font-black uppercase mx-4 text-white">LAPOR. PANTAU. SELESAI.</span>
        <span class="text-8xl font-black uppercase mx-4 text-white">LAPOR. PANTAU. SELESAI.</span>
        <span class="text-8xl font-black uppercase mx-4 text-white">LAPOR. PANTAU. SELESAI.</span>
      </div>
      <div class="flex whitespace-nowrap animate-marquee-fast-reverse">
        <span class="text-8xl font-black uppercase mx-4 text-primary-500">INFRASTRUKTUR LEBIH BAIK.</span>
        <span class="text-8xl font-black uppercase mx-4 text-primary-500">INFRASTRUKTUR LEBIH BAIK.</span>
        <span class="text-8xl font-black uppercase mx-4 text-primary-500">INFRASTRUKTUR LEBIH BAIK.</span>
        <span class="text-8xl font-black uppercase mx-4 text-primary-500">INFRASTRUKTUR LEBIH BAIK.</span>
      </div>
    </div>

    <div class="relative z-10 max-w-4xl mx-auto px-4 text-center">
      <h2 class="text-4xl md:text-6xl font-black text-white tracking-tight mb-6">
        Siap Membuat <span class="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-emerald-400">Perubahan?</span>
      </h2>
      <p class="text-xl text-slate-400 mb-10 max-w-2xl mx-auto">
        Bergabunglah bersama ribuan warga lainnya. Satu laporan dari Anda bisa mencegah kecelakaan dan memperlancar roda perekonomian daerah.
      </p>
      
      <RouterLink to="/reports/new" class="group relative inline-flex items-center justify-center gap-2 px-10 py-5 text-lg font-bold text-white transition-all duration-300 bg-primary-600 rounded-full hover:bg-primary-500 hover:shadow-[0_0_40px_rgba(20,184,166,0.5)] hover:-translate-y-1">
        Buat Laporan Sekarang
        <ArrowRight :size="24" class="group-hover:translate-x-1 transition-transform" />
        <div class="absolute inset-0 rounded-full ring-2 ring-primary-500 ring-offset-4 ring-offset-slate-950 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      </RouterLink>
    </div>
  </section>
</template>

<style scoped>
@keyframes marquee {
  0% { transform: translateX(0%); }
  100% { transform: translateX(-50%); }
}
@keyframes marquee-reverse {
  0% { transform: translateX(-50%); }
  100% { transform: translateX(0%); }
}
.animate-marquee-fast {
  animation: marquee 20s linear infinite;
}
.animate-marquee-fast-reverse {
  animation: marquee-reverse 20s linear infinite;
}
</style>
