<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Search, SlidersHorizontal, UserCog, UserRound, AlertTriangle, ShieldCheck } from 'lucide-vue-next'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import ToggleSwitch from 'primevue/toggleswitch'
import Paginator from 'primevue/paginator'
import { api, errorMessage } from '../services/api'
import type { AdminUser, Region, UserRole } from '../types'
import PageHeader from '../components/PageHeader.vue'
import SkeletonLoader from '../components/SkeletonLoader.vue'

const users = ref<AdminUser[]>([])
const regions = ref<Region[]>([])
const search = ref('')
const role = ref<string | null>(null)
const error = ref('')
const loading = ref(true)
const dialogOpen = ref(false)
const saving = ref(false)
const selected = ref<AdminUser | null>(null)
const edit = ref({ fullName: '', role: 'reporter' as UserRole, regionId: '' as string | null, isSuspended: false })

const totalRecords = ref(0)
const first = ref(0)
const rows = ref(20)

const roles = [{ label: 'Warga (Reporter)', value: 'reporter' }, { label: 'Petugas Wilayah', value: 'officer' }, { label: 'Admin Utama', value: 'admin' }]

const filtered = computed(() => users.value) // Filtering is now done backend-side or we just show the paginated data

async function load() {
  loading.value = true
  try {
    const page = Math.floor(first.value / rows.value) + 1
    const [userRes, regionRes] = await Promise.all([
      api.get('/admin/users', { params: { page, limit: rows.value, search: search.value, role: role.value } }), 
      api.get('/regions')
    ])
    users.value = userRes.data.data
    totalRecords.value = userRes.data.meta?.total || 0
    regions.value = regionRes.data.data
  } catch (requestError) { error.value = errorMessage(requestError) } finally { loading.value = false }
}

function onPageChange(event: any) {
  first.value = event.first
  rows.value = event.rows
  load()
}

// Watch filters to reset page and reload
import { watch } from 'vue'
watch([search, role], () => {
  first.value = 0
  load()
})

function openEdit(user: AdminUser) {
  selected.value = user
  edit.value = { fullName: user.fullName, role: user.role, regionId: user.regionId, isSuspended: Boolean(user.isSuspended) }
  dialogOpen.value = true
}

async function save() {
  if (!selected.value) return
  saving.value = true
  error.value = ''
  try {
    await api.patch(`/admin/users/${selected.value.id}`, edit.value)
    dialogOpen.value = false
    await load()
  } catch (requestError) { error.value = errorMessage(requestError) } finally { saving.value = false }
}

onMounted(load)

const getRoleClass = (r: string) => {
  if (r === 'admin') return 'bg-purple-100 text-purple-700 border-purple-200 shadow-sm shadow-purple-500/20'
  if (r === 'officer') return 'bg-blue-100 text-blue-700 border-blue-200 shadow-sm shadow-blue-500/20'
  return 'bg-slate-100 text-slate-700 border-slate-200'
}

const getAvatarGradient = (id: string | number) => {
  const num = typeof id === 'number' ? id : (String(id).charCodeAt(0) + (String(id).charCodeAt(String(id).length - 1) || 0))
  const gradients = [
    'from-teal-400 to-emerald-500',
    'from-blue-400 to-indigo-500',
    'from-purple-400 to-pink-500',
    'from-amber-400 to-orange-500',
    'from-rose-400 to-red-500'
  ]
  return gradients[Math.abs(num) % gradients.length]
}
</script>

