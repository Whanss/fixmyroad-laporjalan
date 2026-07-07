<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import imageCompression from 'browser-image-compression'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Textarea from 'primevue/textarea'
import { Camera, LocateFixed, ArrowLeft, Save, CheckCircle2, MapPin, FileImage, Trash2, ShieldCheck, ChevronRight, ChevronLeft } from 'lucide-vue-next'
import { api, errorMessage } from '../services/api'
import type { Region, Report } from '../types'
import { useToast } from 'primevue/usetoast'

import { LMap, LTileLayer, LMarker, LPopup } from '@vue-leaflet/vue-leaflet'
import L from 'leaflet'

const router = useRouter()
const route = useRoute()
const toast = useToast()
const loading = ref(false)
const locating = ref(false)
const error = ref('')
const regions = ref<Region[]>([])
const reportData = ref<Report | null>(null)

// For new photos
const photos = ref<File[]>([])
const previews = ref<string[]>([])

// For existing photos
const existingPhotos = ref<{id: string, url: string}[]>([])

const step = ref(1) // 1: Foto, 2: Lokasi, 3: Detail

const form = ref({
  title: '',
  description: '',
  category: '',
  severity: '',
  lat: '',
  lng: '',
  address: '',
  regionId: '',
})

import { REPORT_CATEGORIES, SEVERITY_LEVELS } from '../constants'
const categories = REPORT_CATEGORIES.filter(c => c.value !== null)
const severities = SEVERITY_LEVELS.filter(s => s.value !== '')

onMounted(async () => {
  try {
    const [regRes, repRes] = await Promise.all([
      api.get('/regions'),
      api.get(`/reports/${route.params.id}`)
    ])
    regions.value = regRes.data.data
    
    const data = repRes.data.data
    // Prevent non-reporter or non-menunggu from accessing (backend already prevents it, but redirect early)
    if (data.status !== 'menunggu') {
      router.replace(`/reports/${route.params.id}`)
      return
    }

    reportData.value = data
    form.value = {
      title: data.title,
      description: data.description || '',
      category: data.category,
      severity: data.severity,
      lat: String(data.lat),
      lng: String(data.lng),
      address: data.address || '',
      regionId: data.regionId,
    }
    existingPhotos.value = data.photos.filter((p: any) => p.type === 'before')
  } catch (err) {
    error.value = errorMessage(err)
  }
})

// Drag and drop photo logic
const isDragging = ref(false)
function onDragOver(e: DragEvent) { e.preventDefault(); isDragging.value = true }
function onDragLeave(e: DragEvent) { e.preventDefault(); isDragging.value = false }
async function onDrop(e: DragEvent) {
  e.preventDefault(); isDragging.value = false
  if (e.dataTransfer?.files) {
    await processPhotos(Array.from(e.dataTransfer.files))
  }
}
async function handlePhotos(event: Event) {
  const selected = Array.from((event.target as HTMLInputElement).files ?? [])
  await processPhotos(selected)
}

async function processPhotos(files: File[]) {
  const currentCount = existingPhotos.value.length + photos.value.length
  const allowedCount = 3 - currentCount
  if (allowedCount <= 0) {
    alert('Maksimal total 3 foto.')
    return
  }

  const allowedFiles = files.filter(f => f.type.startsWith('image/')).slice(0, allowedCount)
  if (!allowedFiles.length) return
  
  const compressed = await Promise.all(
    allowedFiles.map((file) =>
      imageCompression(file, {
        maxSizeMB: 0.5,
        maxWidthOrHeight: 1280,
        useWebWorker: true,
        fileType: 'image/jpeg',
      }),
    ),
  )
  photos.value = [...photos.value, ...compressed]
  previews.value.forEach(URL.revokeObjectURL)
  previews.value = photos.value.map(URL.createObjectURL)
}

function removeNewPhoto(index: number) {
  photos.value.splice(index, 1)
  previews.value.forEach(URL.revokeObjectURL)
  previews.value = photos.value.map(URL.createObjectURL)
}

async function deleteExistingPhoto(id: string, index: number) {
  if (existingPhotos.value.length + photos.value.length <= 1) {
    alert('Laporan minimal harus memiliki 1 foto bukti.')
    return
  }
  if (!confirm('Yakin ingin menghapus foto ini?')) return
  try {
    await api.delete(`/reports/${route.params.id}/photos/${id}`)
    existingPhotos.value.splice(index, 1)
  } catch (err) {
    alert(errorMessage(err))
  }
}

