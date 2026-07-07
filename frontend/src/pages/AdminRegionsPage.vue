<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { LandPlot, Pencil, Plus, Trash2, MapPin, Map, ShieldCheck } from 'lucide-vue-next'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import { api, errorMessage } from '../services/api'
import type { AdminRegion } from '../types'
import PageHeader from '../components/PageHeader.vue'

const regions = ref<AdminRegion[]>([])
const error = ref('')
const loading = ref(true)
const saving = ref(false)
const dialogOpen = ref(false)
const selectedId = ref<string | null>(null)
const form = ref({ name: '', province: 'Nusa Tenggara Barat', code: '' })

async function load() {
  loading.value = true
  try { regions.value = (await api.get('/admin/regions')).data.data }
  catch (requestError) { error.value = errorMessage(requestError) }
  finally { loading.value = false }
}

function openCreate() { selectedId.value = null; form.value = { name: '', province: 'Nusa Tenggara Barat', code: '' }; dialogOpen.value = true }

function openEdit(region: AdminRegion) { selectedId.value = region.id; form.value = { name: region.name, province: region.province, code: region.code || '' }; dialogOpen.value = true }

async function save() {
  saving.value = true
  try {
    if (selectedId.value) await api.patch(`/admin/regions/${selectedId.value}`, form.value)
    else await api.post('/admin/regions', form.value)
    dialogOpen.value = false
    await load()
  } catch (requestError) { error.value = errorMessage(requestError) } finally { saving.value = false }
}

async function remove(region: AdminRegion) {
  if (!window.confirm(`Anda yakin ingin menghapus wilayah ${region.name}?\nWilayah tidak dapat dihapus jika masih terdapat petugas atau laporan yang terikat.`)) return
  try { await api.delete(`/admin/regions/${region.id}`); await load() }
  catch (requestError) { error.value = errorMessage(requestError) }
}

onMounted(load)
</script>

