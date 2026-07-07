<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import type { Report } from '../../types'

const props = defineProps<{
  reports?: Report[]
}>()

const resolvedReports = computed(() => {
  if (!props.reports) return []
  return props.reports
    .filter(r => r.status === 'selesai')
    .slice(0, 3)
})

function getInitials(name: string) {
  if (!name) return '??'
  return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
}
</script>

<template>
  <section class="py-32 bg-slate-50 relative overflow-hidden">
    <!-- Decorative elements -->
    <div class="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-primary-50/50 to-transparent pointer-events-none"></div>
    <div class="absolute -left-20 top-20 w-72 h-72 bg-blue-100/50 rounded-full blur-[80px] pointer-events-none"></div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      <div class="text-center max-w-2xl mx-auto mb-20">
        <h2 class="text-xs font-bold text-primary-600 uppercase tracking-[0.2em] mb-3">Dampak Nyata</h2>
        <h3 class="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-6">Kisah Sukses Penanganan</h3>
        <p class="text-lg text-slate-600 leading-relaxed">
          Bukti nyata penyelesaian masalah infrastruktur publik. Berikut adalah beberapa laporan warga terkini yang telah berhasil diselesaikan secara tuntas.
        </p>
      </div>

      <div v-if="resolvedReports.length > 0" class="grid grid-cols-1 md:grid-cols-3 gap-8">
        <RouterLink 
          v-for="(item, index) in resolvedReports" 
          :key="item.id"
          :to="`/reports/${item.id}`"
          class="block bg-white rounded-3xl p-8 border border-slate-100 shadow-xl shadow-slate-200/40 relative group hover:-translate-y-2 transition-transform duration-500"
          :class="index === 1 ? 'md:translate-y-8 hover:translate-y-6' : ''"
        >
          <!-- Quote mark decoration (changed to checkmark aesthetic) -->
          <div class="absolute top-8 right-8 text-6xl font-serif text-slate-100 group-hover:text-primary-50 transition-colors duration-500 select-none">#</div>
          
          <div class="inline-block px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold uppercase tracking-wider rounded-full mb-6 relative z-10">
            Terselesaikan
          </div>

          <p class="text-slate-700 leading-relaxed mb-8 relative z-10 font-medium line-clamp-4">
            "{{ item.description }}"
          </p>

          <div class="flex items-center gap-4 relative z-10">
            <div class="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-blue-600 flex items-center justify-center text-white font-bold shadow-md">
              {{ getInitials(item.reporter?.name || 'Anonim') }}
            </div>
            <div>
              <h4 class="font-bold text-slate-900 line-clamp-1">{{ item.reporter?.name || 'Anonim' }}</h4>
              <p class="text-sm text-slate-500">{{ item.category }}</p>
            </div>
          </div>
        </RouterLink>
      </div>
      <div v-else class="text-center bg-white p-12 rounded-3xl border border-dashed border-slate-200">
        <p class="text-slate-500 font-medium">Belum ada laporan yang diselesaikan untuk ditampilkan.</p>
      </div>
    </div>
  </section>
</template>
