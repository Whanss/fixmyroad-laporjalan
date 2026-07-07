<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { FileClock, Search, ShieldAlert, CheckCircle2, User, UserCog, Activity } from 'lucide-vue-next'
import InputText from 'primevue/inputtext'
import Paginator from 'primevue/paginator'
import { api, errorMessage } from '../services/api'
import type { AuditLog } from '../types'
import PageHeader from '../components/PageHeader.vue'
import SkeletonLoader from '../components/SkeletonLoader.vue'

const logs = ref<AuditLog[]>([])
const search = ref('')
const error = ref('')
const loading = ref(true)

const totalRecords = ref(0)
const first = ref(0)
const rows = ref(50)

const filtered = computed(() => logs.value)

function details(item: AuditLog) {
  if (!item.details) return '–'
  if (typeof item.details === 'string') return item.details
  return Object.entries(item.details).map(([key, value]) => `${key}: ${String(value)}`).join(', ')
}

async function load() {
  loading.value = true
  try { 
    const page = Math.floor(first.value / rows.value) + 1
    const response = await api.get('/admin/audit-logs', { params: { page, limit: rows.value } }) 
    // We could pass search here if backend supported search for audit logs, but we'll leave it simple
    logs.value = response.data.data
    totalRecords.value = response.data.meta?.total || 0
  }
  catch (requestError) { error.value = errorMessage(requestError) }
  finally { loading.value = false }
}

function onPageChange(event: any) {
  first.value = event.first
  rows.value = event.rows
  load()
}

onMounted(load)

const getActionIcon = (action: string) => {
  if (action.includes('delete') || action.includes('suspend')) return ShieldAlert
  if (action.includes('create') || action.includes('approve') || action.includes('add')) return CheckCircle2
  return UserCog
}

const getActionColor = (action: string) => {
  if (action.includes('delete') || action.includes('suspend')) return 'text-red-600 bg-red-100 border-red-200'
  if (action.includes('create') || action.includes('approve') || action.includes('add')) return 'text-emerald-600 bg-emerald-100 border-emerald-200'
  if (action.includes('update') || action.includes('edit')) return 'text-amber-600 bg-amber-100 border-amber-200'
  return 'text-blue-600 bg-blue-100 border-blue-200'
}

const getAvatarGradient = (name: string) => {
  const id = name.length
  const gradients = [
    'from-teal-400 to-emerald-500',
    'from-blue-400 to-indigo-500',
    'from-purple-400 to-pink-500',
    'from-amber-400 to-orange-500',
    'from-rose-400 to-red-500'
  ]
  return gradients[id % gradients.length]
}
</script>

<template>
  <div class="space-y-8 animate-fade-in pb-20">
    <PageHeader eyebrow="Transparansi Administratif" title="Audit Aktivitas" description="Jejak rekam perubahan krusial yang dilakukan oleh administrator pada sistem." />
    
    <div v-if="error" class="bg-red-50 text-red-700 p-4 rounded-2xl border border-red-100 font-medium flex items-center gap-3">
      <Activity class="shrink-0" /> {{ error }}
    </div>

    <article class="bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 flex flex-col overflow-hidden">
      <!-- Toolbar -->
      <div class="bg-slate-50/80 backdrop-blur-md p-6 border-b border-slate-100 flex flex-col sm:flex-row gap-4 justify-between items-center z-10 relative">
        <div class="relative w-full sm:w-96">
          <Search :size="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <InputText v-model="search" placeholder="Cari tindakan atau nama aktor..." :style="{ paddingLeft: '2.75rem' }" class="w-full h-12 bg-white border-slate-200 rounded-xl focus:ring-primary-500 font-medium text-sm transition-all shadow-sm" />
        </div>
        <div class="flex items-center gap-4 w-full sm:w-auto">
          <span class="flex items-center gap-2 text-sm font-bold text-slate-600 whitespace-nowrap bg-white border border-slate-200 h-12 px-4 py-2 rounded-xl shadow-sm">
            <FileClock :size="16" class="text-primary-500" /> {{ totalRecords }} Aktivitas Tercatat
          </span>
        </div>
      </div>

      <!-- Data Table -->
      <div class="p-0 overflow-x-auto">
        <div v-if="loading" class="p-6">
          <SkeletonLoader type="table-row" :count="8" />
        </div>
        
        <table v-else-if="filtered.length" class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50/80 border-b border-slate-100">
              <th class="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-wider min-w-[200px]">Aktor & Waktu</th>
              <th class="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-wider min-w-[200px]">Tindakan</th>
              <th class="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-wider min-w-[150px]">Target Entitas</th>
              <th class="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-wider min-w-[300px]">Detail Spesifik</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="item in filtered" :key="item.id" class="hover:bg-slate-50/80 transition-colors group">
              <td class="py-5 px-6">
                <div class="flex items-center gap-3">
                  <div v-if="item.actorName" :class="['w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-white shadow-sm shrink-0 bg-gradient-to-br', getAvatarGradient(item.actorName)]">
                    {{ item.actorName.charAt(0).toUpperCase() }}
                  </div>
                  <div v-else class="w-10 h-10 rounded-2xl bg-slate-800 text-white flex items-center justify-center shrink-0 shadow-sm border border-slate-700">
                    <UserCog :size="18" />
                  </div>
                  <div>
                    <strong class="block text-slate-900 font-bold leading-tight group-hover:text-primary-600 transition-colors">{{ item.actorName || 'Sistem Otomatis' }}</strong>
                    <small class="text-slate-500 font-medium flex items-center gap-1">
                      {{ new Date(item.createdAt).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) }}
                    </small>
                  </div>
                </div>
              </td>
              <td class="py-5 px-6">
                <div class="flex items-center gap-3">
                  <div :class="['w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border shadow-sm', getActionColor(item.action)]">
                    <component :is="getActionIcon(item.action)" :size="16" />
                  </div>
                  <span class="font-bold text-slate-700 capitalize text-sm">{{ item.action.replace(/_/g, ' ') }}</span>
                </div>
              </td>
              <td class="py-5 px-6">
                <span class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 border border-slate-200/60 text-slate-700 text-[10px] font-bold uppercase tracking-widest rounded-lg shadow-sm">
                  {{ item.entityType }} <span class="text-slate-300 font-normal">|</span> #{{ item.entityId || 'N/A' }}
                </span>
              </td>
              <td class="py-5 px-6 text-sm text-slate-600">
                <div class="bg-slate-50 px-3 py-2 rounded-xl border border-slate-100 font-mono text-xs whitespace-pre-wrap w-full max-h-24 overflow-y-auto custom-scrollbar shadow-inner text-slate-500">
                  {{ details(item) }}
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <div v-else class="flex flex-col items-center justify-center py-24 text-slate-400 bg-slate-50/50">
          <FileClock :size="64" class="mb-4 text-slate-300" />
          <p class="font-bold text-xl text-slate-700 mb-2">Aktivitas Tidak Ditemukan</p>
          <p class="text-sm">Tidak ada log aktivitas yang tersedia.</p>
        </div>
      </div>
      
      <!-- Pagination Component -->
      <div class="border-t border-slate-100 p-2 bg-slate-50/50">
        <Paginator 
          :first="first" 
          :rows="rows" 
          :totalRecords="totalRecords" 
          :rowsPerPageOptions="[20, 50, 100, 200]" 
          @page="onPageChange"
          template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
        />
      </div>
    </article>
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

.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 10px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}
</style>
