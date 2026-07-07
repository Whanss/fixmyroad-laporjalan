<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { BarChart3, ClipboardList, FileClock, LandPlot, Users, ChevronRight, Activity, ArrowUpRight, Clock3 } from 'lucide-vue-next'
import { api, errorMessage } from '../services/api'
import type { AdminRegion, AdminUser, AnalyticsSummary, AuditLog } from '../types'
import PageHeader from '../components/PageHeader.vue'
import StatCard from '../components/StatCard.vue'

const users = ref<AdminUser[]>([])
const regions = ref<AdminRegion[]>([])
const audit = ref<AuditLog[]>([])
const analytics = ref<AnalyticsSummary | null>(null)
const error = ref('')
const loading = ref(true)

const officers = computed(() => users.value.filter((user) => user.role === 'officer').length)

onMounted(async () => {
  try {
    const [userRes, regionRes, auditRes, analyticsRes] = await Promise.all([
      api.get('/admin/users'), api.get('/admin/regions'), api.get('/admin/audit-logs', { params: { limit: 8 } }), api.get('/analytics/summary'),
    ])
    users.value = userRes.data.data
    regions.value = regionRes.data.data
    audit.value = auditRes.data.data
    analytics.value = analyticsRes.data.data
  } catch (requestError) { error.value = errorMessage(requestError) }
  finally { loading.value = false }
})

const getActionColor = (action: string) => {
  if (action.includes('delete')) return 'text-red-600 bg-red-100 border-red-200'
  if (action.includes('update') || action.includes('edit')) return 'text-amber-600 bg-amber-100 border-amber-200'
  if (action.includes('create') || action.includes('add')) return 'text-emerald-600 bg-emerald-100 border-emerald-200'
  return 'text-blue-600 bg-blue-100 border-blue-200'
}
</script>

