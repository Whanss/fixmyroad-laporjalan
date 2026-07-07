<script setup lang="ts">
// Dummy names for institutions since we don't have real logos yet
const partners = [
  "Dinas PUPR",
  "Dinas Perhubungan",
  "BPBD",
  "Satpol PP",
  "Dinas Lingkungan Hidup",
  "Dinas Perkim",
  "Polres Setempat",
  "Dinas Kesehatan"
]
</script>

<template>
  <section class="py-12 bg-white border-t border-slate-100 overflow-hidden">
    <div class="max-w-7xl mx-auto px-4 mb-8 text-center">
      <p class="text-sm font-bold text-slate-400 uppercase tracking-widest">Terintegrasi dengan Instansi Terkait</p>
    </div>
    
    <div class="relative flex overflow-x-hidden">
      <!-- Gradient masks for smooth fading at edges -->
      <div class="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-white to-transparent z-10"></div>
      <div class="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-white to-transparent z-10"></div>
      
      <div class="animate-marquee whitespace-nowrap flex items-center gap-16 py-4">
        <div v-for="(partner, i) in partners" :key="`a-${i}`" class="flex items-center gap-3 grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-300 cursor-pointer">
          <div class="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200">
            <div class="w-5 h-5 bg-slate-300 rounded-sm"></div>
          </div>
          <span class="text-lg font-bold text-slate-700">{{ partner }}</span>
        </div>
        <!-- Duplicate for seamless scrolling -->
        <div v-for="(partner, i) in partners" :key="`b-${i}`" class="flex items-center gap-3 grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-300 cursor-pointer">
          <div class="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200">
            <div class="w-5 h-5 bg-slate-300 rounded-sm"></div>
          </div>
          <span class="text-lg font-bold text-slate-700">{{ partner }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
@keyframes marquee {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}
.animate-marquee {
  animation: marquee 25s linear infinite;
  /* Width must be exactly 200% of the content to work seamlessly, but flex container handles it */
}
</style>
