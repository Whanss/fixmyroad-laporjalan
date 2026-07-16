<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { BarChart3, ClipboardList, FileClock, LandPlot, Users, ChevronRight, Activity, ArrowUpRight, PieChart, Sparkles } from 'lucide-vue-next'
import Chart from 'chart.js/auto'
import { api, errorMessage } from '../services/api'
import { useAuthStore } from '../stores/auth'
import type { AdminRegion, AdminUser, AnalyticsSummary, AuditLog } from '../types'
import PageHeader from '../components/PageHeader.vue'
import StatCard from '../components/StatCard.vue'

const auth = useAuthStore()
const users = ref<AdminUser[]>([])
const regions = ref<AdminRegion[]>([])
const audit = ref<AuditLog[]>([])
const analytics = ref<AnalyticsSummary | null>(null)
const error = ref('')
const loading = ref(true)
const statusCanvas = ref<HTMLCanvasElement | null>(null)
let statusChart: Chart | null = null

const officers = computed(() => users.value.filter((user) => user.role === 'officer').length)
const waitingReportsCount = computed(() => analytics.value?.overview.waiting ?? 0)

const formatTimeAgo = (dateString: string) => {
  const diff = Date.now() - new Date(dateString).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Baru saja'
  if (mins < 60) return `${mins}m lalu`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}j lalu`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}h lalu`
  return new Date(dateString).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
}

const renderChart = () => {
  if (!analytics.value || !statusCanvas.value) return
  statusChart?.destroy()

  const byStatus = analytics.value.byStatus || []
  const labels = byStatus.map((item) => item.label)
  const data = byStatus.map((item) => Number(item.total))

  statusChart = new Chart(statusCanvas.value, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: ['#f59e0b', '#3b82f6', '#8b5cf6', '#10b981', '#ef4444'],
        borderWidth: 2,
        borderColor: '#ffffff',
        hoverOffset: 6
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: {
            usePointStyle: true,
            boxWidth: 8,
            padding: 16,
            font: { family: 'Plus Jakarta Sans', weight: 600, size: 12 },
            color: '#334155'
          }
        },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.95)',
          titleFont: { family: 'Plus Jakarta Sans', size: 13, weight: 'bold' },
          bodyFont: { family: 'Plus Jakarta Sans', size: 12 },
          padding: 12,
          cornerRadius: 12,
        }
      },
      cutout: '72%',
      animation: { duration: 600, easing: 'easeOutQuart' }
    },
  })
}

onMounted(async () => {
  try {
    const [userRes, regionRes, auditRes, analyticsRes] = await Promise.all([
      api.get('/admin/users'),
      api.get('/admin/regions'),
      api.get('/admin/audit-logs', { params: { limit: 8 } }),
      api.get('/analytics/summary'),
    ])
    users.value = userRes.data.data
    regions.value = regionRes.data.data
    audit.value = auditRes.data.data
    analytics.value = analyticsRes.data.data
    await nextTick()
    renderChart()
  } catch (requestError) {
    error.value = errorMessage(requestError)
  } finally {
    loading.value = false
  }
})

watch(analytics, async () => {
  await nextTick()
  renderChart()
})

onBeforeUnmount(() => {
  statusChart?.destroy()
})

const getActionColor = (action: string) => {
  if (action.includes('delete')) return 'text-red-700 bg-red-50 border-red-200'
  if (action.includes('update') || action.includes('edit')) return 'text-amber-700 bg-amber-50 border-amber-200'
  if (action.includes('create') || action.includes('add')) return 'text-emerald-700 bg-emerald-50 border-emerald-200'
  return 'text-blue-700 bg-blue-50 border-blue-200'
}

const getActionDotColor = (action: string) => {
  if (action.includes('delete')) return 'bg-red-500 ring-red-100'
  if (action.includes('update') || action.includes('edit')) return 'bg-amber-500 ring-amber-100'
  if (action.includes('create') || action.includes('add')) return 'bg-emerald-500 ring-emerald-100'
  return 'bg-blue-500 ring-blue-100'
}
</script>