// Map Logic
const isValidCoordinate = computed(() => {
  return !isNaN(parseFloat(form.value.lat)) && !isNaN(parseFloat(form.value.lng))
})

const mapCenter = computed<[number, number]>(() => {
  const lat = parseFloat(form.value.lat)
  const lng = parseFloat(form.value.lng)
  return (!isNaN(lat) && !isNaN(lng)) 
    ? [lat, lng] 
    : [-8.7195, 116.2706]
})

const customIcon = L.icon({
  iconUrl: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="36" height="46" viewBox="0 0 30 38"><path fill="#ef4444" stroke="#ffffff" stroke-width="2" d="M15 1.5C7.54 1.5 1.5 7.54 1.5 15c0 10.2 13.5 21.5 13.5 21.5S28.5 25.2 28.5 15C28.5 7.54 22.46 1.5 15 1.5Z"/><circle cx="15" cy="15" r="5" fill="#ffffff"/></svg>')}`,
  iconSize: [36, 46],
  iconAnchor: [18, 46],
  popupAnchor: [0, -42],
})

function onMapClick(e: any) {
  if (e && e.latlng) {
    form.value.lat = e.latlng.lat.toFixed(8)
    form.value.lng = e.latlng.lng.toFixed(8)
  }
}

function locate() {
  error.value = ''
  if (!navigator.geolocation) {
    error.value = 'Browser ini tidak mendukung GPS.'
    return
  }
  locating.value = true
  navigator.geolocation.getCurrentPosition(
    (position) => {
      form.value.lat = position.coords.latitude.toFixed(8)
      form.value.lng = position.coords.longitude.toFixed(8)
      locating.value = false
    },
    (err) => {
      console.warn('Geolocation Error:', err)
      if (err.code === 1) {
        error.value = 'Akses lokasi ditolak. Mohon klik ikon gembok di URL bar dan izinkan akses lokasi.'
      } else if (err.code === 3) {
        error.value = 'Pencarian lokasi memakan waktu terlalu lama. Silakan coba lagi.'
      } else {
        error.value = 'Lokasi tidak dapat dibaca. Izinkan akses GPS atau isi koordinat manual.'
      }
      locating.value = false
    },
    { enableHighAccuracy: false, timeout: 15000 },
  )
}

function nextStep() {
  error.value = ''
  if (step.value === 1) {
    if (existingPhotos.value.length + photos.value.length === 0) {
      error.value = 'Minimal laporan memiliki 1 foto bukti kerusakan.'
      return
    }
    step.value = 2
  } else if (step.value === 2) {
    if (!form.value.lat || !form.value.lng || !form.value.address || !form.value.regionId) {
      error.value = 'Lengkapi data koordinat, alamat, dan kecamatan.'
      return
    }
    step.value = 3
  }
}

