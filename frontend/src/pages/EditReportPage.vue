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
const mapRef = ref<any>(null)

function onMapReady() {
  setTimeout(() => {
    if (mapRef.value && mapRef.value.leafletObject) {
      mapRef.value.leafletObject.invalidateSize()
    }
    window.dispatchEvent(new Event('resize'))
  }, 100)
}

async function reverseGeocodeCoords(lat: number, lng: number) {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`, { signal: AbortSignal.timeout(5000) })
    if (res.ok) {
      const data = await res.json()
      if (data && data.address) {
        const addr = data.address
        const villageOrRoad = addr.village || addr.suburb || addr.town || addr.road || addr.hamlet || data.name || ''
        const district = addr.county || addr.city_district || addr.state_district || ''
        if (villageOrRoad && district && villageOrRoad !== district) {
          form.value.address = `${villageOrRoad}, ${district}`
        } else if (data.display_name) {
          const parts = data.display_name.split(',').map((p: string) => p.trim())
          form.value.address = parts.slice(0, 3).join(', ').replace(/, Propinsi Nusa Tenggara Barat|, Nusa Tenggara Barat/gi, '')
        }
      }
    }
  } catch (err) {
    console.warn('Reverse geocode failed:', err)
  }
}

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
    reverseGeocodeCoords(e.latlng.lat, e.latlng.lng)
  }
}

async function locate() {
  error.value = ''
  locating.value = true

  const fallbackToIpGeo = async (reasonText?: string) => {
    try {
      console.info('Attempting Tier 3: IP-based Geolocation fallback...')
      const res = await fetch('https://get.geojs.io/v1/ip/geo.json', { signal: AbortSignal.timeout(6000) })
      if (res.ok) {
        const data = await res.json()
        if (data && data.latitude && data.longitude) {
          const ipLat = parseFloat(data.latitude)
          const ipLng = parseFloat(data.longitude)
          // Cek apakah koordinat IP berada di sekitar Pulau Lombok / NTB (Lat: -9.1 s/d -8.0, Lng: 115.5 s/d 117.5)
          const isNearLombok = !isNaN(ipLat) && !isNaN(ipLng) && ipLat >= -9.1 && ipLat <= -8.0 && ipLng >= 115.5 && ipLng <= 117.5

          if (!isNearLombok) {
            form.value.lat = '-8.71950000'
            form.value.lng = '116.27060000'
            locating.value = false
            error.value = `${reasonText || 'GPS perangkat timeout.'} Karena pengujian di PC/jaringan lokal, alamat IP terdeteksi di Surabaya/luar NTB. Koordinat awal disetel ke pusat Lombok Tengah (-8.7195, 116.2706). Silakan klik/geser titik di peta.`
            reverseGeocodeCoords(-8.7195, 116.2706)
            return
          }

          form.value.lat = ipLat.toFixed(8)
          form.value.lng = ipLng.toFixed(8)
          locating.value = false
          error.value = `${reasonText || 'GPS perangkat timeout.'} Lokasi telah diisi otomatis berdasarkan perkiraan jaringan internet (IP Geolocation). Silakan klik/geser di peta untuk penyesuaian tepat di titik kerusakan.`
          reverseGeocodeCoords(ipLat, ipLng)
          return
        }
      }
    } catch (e) {
      console.warn('IP Geolocation fallback failed:', e)
    }
    form.value.lat = '-8.71950000'
    form.value.lng = '116.27060000'
    locating.value = false
    error.value = `${reasonText || 'GPS perangkat tidak merespon.'} Koordinat disetel ke pusat Lombok Tengah (-8.7195, 116.2706). Silakan klik langsung pada peta untuk menentukan titik kerusakan.`
    reverseGeocodeCoords(-8.7195, 116.2706)
  }

  if (!navigator.geolocation) {
    await fallbackToIpGeo('Browser ini tidak mendukung API GPS.')
    return
  }

  const onSuccess = (position: GeolocationPosition) => {
    form.value.lat = position.coords.latitude.toFixed(8)
    form.value.lng = position.coords.longitude.toFixed(8)
    locating.value = false
    reverseGeocodeCoords(position.coords.latitude, position.coords.longitude)
  }

  // Tier 2: Low accuracy (WiFi / Cell Tower / Network) with 5s timeout
  const tryLowAccuracy = () => {
    console.info('Attempting Tier 2: Low accuracy / Network geolocation...')
    navigator.geolocation.getCurrentPosition(
      onSuccess,
      async (err) => {
        console.warn('Tier 2 Geolocation failed:', err)
        let msg = 'Sinyal GPS/Lokasi tidak merespon.'
        if (err.code === 1) msg = 'Akses lokasi ditolak oleh browser.'
        else if (err.code === 2) msg = 'Sinyal GPS/Lokasi perangkat tidak tersedia.'
        else if (err.code === 3) msg = 'Pencarian lokasi perangkat timeout.'
        await fallbackToIpGeo(msg)
      },
      { enableHighAccuracy: false, timeout: 5000, maximumAge: 300000 },
    )
  }

  // Tier 1: High accuracy (GPS hardware) with 6s timeout
  console.info('Attempting Tier 1: High accuracy GPS...')
  navigator.geolocation.getCurrentPosition(
    onSuccess,
    (highAccErr) => {
      console.warn('Tier 1 High accuracy GPS failed/timed out, switching to Tier 2...', highAccErr)
      tryLowAccuracy()
    },
    { enableHighAccuracy: true, timeout: 6000, maximumAge: 10000 },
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
    setTimeout(() => {
      if (mapRef.value && mapRef.value.leafletObject) {
        mapRef.value.leafletObject.invalidateSize()
      }
      window.dispatchEvent(new Event('resize'))
    }, 150)
    setTimeout(() => {
      if (mapRef.value && mapRef.value.leafletObject) {
        mapRef.value.leafletObject.invalidateSize()
      }
      window.dispatchEvent(new Event('resize'))
    }, 400)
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
      <div v-if="step === 2" class="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/40 border border-slate-100 animate-fade-in">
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
          <LMap ref="mapRef" @ready="onMapReady" class="w-full h-full z-0" :zoom="15" :center="mapCenter" :use-global-leaflet="false" @click="onMapClick">
            <LTileLayer
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
              :max-zoom="19"
              :keep-buffer="8"
              attribution='&copy; OpenStreetMap contributors'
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
            <div class="flex justify-between items-center">
              <label class="block text-sm font-bold text-slate-700 transition-colors group-focus-within:text-primary-600">Judul Singkat Laporan</label>
              <span class="text-[11px] font-semibold text-primary-600 bg-primary-50 px-2.5 py-0.5 rounded-md border border-primary-200/60">Pilihan Cepat Dinas Perhubungan &darr; (Otomatis Pilih Kategori)</span>
            </div>
            <InputText v-model="form.title" placeholder="Contoh: Lampu PJU mati total di simpang empat Bypass / Traffic Light error" required class="w-full h-12 px-4 bg-slate-50 border-slate-200 rounded-xl focus:ring-primary-500 transition-all text-base font-medium" />
            <div class="flex flex-wrap gap-2 pt-1.5">
              <button
                type="button"
                @click="form.title = 'Lampu PJU mati/padam dimalam hari' + (form.address ? ' di ' + form.address : ''); form.category = 'lampu_jalan'"
                class="text-[11px] bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold px-3 py-1.5 rounded-xl transition-all border border-amber-200 active:scale-95 flex items-center gap-1 shadow-sm"
              >
                <span>💡 + Lampu PJU Mati</span>
              </button>
              <button
                type="button"
                @click="form.title = 'Lampu merah (Traffic Light) mati/error' + (form.address ? ' di ' + form.address : ''); form.category = 'traffic_light'"
                class="text-[11px] bg-red-50 hover:bg-red-100 text-red-700 font-bold px-3 py-1.5 rounded-xl transition-all border border-red-200 active:scale-95 flex items-center gap-1 shadow-sm"
              >
                <span>🚦 + Traffic Light Rusak</span>
              </button>
              <button
                type="button"
                @click="form.title = 'Rambu lalu lintas rusak/hilang/tertutup dahan pohon' + (form.address ? ' di ' + form.address : ''); form.category = 'rambu'"
                class="text-[11px] bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold px-3 py-1.5 rounded-xl transition-all border border-blue-200 active:scale-95 flex items-center gap-1 shadow-sm"
              >
                <span>🛑 + Rambu Rusak / Tertutup</span>
              </button>
              <button
                type="button"
                @click="form.title = 'Marka pembatas jalan pudar/hilang sangat rawan kecelakaan' + (form.address ? ' di ' + form.address : ''); form.category = 'marka_jalan'"
                class="text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-3 py-1.5 rounded-xl transition-all border border-slate-300 active:scale-95 flex items-center gap-1 shadow-sm"
              >
                <span>🛣️ + Marka Jalan Pudar</span>
              </button>
              <button
                type="button"
                @click="form.title = 'Halte angkutan / fasilitas pejalan kaki rusak tidak layak' + (form.address ? ' di ' + form.address : ''); form.category = 'halte'"
                class="text-[11px] bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold px-3 py-1.5 rounded-xl transition-all border border-emerald-200 active:scale-95 flex items-center gap-1 shadow-sm"
              >
                <span>🚏 + Halte / Trotoar Rusak</span>
              </button>
            </div>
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