<template>
  <div class="space-y-8 animate-fade-in pb-20">
    <PageHeader eyebrow="Akses dan Penugasan" title="Manajemen Pengguna" description="Atur peran akun, wilayah tugas untuk petugas operasional, serta status penangguhan akses." />
    
    <div v-if="error" class="bg-red-50 text-red-700 p-4 rounded-2xl border border-red-100 font-medium flex items-center gap-3">
      <AlertTriangle class="shrink-0" /> {{ error }}
    </div>

    <article class="bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 flex flex-col overflow-hidden">
      <!-- Toolbar -->
      <div class="bg-slate-50/80 backdrop-blur-md p-6 border-b border-slate-100 flex flex-col sm:flex-row gap-4 justify-between items-center z-10 relative">
        <div class="relative w-full sm:w-96">
          <Search :size="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <InputText v-model.lazy="search" @keyup.enter="load" placeholder="Cari nama atau email pengguna (Enter)..." :style="{ paddingLeft: '2.75rem' }" class="w-full h-12 bg-white border-slate-200 rounded-xl focus:ring-primary-500 font-medium text-sm transition-all shadow-sm" />
        </div>
        <div class="flex items-center gap-4 w-full sm:w-auto">
          <Select v-model="role" :options="roles" option-label="label" option-value="value" placeholder="Semua Peran" showClear class="w-full sm:w-48 bg-white border-slate-200 rounded-xl shadow-sm h-12 font-medium text-sm flex items-center" />
          <span class="hidden md:flex items-center gap-2 text-sm font-bold text-slate-600 whitespace-nowrap bg-white border border-slate-200 h-12 px-4 rounded-xl shadow-sm">
            <SlidersHorizontal :size="16" class="text-primary-500" /> {{ totalRecords }} Pengguna
          </span>
        </div>
      </div>

      <!-- Data Table -->
      <div class="p-0 overflow-x-auto">
        <div v-if="loading" class="p-6">
          <SkeletonLoader type="table-row" :count="6" />
        </div>
        
        <table v-else-if="filtered.length" class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50/80 border-b border-slate-100">
              <th class="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-wider min-w-[280px]">Profil Pengguna</th>
              <th class="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Peran (Role)</th>
              <th class="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Wilayah Tugas</th>
              <th class="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Status Akun</th>
              <th class="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="user in filtered" :key="user.id" class="hover:bg-slate-50/80 transition-colors group">
              <td class="py-5 px-6 flex items-center gap-4">
                <!-- Status Ring Avatar -->
                <div class="relative">
                  <div :class="['w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-white shadow-md bg-gradient-to-br', getAvatarGradient(user.id)]">
                    {{ user.fullName.charAt(0).toUpperCase() }}
                  </div>
                  <div :class="['absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white shadow-sm', user.isSuspended ? 'bg-red-500' : 'bg-emerald-500']" title="Status indikator"></div>
                </div>
                <div class="flex-1 truncate">
                  <strong class="block text-slate-900 font-bold leading-tight mb-1 group-hover:text-primary-600 transition-colors">{{ user.fullName }}</strong>
                  <small class="text-slate-500 font-medium text-xs">{{ user.email }}</small>
                </div>
              </td>
              <td class="py-5 px-6">
                <span :class="['px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border inline-block', getRoleClass(user.role)]">
                  {{ user.role === 'reporter' ? 'Warga' : user.role === 'officer' ? 'Petugas' : 'Admin' }}
                </span>
              </td>
              <td class="py-5 px-6 text-sm font-bold text-slate-600">
                <div v-if="user.role === 'officer'" class="flex items-center gap-1.5 bg-slate-100 px-3 py-1 rounded-lg w-max border border-slate-200/50">
                  <span class="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                  {{ user.regionName || 'Belum ditugaskan' }}
                </div>
                <div v-else class="text-slate-400 font-medium">—</div>
              </td>
              <td class="py-5 px-6">
                <div :class="['flex items-center gap-2 text-xs font-bold px-3 py-1 rounded-lg w-max border', user.isSuspended ? 'bg-red-50 text-red-700 border-red-100' : 'bg-emerald-50 text-emerald-700 border-emerald-100']">
                  <ShieldCheck v-if="!user.isSuspended" :size="14" />
                  <AlertTriangle v-else :size="14" />
                  {{ user.isSuspended ? 'Ditangguhkan' : 'Aktif' }}
                </div>
              </td>
              <td class="py-5 px-6 text-right">
                <Button severity="secondary" outlined @click="openEdit(user)" class="bg-white hover:bg-slate-50 text-slate-700 hover:text-primary-600 hover:border-primary-200 transition-colors shadow-sm rounded-xl px-4 py-2 font-bold text-sm h-10 border-slate-200">
                  <template #icon><UserCog :size="16" class="mr-2" /></template> Kelola
                </Button>
              </td>
            </tr>
          </tbody>
        </table>

        <div v-else class="flex flex-col items-center justify-center py-24 text-slate-400 bg-slate-50/50">
          <UserRound :size="64" class="mb-4 text-slate-300" />
          <p class="font-bold text-xl text-slate-700 mb-2">Tidak Ditemukan</p>
          <p class="text-sm">Silakan ubah kata kunci pencarian atau filter peran.</p>
        </div>
      </div>
      
      <!-- Pagination Component -->
      <div class="border-t border-slate-100 p-2 bg-slate-50/50">
        <Paginator 
          :first="first" 
          :rows="rows" 
          :totalRecords="totalRecords" 
          :rowsPerPageOptions="[10, 20, 50]" 
          @page="onPageChange"
          template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
        />
      </div>
    </article>

    <!-- Edit Dialog -->
    <Dialog v-model:visible="dialogOpen" modal header="Kelola Hak Akses Pengguna" :style="{ width: '500px', maxWidth: '95vw' }" class="p-fluid rounded-3xl overflow-hidden shadow-2xl">
      <div class="space-y-6 pt-2">
        <div class="space-y-2">
          <label class="block text-sm font-bold text-slate-700">Nama Lengkap</label>
          <InputText v-model="edit.fullName" fluid class="bg-slate-50 h-12 rounded-xl border-slate-200 focus:ring-primary-500 font-medium" />
        </div>
        
        <div class="space-y-2">
          <label class="block text-sm font-bold text-slate-700">Peran Sistem (Role)</label>
          <Select v-model="edit.role" :options="roles" option-label="label" option-value="value" fluid class="bg-slate-50 h-12 rounded-xl border-slate-200 focus:ring-primary-500 font-medium flex items-center" />
        </div>
        
        <div v-if="edit.role === 'officer'" class="space-y-2 border-2 border-blue-100 bg-blue-50 p-5 rounded-2xl relative overflow-hidden group animate-fade-in">
          <div class="absolute -right-4 -top-4 w-16 h-16 bg-blue-200/50 rounded-full blur-xl group-hover:scale-150 transition-transform"></div>
          <label class="block text-sm font-bold text-blue-900 relative z-10">Area Penugasan (Khusus Petugas)</label>
          <Select v-model="edit.regionId" :options="regions" option-label="name" option-value="id" placeholder="Pilih wilayah operasi" fluid class="bg-white h-12 rounded-xl border-blue-200 focus:ring-blue-500 font-medium flex items-center relative z-10 shadow-sm" />
        </div>
        
        <div class="flex items-center justify-between p-5 rounded-2xl border-2 border-red-100 bg-red-50 mt-2 transition-colors hover:border-red-200">
          <div>
            <strong class="block text-sm font-bold text-red-900 mb-1">Status Penangguhan</strong>
            <small class="text-red-700/80 block max-w-[250px] leading-tight font-medium">Blokir akses login pengguna ke seluruh layanan sistem.</small>
          </div>
          <ToggleSwitch v-model="edit.isSuspended" />
        </div>
        
        <div class="flex justify-end pt-6 gap-3 border-t border-slate-100 mt-2">
          <Button label="Batal" severity="secondary" text @click="dialogOpen = false" class="font-bold rounded-xl px-6" />
          <Button label="Simpan Perubahan" :loading="saving" @click="save" class="bg-primary-600 border-none font-bold rounded-xl px-6 shadow-lg shadow-primary-500/20 hover:-translate-y-0.5 transition-all" />
        </div>
      </div>
    </Dialog>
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

/* Fix Dialog Styling */
.p-dialog .p-dialog-header {
  padding: 1.5rem 1.5rem 1rem;
  border-bottom: 1px solid #f1f5f9;
}
.p-dialog .p-dialog-title {
  font-weight: 800;
  font-size: 1.25rem;
  color: #0f172a;
}
.p-dialog .p-dialog-content {
  padding: 1rem 1.5rem 1.5rem;
}
</style>