async function submit() {
  loading.value = true
  error.value = ''
  try {
    // Update data text
    await api.patch(`/reports/${route.params.id}`, form.value)

    // Upload new photos
    if (photos.value.length > 0) {
      const payload = new FormData()
      photos.value.forEach((photo) => payload.append('photos', photo))
      await api.post(`/reports/${route.params.id}/photos/before`, payload)
    }

    toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Laporan Anda telah diperbarui.', life: 4000 })
    await router.push(`/reports/${route.params.id}`)
  } catch (requestError) {
    error.value = errorMessage(requestError)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="max-w-4xl mx-auto space-y-8 pb-20">
    <div class="mb-4 pt-4">
      <button type="button" @click="router.back()" class="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors bg-white px-4 py-2 rounded-full border border-slate-200 shadow-sm hover:shadow-md">
        <ArrowLeft :size="16" /> Batal Edit
      </button>
    </div>

    <div v-if="!reportData" class="text-center py-20 text-slate-500">
      Memuat laporan...
    </div>

    <!-- Stepper Header -->
    <div v-else class="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/40 border border-slate-100 relative overflow-hidden">
      <!-- Decor glow -->
      <div class="absolute -top-24 -right-24 w-48 h-48 bg-primary-500/20 rounded-full blur-[80px]"></div>
      
      <div class="text-center mb-8 relative z-10">
        <h1 class="text-3xl font-extrabold text-slate-900 mb-2 tracking-tight">Edit Laporan</h1>
        <p class="text-slate-500">Ubah informasi laporan Anda sebelum diproses oleh petugas.</p>
      </div>

      <!-- Progress Line -->
      <div class="flex justify-between items-center relative z-10 max-w-2xl mx-auto">
        <!-- Connecting Line -->
        <div class="absolute top-1/2 left-0 right-0 h-1.5 bg-slate-100 -z-10 -translate-y-1/2 rounded-full overflow-hidden">
          <div class="h-full bg-primary-500 transition-all duration-500 rounded-full" :style="{ width: step === 1 ? '0%' : step === 2 ? '50%' : '100%' }"></div>
        </div>

        <div class="flex flex-col items-center gap-2">
          <div :class="['w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg border-4 transition-all duration-500', step >= 1 ? 'bg-primary-600 border-primary-100 text-white shadow-lg shadow-primary-500/30' : 'bg-white border-slate-100 text-slate-400']">
            <CheckCircle2 v-if="step > 1" :size="20" />
            <Camera v-else :size="20" />
          </div>
          <span :class="['text-sm font-bold', step >= 1 ? 'text-primary-700' : 'text-slate-400']">Bukti Foto</span>
        </div>

        <div class="flex flex-col items-center gap-2">
          <div :class="['w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg border-4 transition-all duration-500', step >= 2 ? 'bg-primary-600 border-primary-100 text-white shadow-lg shadow-primary-500/30' : 'bg-white border-slate-100 text-slate-400']">
            <CheckCircle2 v-if="step > 2" :size="20" />
            <MapPin v-else-if="step === 2" :size="20" />
            <span v-else>2</span>
          </div>
          <span :class="['text-sm font-bold', step >= 2 ? 'text-primary-700' : 'text-slate-400']">Titik Lokasi</span>
        </div>

        <div class="flex flex-col items-center gap-2">
          <div :class="['w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg border-4 transition-all duration-500', step >= 3 ? 'bg-primary-600 border-primary-100 text-white shadow-lg shadow-primary-500/30' : 'bg-white border-slate-100 text-slate-400']">
            <FileImage v-if="step === 3" :size="20" />
            <span v-else>3</span>
          </div>
          <span :class="['text-sm font-bold', step >= 3 ? 'text-primary-700' : 'text-slate-400']">Detail Info</span>
        </div>
      </div>
    </div>

    <!-- Form Content -->
    <form v-if="reportData" @submit.prevent="step === 3 ? submit() : nextStep()" class="relative">
      <div v-if="error" class="mb-6 bg-red-50 text-red-700 p-4 rounded-2xl border border-red-100 text-sm font-medium flex items-center gap-3">
        <ShieldCheck class="shrink-0" /> {{ error }}
      </div>

      <!-- STEP 1: FOTO -->
      <div v-show="step === 1" class="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/40 border border-slate-100 animate-fade-in">
        <div class="mb-6">
          <h2 class="text-xl font-bold text-slate-900 mb-1">Foto Bukti Laporan</h2>
          <p class="text-slate-500 text-sm">Anda dapat menghapus atau menambah foto (Total maksimal 3 foto).</p>
        </div>

        <!-- Existing Photos -->
        <div v-if="existingPhotos.length" class="mb-8">
          <h3 class="text-sm font-bold text-slate-700 mb-3 uppercase tracking-widest">Foto Saat Ini</h3>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div v-for="(p, idx) in existingPhotos" :key="p.id" class="group relative rounded-2xl overflow-hidden border-2 border-slate-200 aspect-video shadow-sm">
              <img :src="p.url" alt="Existing Photo" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div class="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button type="button" @click.prevent="deleteExistingPhoto(p.id, idx)" class="bg-red-500 text-white p-3 rounded-xl hover:bg-red-600 transform hover:scale-110 transition-all shadow-lg">
                  <Trash2 :size="20" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Drag & Drop Zone (if < 3 total) -->
        <label v-if="existingPhotos.length + photos.length < 3"
          @dragover="onDragOver" 
          @dragleave="onDragLeave" 
          @drop="onDrop"
          :class="['cursor-pointer flex flex-col items-center justify-center border-2 border-dashed rounded-3xl p-12 transition-all duration-300 text-center relative overflow-hidden', isDragging ? 'border-primary-500 bg-primary-50' : 'border-slate-300 bg-slate-50 hover:bg-slate-100 hover:border-primary-400']"
        >
          <div v-if="isDragging" class="absolute inset-0 bg-primary-500/10 z-0"></div>
          <Camera :size="64" :class="['mb-6 relative z-10 transition-colors', isDragging ? 'text-primary-600' : 'text-slate-400']" />
          <strong :class="['font-extrabold text-xl mb-2 relative z-10 transition-colors', isDragging ? 'text-primary-700' : 'text-slate-700']">
            {{ isDragging ? 'Lepaskan Foto Di Sini' : 'Tarik & Lepaskan Foto Baru' }}
          </strong>
          <span class="text-sm text-slate-500 font-medium relative z-10">Klik untuk menambah foto (Sisa: {{ 3 - (existingPhotos.length + photos.length) }})</span>
          <input type="file" accept="image/*" capture="environment" multiple @change="handlePhotos" class="hidden" />
        </label>
        
        <!-- Previews (New Photos) -->
        <div v-if="previews.length" class="mt-8">
          <h3 class="text-sm font-bold text-slate-700 mb-3 uppercase tracking-widest">Foto Baru Ditambahkan</h3>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div v-for="(preview, idx) in previews" :key="preview" class="group relative rounded-2xl overflow-hidden border-2 border-slate-200 aspect-video shadow-sm">
              <img :src="preview" :alt="`Pratinjau Baru ${idx + 1}`" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div class="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button type="button" @click.prevent="removeNewPhoto(idx)" class="bg-red-500 text-white p-3 rounded-xl hover:bg-red-600 transform hover:scale-110 transition-all shadow-lg">
                  <Trash2 :size="20" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- STEP 2: LOKASI -->
      <div v-show="step === 2" class="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/40 border border-slate-100 animate-fade-in">
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h2 class="text-xl font-bold text-slate-900 mb-1">Sesuaikan Titik Lokasi</h2>
            <p class="text-slate-500 text-sm">Klik pada peta jika ingin mengubah letak koordinat awal.</p>
          </div>
          <Button type="button" label="Deteksi Ulang GPS" :loading="locating" @click="locate" class="shrink-0 shadow-md bg-white text-slate-800 border border-slate-200 hover:bg-slate-50 hover:text-primary-600 transition-colors font-bold rounded-xl px-4 py-2.5">
            <template #icon><LocateFixed :size="18" class="mr-2 text-primary-600" /></template>
          </Button>
        </div>

        <div class="rounded-3xl overflow-hidden border-2 border-slate-200 h-[400px] mb-8 relative group cursor-crosshair">
          <div class="absolute inset-0 border-4 border-transparent group-hover:border-primary-500/20 rounded-3xl transition-colors duration-500 pointer-events-none z-20"></div>
          <LMap class="w-full h-full z-0" :zoom="15" :center="mapCenter" :use-global-leaflet="false" @click="onMapClick">
            <LTileLayer
              url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
              attribution='&copy; OpenStreetMap &copy; CARTO'
            />
            <LMarker v-if="isValidCoordinate" :lat-lng="mapCenter" :icon="customIcon">
              <LPopup :options="{ className: 'custom-popup' }"><div class="p-2 font-bold text-center">Titik Terpilih<br/><span class="text-xs text-slate-500 font-normal">{{ form.lat }}, {{ form.lng }}</span></div></LPopup>
            </LMarker>
          </LMap>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="space-y-2 relative group">
            <label class="block text-sm font-bold text-slate-700 transition-colors group-focus-within:text-primary-600">Latitude (Pilih di Peta)</label>
            <InputText v-model="form.lat" required class="w-full h-12 px-4 bg-slate-50 border-slate-200 rounded-xl focus:ring-primary-500 transition-all font-mono text-sm" />
          </div>
          <div class="space-y-2 relative group">
            <label class="block text-sm font-bold text-slate-700 transition-colors group-focus-within:text-primary-600">Longitude (Pilih di Peta)</label>
            <InputText v-model="form.lng" required class="w-full h-12 px-4 bg-slate-50 border-slate-200 rounded-xl focus:ring-primary-500 transition-all font-mono text-sm" />
          </div>
          <div class="md:col-span-2 space-y-2 relative group">
            <label class="block text-sm font-bold text-slate-700 transition-colors group-focus-within:text-primary-600">Alamat Lengkap / Patokan Jalan</label>
            <InputText v-model="form.address" placeholder="Contoh: Depan Pasar Renteng sebelah timur" class="w-full h-12 px-4 bg-slate-50 border-slate-200 rounded-xl focus:ring-primary-500 transition-all text-base" />
          </div>
          <div class="md:col-span-2 space-y-2 relative group">
            <label class="block text-sm font-bold text-slate-700 transition-colors group-focus-within:text-primary-600">Kecamatan Terkait</label>
            <Select v-model="form.regionId" :options="regions" option-label="name" option-value="id" required class="w-full bg-slate-50 border-slate-200 rounded-xl focus:ring-primary-500 transition-all text-base h-12 flex items-center" />
          </div>
        </div>
      </div>

      <!-- STEP 3: DETAIL INFO -->
      <div v-show="step === 3" class="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/40 border border-slate-100 animate-fade-in">
        <div class="mb-6">
          <h2 class="text-xl font-bold text-slate-900 mb-1">Rincian Informasi Laporan</h2>
          <p class="text-slate-500 text-sm">Sesuaikan keterangan yang ingin Anda ubah.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="md:col-span-2 space-y-2 relative group">
            <label class="block text-sm font-bold text-slate-700 transition-colors group-focus-within:text-primary-600">Judul Singkat Laporan</label>
            <InputText v-model="form.title" required class="w-full h-12 px-4 bg-slate-50 border-slate-200 rounded-xl focus:ring-primary-500 transition-all text-base font-medium" />
          </div>
          <div class="space-y-2 relative group">
            <label class="block text-sm font-bold text-slate-700 transition-colors group-focus-within:text-primary-600">Kategori Infrastruktur</label>
            <Select v-model="form.category" :options="categories" option-label="label" option-value="value" required class="w-full bg-slate-50 border-slate-200 rounded-xl focus:ring-primary-500 transition-all text-base h-12 flex items-center" />
          </div>
          <div class="space-y-2 relative group">
            <label class="block text-sm font-bold text-slate-700 transition-colors group-focus-within:text-primary-600">Perkiraan Tingkat Keparahan</label>
            <Select v-model="form.severity" :options="severities" option-label="label" option-value="value" required class="w-full bg-slate-50 border-slate-200 rounded-xl focus:ring-primary-500 transition-all text-base h-12 flex items-center" />
          </div>
          <div class="md:col-span-2 space-y-2 relative group">
            <label class="block text-sm font-bold text-slate-700 transition-colors group-focus-within:text-primary-600">Deskripsi Tambahan / Kronologi</label>
            <Textarea v-model="form.description" rows="5" class="w-full p-4 bg-slate-50 border-slate-200 rounded-xl focus:ring-primary-500 transition-all text-base" />
          </div>
        </div>
      </div>

      <!-- Navigation Actions -->
      <div class="flex items-center justify-between mt-8 pt-6 border-t border-slate-200 px-4 sm:px-0">
        <Button v-if="step > 1" type="button" @click="step--" label="Kembali" class="bg-white text-slate-700 border border-slate-200 shadow-sm hover:bg-slate-50 font-bold px-6 py-3 rounded-xl transition-all h-14">
          <template #icon><ChevronLeft :size="20" class="mr-2" /></template>
        </Button>
        <div v-else></div>

        <Button v-if="step < 3" type="button" @click="nextStep" label="Lanjutkan" class="bg-primary-600 border-none shadow-[0_10px_20px_rgba(20,184,166,0.2)] hover:shadow-[0_15px_30px_rgba(20,184,166,0.3)] hover:-translate-y-1 font-bold px-8 py-3 rounded-xl transition-all h-14 text-lg">
          <template #icon><ChevronRight :size="20" class="ml-2" /></template>
        </Button>

        <Button v-if="step === 3" type="submit" label="Simpan Perubahan" :loading="loading" class="bg-primary-600 border-none shadow-[0_10px_20px_rgba(20,184,166,0.2)] hover:shadow-[0_15px_30px_rgba(20,184,166,0.3)] hover:-translate-y-1 font-bold px-8 py-3 rounded-xl transition-all h-14 text-lg">
          <template #icon><Save :size="20" class="mr-2" /></template>
        </Button>
      </div>
    </form>
  </div>
</template>

<style>
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(15px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-in {
  animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.p-select {
  border: 1px solid #e2e8f0;
  box-shadow: none;
}
.p-select:hover {
  border-color: #cbd5e1;
}
.p-select:focus-within {
  border-color: #14b8a6;
  box-shadow: 0 0 0 2px rgba(20, 184, 166, 0.2);
}

.custom-popup .leaflet-popup-content-wrapper {
  padding: 0;
  border-radius: 12px;
  box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
  border: 1px solid #f1f5f9;
}
.custom-popup .leaflet-popup-tip {
  box-shadow: none;
}
</style>