<template>
  <div class="space-y-8 animate-fade-in pb-20">
    <PageHeader eyebrow="Cakupan Operasional" title="Manajemen Wilayah" description="Kelola pembagian daerah administratif untuk penugasan tim teknis lapangan.">
      <template #actions>
        <Button label="Tambah Wilayah" @click="openCreate" class="shadow-[0_10px_20px_rgba(20,184,166,0.2)] hover:shadow-[0_15px_30px_rgba(20,184,166,0.3)] hover:-translate-y-1 transition-all rounded-xl px-6 py-3 font-bold text-base bg-primary-600 border-none text-white">
          <template #icon><Plus :size="20" class="mr-2" /></template>
        </Button>
      </template>
    </PageHeader>
    
    <div v-if="error" class="bg-red-50 text-red-700 p-4 rounded-2xl border border-red-100 font-medium flex items-center gap-3">
      <ShieldCheck class="shrink-0" /> {{ error }}
    </div>

    <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div v-for="i in 6" :key="i" class="bg-slate-100 animate-pulse h-64 rounded-3xl"></div>
    </div>
    
    <!-- Bento Grid Section -->
    <div v-else-if="regions.length" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <article v-for="(region, index) in regions" :key="region.id" :class="['bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 flex flex-col group relative overflow-hidden transition-all duration-300 hover:shadow-2xl hover:shadow-primary-500/10 hover:-translate-y-1', index === 0 ? 'md:col-span-2 lg:col-span-2 row-span-2' : '']">
        
        <!-- Glowing Background on Hover -->
        <div class="absolute -inset-1 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-br from-primary-400 to-emerald-500 blur-md -z-10"></div>
        
        <header :class="['border-b border-slate-100 flex flex-col items-start gap-4 bg-slate-50/50 relative z-10', index === 0 ? 'p-8 sm:flex-row sm:items-center justify-between' : 'p-6']">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100 group-hover:scale-110 group-hover:bg-emerald-600 group-hover:text-white transition-transform duration-500 shadow-sm">
              <LandPlot :size="28" />
            </div>
            <div>
              <h3 :class="['font-extrabold text-slate-900 mb-1 line-clamp-1 group-hover:text-primary-600 transition-colors', index === 0 ? 'text-2xl' : 'text-xl']">{{ region.name }}</h3>
              <p class="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                <MapPin :size="14" /> {{ region.province }} <span class="text-slate-300">&bull;</span> {{ region.code || 'NO CODE' }}
              </p>
            </div>
          </div>
          
          <div v-if="index === 0" class="hidden sm:block">
            <!-- decorative map icon for the featured bento card -->
            <Map :size="80" class="text-slate-200/50 -rotate-12 transform scale-150" />
          </div>
        </header>
        
        <div :class="['bg-white flex-1 grid grid-cols-2 gap-4 divide-x divide-slate-100 relative z-10', index === 0 ? 'p-8' : 'p-6']">
          <div class="text-center group/stat">
            <span class="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 group-hover/stat:text-blue-500 transition-colors">Petugas Aktif</span>
            <strong :class="['font-black text-slate-800 group-hover/stat:text-blue-600 transition-colors', index === 0 ? 'text-5xl' : 'text-3xl']">{{ region.officerCount }}</strong>
          </div>
          <div class="text-center group/stat">
            <span class="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 group-hover/stat:text-amber-500 transition-colors">Total Laporan</span>
            <strong :class="['font-black text-slate-800 group-hover/stat:text-amber-600 transition-colors', index === 0 ? 'text-5xl' : 'text-3xl']">{{ region.reportCount }}</strong>
          </div>
        </div>
        
        <footer class="p-5 border-t border-slate-100 flex items-center justify-end gap-3 bg-slate-50/30 rounded-b-3xl relative z-10">
          <Button label="Kelola" severity="secondary" outlined @click="openEdit(region)" class="hover:bg-white text-slate-700 hover:text-primary-600 hover:border-primary-200 transition-colors shadow-sm font-bold text-sm px-4 py-2 rounded-xl border-slate-200">
            <template #icon><Pencil :size="16" class="mr-2" /></template>
          </Button>
          <Button label="Hapus" text :disabled="Number(region.officerCount) > 0 || Number(region.reportCount) > 0" @click="remove(region)" class="text-red-500 hover:text-red-700 hover:bg-red-50 font-bold text-sm px-4 py-2 rounded-xl transition-colors">
            <template #icon><Trash2 :size="16" class="mr-2" /></template>
          </Button>
        </footer>
      </article>
    </div>
    
    <div v-else class="flex flex-col items-center justify-center py-24 bg-white rounded-3xl border-2 border-dashed border-slate-200 text-slate-400">
      <Map :size="64" class="mb-4 text-slate-300" />
      <p class="font-bold text-xl text-slate-700 mb-2">Belum Ada Wilayah Terdaftar</p>
      <p class="text-sm mb-6 text-slate-500">Buat wilayah pertama Anda untuk mulai menugaskan petugas.</p>
      <Button label="Buat Wilayah Pertama" @click="openCreate" class="font-bold px-6 py-3 rounded-xl shadow-lg shadow-primary-500/20 bg-primary-600 border-none text-white" />
    </div>

    <!-- Form Dialog -->
    <Dialog v-model:visible="dialogOpen" modal :header="selectedId ? 'Ubah Data Wilayah' : 'Tambahkan Wilayah Baru'" :style="{ width: '450px', maxWidth: '95vw' }" class="p-fluid rounded-3xl overflow-hidden shadow-2xl">
      <div class="space-y-5 pt-2">
        <div class="space-y-2">
          <label class="block text-sm font-bold text-slate-700">Nama Wilayah Administratif</label>
          <InputText v-model="form.name" placeholder="Misal: Praya" fluid class="bg-slate-50 h-12 rounded-xl border-slate-200 focus:ring-primary-500 font-medium" />
        </div>
        <div class="space-y-2">
          <label class="block text-sm font-bold text-slate-700">Nama Provinsi</label>
          <InputText v-model="form.province" fluid class="bg-slate-50 h-12 rounded-xl border-slate-200 focus:ring-primary-500 font-medium" />
        </div>
        <div class="space-y-2">
          <label class="block text-sm font-bold text-slate-700">Kode Wilayah (Opsional)</label>
          <InputText v-model="form.code" placeholder="Misal: 52.02" fluid class="bg-slate-50 h-12 rounded-xl border-slate-200 focus:ring-primary-500 font-medium" />
          <p class="text-xs text-slate-500 font-medium mt-1">Gunakan kode standar BPS jika ada.</p>
        </div>
        
        <div class="flex justify-end pt-6 border-t border-slate-100 mt-6 gap-3">
          <Button label="Batal" severity="secondary" text @click="dialogOpen = false" class="font-bold rounded-xl px-6" />
          <Button label="Simpan Wilayah" :loading="saving" @click="save" class="bg-primary-600 border-none font-bold rounded-xl px-6 shadow-lg shadow-primary-500/20 hover:-translate-y-0.5 transition-transform" />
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