<template>
  <div class="space-y-8 animate-fade-in pb-20">
    <PageHeader eyebrow="Administrasi sistem" title="Ringkasan Eksekutif" description="Kelola layanan, pengguna, wilayah, dan pantau transparansi aktivitas sistem secara terpusat." />
    
    <div v-if="error" class="bg-red-50 text-red-700 p-4 rounded-2xl border border-red-100 font-medium flex items-center gap-3">
      <Activity class="shrink-0" /> {{ error }}
    </div>

    <!-- Stat Cards Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatCard label="Total Laporan" :value="analytics?.overview.total ?? '–'" note="Seluruh wilayah layanan" :icon="ClipboardList" tone="primary" />
      <StatCard label="Total Pengguna" :value="users.length || '–'" note="Akun warga & petugas" :icon="Users" tone="plain" />
      <StatCard label="Petugas Aktif" :value="officers || '–'" note="Ditugaskan di lapangan" :icon="Users" tone="yellow" />
      <StatCard label="Wilayah Cakupan" :value="regions.length || '–'" note="Kecamatan terdaftar" :icon="LandPlot" tone="green" />
    </div>

    <!-- Bento Grid Section -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      <!-- Quick Access Panel (Bento Style) -->
      <article class="lg:col-span-1 flex flex-col gap-6">
        <div class="bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 p-6 relative overflow-hidden group">
          <div class="absolute -right-10 -top-10 w-32 h-32 bg-primary-500/10 rounded-full blur-2xl group-hover:bg-primary-500/20 transition-all"></div>
          <span class="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Navigasi</span>
          <h2 class="text-xl font-bold text-slate-900 mb-6 relative z-10">Manajemen Modul</h2>
          
          <div class="space-y-3 relative z-10">
            <RouterLink to="/admin/users" class="flex items-center gap-4 p-4 rounded-2xl hover:bg-slate-50 border border-transparent hover:border-slate-200 hover:shadow-sm transition-all group/item">
              <div class="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 group-hover/item:scale-110 transition-transform">
                <Users :size="20" />
              </div>
              <div class="flex-1">
                <strong class="block text-slate-900 mb-0.5 text-sm group-hover/item:text-blue-600 transition-colors">Pengguna Sistem</strong>
                <span class="text-xs text-slate-500 line-clamp-1">Kelola role, izin, dan akun</span>
              </div>
              <ChevronRight :size="16" class="text-slate-300 group-hover/item:text-blue-600 group-hover/item:translate-x-1 transition-all" />
            </RouterLink>

            <RouterLink to="/admin/regions" class="flex items-center gap-4 p-4 rounded-2xl hover:bg-slate-50 border border-transparent hover:border-slate-200 hover:shadow-sm transition-all group/item">
              <div class="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 group-hover/item:scale-110 transition-transform">
                <LandPlot :size="20" />
              </div>
              <div class="flex-1">
                <strong class="block text-slate-900 mb-0.5 text-sm group-hover/item:text-emerald-600 transition-colors">Wilayah Layanan</strong>
                <span class="text-xs text-slate-500 line-clamp-1">Pemetaan & pembagian area</span>
              </div>
              <ChevronRight :size="16" class="text-slate-300 group-hover/item:text-emerald-600 group-hover/item:translate-x-1 transition-all" />
            </RouterLink>

            <RouterLink to="/analytics" class="flex items-center gap-4 p-4 rounded-2xl hover:bg-slate-50 border border-transparent hover:border-slate-200 hover:shadow-sm transition-all group/item">
              <div class="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 group-hover/item:scale-110 transition-transform">
                <BarChart3 :size="20" />
              </div>
              <div class="flex-1">
                <strong class="block text-slate-900 mb-0.5 text-sm group-hover/item:text-amber-600 transition-colors">Data Analitik</strong>
                <span class="text-xs text-slate-500 line-clamp-1">Statistik & ekspor laporan</span>
              </div>
              <ChevronRight :size="16" class="text-slate-300 group-hover/item:text-amber-600 group-hover/item:translate-x-1 transition-all" />
            </RouterLink>
          </div>
        </div>
        
        <!-- Mini Action Banner -->
        <RouterLink to="/admin/audit" class="bg-slate-900 rounded-3xl p-6 text-white overflow-hidden relative group block hover:shadow-lg hover:-translate-y-1 transition-all">
          <div class="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-950 opacity-50"></div>
          <div class="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-150 transition-transform duration-700">
            <FileClock :size="100" />
          </div>
          <div class="relative z-10 flex flex-col h-full justify-between gap-4">
            <div>
              <h3 class="font-bold text-lg mb-1">Pusat Audit Trail</h3>
              <p class="text-slate-400 text-xs">Jejak rekaman perubahan sistem lengkap.</p>
            </div>
            <div class="flex items-center text-sm font-bold text-primary-400 group-hover:text-primary-300 transition-colors">
              Buka log aktivitas <ArrowUpRight :size="16" class="ml-1" />
            </div>
          </div>
        </RouterLink>
      </article>

      <!-- Audit Logs Timeline Panel -->
      <article class="lg:col-span-2 bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 flex flex-col overflow-hidden">
        <header class="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <span class="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Live Feed</span>
            <h2 class="text-xl font-bold text-slate-900">Aktivitas Sistem Terbaru</h2>
          </div>
          <RouterLink to="/admin/audit" class="text-xs font-bold bg-white border border-slate-200 px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-50 hover:text-primary-600 hover:border-primary-200 transition-all shadow-sm">
            Lihat Semua
          </RouterLink>
        </header>
        
        <div class="flex-1 p-6 lg:p-8 bg-slate-50/30">
          <div v-if="loading" class="flex flex-col items-center justify-center h-full text-slate-400 py-12">
            <Activity :size="32" class="mb-4 animate-spin opacity-50" />
            <p class="text-sm font-medium">Memuat log...</p>
          </div>
          
          <!-- Modern Timeline -->
          <div v-else-if="audit.length" class="relative pl-4 sm:pl-8 space-y-8 before:absolute before:inset-0 before:ml-5 sm:before:ml-9 before:-translate-x-px before:h-full before:w-0.5 before:bg-slate-200">
            <div v-for="(item, idx) in audit" :key="item.id" class="relative group">
              <!-- Timeline Dot -->
              <div :class="['absolute -left-5 sm:-left-9 mt-1.5 w-3 h-3 rounded-full border-2 bg-white ring-4 ring-white shadow-sm z-10 transition-transform group-hover:scale-150', getActionColor(item.action).split(' ')[1]]"></div>
              
              <!-- Content Card -->
              <div class="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow group-hover:border-slate-200">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div class="flex items-center gap-2">
                    <span :class="['px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border', getActionColor(item.action)]">
                      {{ item.action.split('.')[0] }}
                    </span>
                    <strong class="text-sm font-bold text-slate-900 capitalize">{{ item.action.replace('.', ' ') }}</strong>
                  </div>
                  <span class="text-xs font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-lg border border-slate-100 flex items-center gap-1.5">
                    <Clock3 :size="12" />
                    {{ new Date(item.createdAt).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) }}
                  </span>
                </div>
                
                <div class="text-sm text-slate-600 bg-slate-50/50 p-3 rounded-xl border border-slate-50 mt-3 flex items-center justify-between">
                  <div>Aktor: <strong class="text-slate-900">{{ item.actorName || 'Sistem Otomatis' }}</strong></div>
                  <div class="text-xs text-slate-400 font-mono">ID: {{ String(item.id).substring(0,8) }}</div>
                </div>
              </div>
            </div>
          </div>
          
          <div v-else class="h-full flex flex-col items-center justify-center text-slate-400 py-16">
            <div class="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mb-4">
              <FileClock :size="32" class="opacity-50" />
            </div>
            <p class="font-bold text-lg text-slate-700 mb-1">Log Kosong</p>
            <p class="text-sm">Belum ada aktivitas yang terekam di sistem.</p>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>

<style>
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-in {
  animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
</style>