<template>
  <div class="space-y-8 pb-20 font-sans">
    <PageHeader
      showTimeGreeting
      :userName="auth.user?.fullName?.split(' ')[0] || 'Admin'"
      title="Ringkasan Eksekutif"
      description="Kelola layanan infrastruktur, pengguna, wilayah, serta pantau transparansi aktivitas sistem secara terpusat."
    >
      <template #actions>
        <div v-if="waitingReportsCount > 0" class="flex items-center gap-2.5 px-4 py-2 bg-amber-50 text-amber-800 border border-amber-200/80 rounded-2xl shadow-2xs font-semibold text-xs">
          <span class="relative flex h-2 w-2">
            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span class="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
          </span>
          <span>{{ waitingReportsCount }} laporan menunggu verifikasi</span>
        </div>
      </template>
    </PageHeader>
    
    <div v-if="error" class="bg-red-50 text-red-700 p-4 rounded-2xl border border-red-200 font-semibold text-sm flex items-center gap-3 shadow-2xs">
      <Activity class="shrink-0 text-red-500" /> {{ error }}
    </div>

    <!-- Stat Cards Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
      <StatCard label="Total Laporan" :value="analytics?.overview.total ?? '–'" note="Seluruh wilayah layanan" :icon="ClipboardList" tone="primary" />
      <StatCard label="Total Pengguna" :value="users.length || '–'" note="Akun warga & petugas" :icon="Users" tone="plain" />
      <StatCard label="Petugas Aktif" :value="officers || '–'" note="Ditugaskan di lapangan" :icon="Users" tone="yellow" />
      <StatCard label="Wilayah Cakupan" :value="regions.length || '–'" note="Kecamatan terdaftar" :icon="LandPlot" tone="green" />
    </div>

    <!-- Main Grid Section -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      <!-- Left Column (2 cols): Mini Doughnut Chart & Quick Actions Grid -->
      <div class="lg:col-span-2 space-y-8">
        
        <!-- Chart Section -->
        <article class="dashboard-card p-6">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
            <div>
              <h2 class="text-base font-bold text-slate-900 flex items-center gap-2">
                <PieChart :size="18" class="text-blue-600" /> Komposisi Status Laporan
              </h2>
              <p class="text-xs text-slate-500 mt-0.5">Distribusi penyelesaian tiket pengaduan infrastruktur</p>
            </div>
            <RouterLink to="/analytics" class="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1">
              Lihat analitik lengkap <ArrowUpRight :size="14" />
            </RouterLink>
          </div>

          <div v-if="loading" class="h-[240px] flex flex-col items-center justify-center text-slate-400">
            <Activity :size="24" class="mb-2 animate-spin text-blue-500" />
            <span class="text-xs font-medium">Memuat statistik...</span>
          </div>
          
          <div v-else-if="analytics?.overview.total" class="h-[240px] relative flex items-center justify-center">
            <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div class="text-center pr-24 sm:pr-32">
                <span class="block text-2xl font-black text-slate-900">{{ analytics.overview.total }}</span>
                <span class="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Total</span>
              </div>
            </div>
            <canvas ref="statusCanvas"></canvas>
          </div>

          <div v-else class="h-[240px] flex flex-col items-center justify-center text-slate-400 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
            <ClipboardList :size="28" class="mb-2 opacity-50" />
            <p class="text-xs font-medium">Belum ada data laporan</p>
          </div>
        </article>

        <!-- Quick Actions Grid -->
        <div>
          <h2 class="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Sparkles :size="18" class="text-amber-500" /> Modul & Manajemen Cepat
          </h2>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            <RouterLink to="/admin/users" class="group bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-blue-300 transition-all duration-300 flex flex-col justify-between">
              <div class="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                <Users :size="22" />
              </div>
              <div>
                <strong class="block text-slate-900 font-bold text-sm mb-1 group-hover:text-blue-600 transition-colors">Pengguna Sistem</strong>
                <span class="text-xs text-slate-500 line-clamp-1">Kelola role, izin & akun</span>
              </div>
              <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-600">
                <span>Buka modul</span>
                <ChevronRight :size="16" class="group-hover:translate-x-1 transition-transform" />
              </div>
            </RouterLink>

            <RouterLink to="/admin/regions" class="group bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-emerald-300 transition-all duration-300 flex flex-col justify-between">
              <div class="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-300">
                <LandPlot :size="22" />
              </div>
              <div>
                <strong class="block text-slate-900 font-bold text-sm mb-1 group-hover:text-emerald-600 transition-colors">Wilayah Layanan</strong>
                <span class="text-xs text-slate-500 line-clamp-1">Pemetaan & area tugas</span>
              </div>
              <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-emerald-600">
                <span>Buka modul</span>
                <ChevronRight :size="16" class="group-hover:translate-x-1 transition-transform" />
              </div>
            </RouterLink>

            <RouterLink to="/analytics" class="group bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-purple-300 transition-all duration-300 flex flex-col justify-between">
              <div class="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-purple-600 group-hover:text-white transition-all duration-300">
                <BarChart3 :size="22" />
              </div>
              <div>
                <strong class="block text-slate-900 font-bold text-sm mb-1 group-hover:text-purple-600 transition-colors">Data Analitik</strong>
                <span class="text-xs text-slate-500 line-clamp-1">Statistik & ekspor CSV</span>
              </div>
              <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-purple-600">
                <span>Buka modul</span>
                <ChevronRight :size="16" class="group-hover:translate-x-1 transition-transform" />
              </div>
            </RouterLink>

          </div>
        </div>

        <!-- Banner Audit Trail -->
        <RouterLink to="/admin/audit" class="group relative overflow-hidden bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 rounded-2xl p-6 text-white shadow-md hover:shadow-lg transition-all duration-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="relative z-10 flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-yellow-400 shrink-0">
              <FileClock :size="24" />
            </div>
            <div>
              <h3 class="font-bold text-base text-white mb-0.5">Pusat Audit Trail</h3>
              <p class="text-blue-200 text-xs">Pantau seluruh jejak rekaman perubahan dan aktivitas sistem.</p>
            </div>
          </div>
          <div class="relative z-10 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-xs font-semibold text-yellow-300 group-hover:translate-x-0.5 transition-all w-fit">
            <span>Buka Audit Log</span>
            <ArrowUpRight :size="16" />
          </div>
        </RouterLink>

      </div>

      <!-- Right Column (1 col): Audit Logs Timeline Panel -->
      <article class="lg:col-span-1 bg-white border border-slate-200/80 shadow-2xs rounded-2xl flex flex-col overflow-hidden h-fit">
        <header class="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/60">
          <div>
            <h2 class="text-base font-bold text-slate-900">Timeline Aktivitas</h2>
            <span class="text-xs text-slate-500">Jejak rekaman log terbaru</span>
          </div>
          <RouterLink to="/admin/audit" class="text-xs font-semibold text-blue-600 hover:text-blue-700 bg-white border border-slate-200/80 px-3 py-1.5 rounded-xl shadow-2xs hover:bg-slate-50 transition-colors">
            Lihat Semua
          </RouterLink>
        </header>
        
        <div class="p-6 flex-1">
          <div v-if="loading" class="flex flex-col items-center justify-center py-16 text-slate-400">
            <Activity :size="24" class="mb-2 animate-spin text-blue-500" />
            <span class="text-xs font-medium">Memuat aktivitas...</span>
          </div>
          
          <!-- Vertical Timeline List -->
          <div v-else-if="audit.length" class="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
            <div v-for="item in audit" :key="item.id" class="relative group">
              <!-- Timeline Dot -->
              <span :class="['absolute -left-6 top-1.5 w-4 h-4 rounded-full ring-4 ring-white flex items-center justify-center shrink-0', getActionDotColor(item.action)]">
                <span class="w-1.5 h-1.5 rounded-full bg-white"></span>
              </span>

              <div class="bg-slate-50/70 group-hover:bg-blue-50/50 p-3.5 rounded-xl border border-slate-200/60 transition-colors">
                <div class="flex items-center justify-between gap-2 mb-1">
                  <span :class="['px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border', getActionColor(item.action)]">
                    {{ item.action.split('.')[0] }}
                  </span>
                  <span class="text-[11px] font-medium text-slate-400 font-mono" :title="new Date(item.createdAt).toLocaleString('id-ID')">
                    {{ formatTimeAgo(item.createdAt) }}
                  </span>
                </div>
                
                <p class="text-xs font-semibold text-slate-800 capitalize leading-snug mb-1">
                  {{ item.action.replace('.', ' ') }}
                </p>
                
                <div class="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200/60 mt-2">
                  <span class="truncate max-w-[140px] font-medium text-slate-700">{{ item.actorName || 'Sistem Otomatis' }}</span>
                  <span class="text-slate-400 text-[10px] uppercase font-mono">{{ item.entityType }} #{{ item.entityId }}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div v-else class="flex flex-col items-center justify-center text-slate-400 py-16 bg-slate-50/60 border border-slate-200/80 border-dashed rounded-xl">
            <FileClock :size="32" class="opacity-50 mb-2" />
            <p class="font-semibold text-xs text-slate-700 mb-0.5">Log Kosong</p>
            <p class="text-[11px]">Belum ada aktivitas terekam.</p>
          </div>
        </div>
      </article>

    </div>
  </div>
</template>
