<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import imageCompression from 'browser-image-compression'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Textarea from 'primevue/textarea'
import { Camera, LocateFixed, ArrowLeft, Send, CheckCircle2, MapPin, FileImage, Trash2, ShieldCheck, ChevronRight, ChevronLeft } from 'lucide-vue-next'
import { api, errorMessage } from '../services/api'
import type { Region } from '../types'
import CameraCapture from '../components/CameraCapture.vue'

import { LMap, LTileLayer, LMarker, LPopup } from '@vue-leaflet/vue-leaflet'
import L from 'leaflet'

const router = useRouter()
const loading = ref(false)
const locating = ref(false)
const error = ref('')
const regions = ref<Region[]>([])
const photos = ref<File[]>([])
const previews = ref<string[]>([])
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


const cameraVisible = ref(false)
const isMobile = ref(false)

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
  isMobile.value = /Mobi|Android|iPhone/i.test(navigator.userAgent)
  try {
    const response = await api.get('/regions')
    regions.value = response.data.data
  } catch (err) {
    console.error("Gagal memuat region", err)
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
  const allowedFiles = files.filter(f => f.type.startsWith('image/')).slice(0, 3 - photos.value.length)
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
  photos.value = [...photos.value, ...compressed].slice(0, 3)
  previews.value.forEach(URL.revokeObjectURL)
  previews.value = photos.value.map(URL.createObjectURL)
}

function removePhoto(index: number) {
  photos.value.splice(index, 1)
  previews.value.forEach(URL.revokeObjectURL)
  previews.value = photos.value.map(URL.createObjectURL)
}

function openCamera() {
  cameraVisible.value = true
}

async function onCameraCapture(file: File) {
  await processPhotos([file])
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
            // Jika ISP mengarahkan IP ke Surabaya/Jakarta (karena diuji di PC tanpa GPS), tetapkan ke pusat Lombok Tengah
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
    // Jika semua fallback gagal / offline, set langsung ke pusat Lombok Tengah
    form.value.lat = '-8.71950000'
    form.value.lng = '116.27060000'
    locating.value = false
    error.value = `${reasonText || 'GPS perangkat tidak merespon.'} Koordinat disetel ke pusat Lombok Tengah (-8.7195, 116.2706). Silakan klik langsung pada peta untuk menentukan titik kerusakan.`
    reverseGeocodeCoords(-8.7195, 116.2706)
  }

  if (!navigator.geolocation) {
    await fallbackToIpGeo('Browser ini tidak menduking API GPS.')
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
    if (photos.value.length === 0) {
      error.value = 'Minimal unggah 1 foto bukti kerusakan.'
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

const reportId = ref<string | null>(null)

async function submit() {
  loading.value = true
  error.value = ''
  try {
    const payload = new FormData()
    Object.entries(form.value).forEach(([key, value]) => payload.append(key, value))
    photos.value.forEach((photo) => payload.append('photos', photo))
    const response = await api.post('/reports', payload)
    if (response.data?.data?.id) {
      reportId.value = response.data.data.id
    }
    step.value = 4 // Go to success screen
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
        <ArrowLeft :size="16" /> Kembali
      </button>
    </div>

    <!-- Stepper Header -->
    <div class="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/40 border border-slate-100 relative overflow-hidden">
      <!-- Decor glow -->
      <div class="absolute -top-24 -right-24 w-48 h-48 bg-primary-500/20 rounded-full blur-[80px]"></div>
      
      <div class="text-center mb-8 relative z-10">
        <h1 class="text-3xl font-extrabold text-slate-900 mb-2 tracking-tight">Laporan Insiden Baru</h1>
        <p class="text-slate-500">Selesaikan tiga langkah mudah di bawah ini untuk melaporkan kerusakan.</p>
      </div>

      <!-- Progress Line -->
      <div class="flex justify-between items-center relative z-10 max-w-2xl mx-auto">
        <!-- Connecting Line -->
        <div class="absolute top-1/2 left-0 right-0 h-1.5 bg-slate-100 -z-10 -translate-y-1/2 rounded-full overflow-hidden">
          <div class="h-full bg-primary-500 transition-all duration-500 rounded-full" :style="{ width: step === 1 ? '0%' : step === 2 ? '50%' : '100%' }"></div>
        </div>

        <!-- Step 1 Indicator -->
        <div class="flex flex-col items-center gap-2">
          <div :class="['w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg border-4 transition-all duration-500', step >= 1 ? 'bg-primary-600 border-primary-100 text-white shadow-lg shadow-primary-500/30' : 'bg-white border-slate-100 text-slate-400']">
            <CheckCircle2 v-if="step > 1" :size="20" />
            <Camera v-else :size="20" />
          </div>
          <span :class="['text-sm font-bold', step >= 1 ? 'text-primary-700' : 'text-slate-400']">Bukti Foto</span>
        </div>

        <!-- Step 2 Indicator -->
        <div class="flex flex-col items-center gap-2">
          <div :class="['w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg border-4 transition-all duration-500', step >= 2 ? 'bg-primary-600 border-primary-100 text-white shadow-lg shadow-primary-500/30' : 'bg-white border-slate-100 text-slate-400']">
            <CheckCircle2 v-if="step > 2" :size="20" />
            <MapPin v-else-if="step === 2" :size="20" />
            <span v-else>2</span>
          </div>
          <span :class="['text-sm font-bold', step >= 2 ? 'text-primary-700' : 'text-slate-400']">Titik Lokasi</span>
        </div>

        <!-- Step 3 Indicator -->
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
    <form @submit.prevent="step === 3 ? submit() : nextStep()" class="relative">
      <div v-if="error" class="mb-6 bg-red-50 text-red-700 p-4 rounded-2xl border border-red-100 text-sm font-medium flex items-center gap-3">
        <ShieldCheck class="shrink-0" /> {{ error }}
      </div>

      <!-- STEP 1: FOTO -->
      <div v-show="step === 1" class="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/40 border border-slate-100 animate-fade-in">
        <div class="mb-6">
          <h2 class="text-xl font-bold text-slate-900 mb-1">Unggah Bukti Autentik</h2>
          <p class="text-slate-500 text-sm">Lampirkan maksimal 3 foto pendukung yang menunjukkan kondisi faktual di lapangan. Foto yang jelas akan mempercepat proses validasi.</p>
        </div>

        <!-- Upload Options -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <!-- Camera Option -->
          <template v-if="isMobile">
            <label 
              class="cursor-pointer flex flex-col items-center justify-center border-2 border-slate-300 rounded-3xl p-8 transition-all duration-300 text-center relative overflow-hidden bg-slate-50 hover:bg-primary-50 hover:border-primary-400 group"
            >
              <Camera :size="48" class="mb-4 text-slate-400 group-hover:text-primary-600 transition-colors" />
              <strong class="font-extrabold text-lg mb-1 text-slate-700 group-hover:text-primary-700 transition-colors">Buka Kamera</strong>
              <span class="text-xs text-slate-500 font-medium">Ambil foto langsung di lokasi</span>
              <!-- No multiple, explicit capture environment -->
              <input type="file" accept="image/*" capture="environment" @change="handlePhotos" class="hidden" />
            </label>
          </template>
          <template v-else>
            <button
              type="button"
              @click="openCamera"
              class="cursor-pointer flex flex-col items-center justify-center border-2 border-slate-300 rounded-3xl p-8 transition-all duration-300 text-center relative overflow-hidden bg-slate-50 hover:bg-primary-50 hover:border-primary-400 group focus:outline-none"
            >
              <Camera :size="48" class="mb-4 text-slate-400 group-hover:text-primary-600 transition-colors" />
              <strong class="font-extrabold text-lg mb-1 text-slate-700 group-hover:text-primary-700 transition-colors">Buka Web Kamera</strong>
              <span class="text-xs text-slate-500 font-medium">Buka kamera laptop/PC</span>
            </button>
          </template>

          <!-- Gallery Option -->
          <label 
            @dragover="onDragOver" 
            @dragleave="onDragLeave" 
            @drop="onDrop"
            :class="['cursor-pointer flex flex-col items-center justify-center border-2 border-dashed rounded-3xl p-8 transition-all duration-300 text-center relative overflow-hidden', isDragging ? 'border-primary-500 bg-primary-50' : 'border-slate-300 bg-slate-50 hover:bg-slate-100 hover:border-primary-400']"
          >
            <div v-if="isDragging" class="absolute inset-0 bg-primary-500/10 z-0"></div>
            <FileImage :size="48" :class="['mb-4 relative z-10 transition-colors', isDragging ? 'text-primary-600' : 'text-slate-400']" />
            <strong :class="['font-extrabold text-lg mb-1 relative z-10 transition-colors', isDragging ? 'text-primary-700' : 'text-slate-700']">
              {{ isDragging ? 'Lepaskan File' : 'Pilih dari Galeri' }}
            </strong>
            <span class="text-xs text-slate-500 font-medium relative z-10">Bisa pilih lebih dari 1 foto</span>
            <input type="file" accept="image/*" multiple @change="handlePhotos" class="hidden" />
          </label>
        </div>
        
        <!-- Previews -->
        <div v-if="previews.length" class="mt-8">
          <h3 class="text-sm font-bold text-slate-700 mb-3 uppercase tracking-widest">Foto Dipilih ({{ previews.length }}/3)</h3>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div v-for="(preview, idx) in previews" :key="preview" class="group relative rounded-2xl overflow-hidden border-2 border-slate-200 aspect-video shadow-sm">
              <img :src="preview" :alt="`Pratinjau ${idx + 1}`" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <!-- Overlay & Delete Button -->
              <div class="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button type="button" @click.prevent="removePhoto(idx)" class="bg-red-500 text-white p-3 rounded-xl hover:bg-red-600 transform hover:scale-110 transition-all shadow-lg">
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
            <h2 class="text-xl font-bold text-slate-900 mb-1">Tentukan Titik Lokasi</h2>
            <p class="text-slate-500 text-sm">Klik pada peta untuk menyesuaikan letak persis kerusakan atau gunakan tombol GPS.</p>
          </div>
          <Button type="button" label="Deteksi GPS" :loading="locating" @click="locate" class="shrink-0 shadow-md bg-white text-slate-800 border border-slate-200 hover:bg-slate-50 hover:text-primary-600 transition-colors font-bold rounded-xl px-4 py-2.5">
            <template #icon><LocateFixed :size="18" class="mr-2 text-primary-600" /></template>
          </Button>
        </div>

        <!-- Interactive Map Wrapper -->
        <div class="rounded-3xl overflow-hidden border-2 border-slate-200 h-[400px] mb-8 relative group cursor-crosshair">
          <div class="absolute inset-0 border-4 border-transparent group-hover:border-primary-500/20 rounded-3xl transition-colors duration-500 pointer-events-none z-20"></div>
          <LMap ref="mapRef" @ready="onMapReady" class="w-full h-full z-0" :zoom="14" :center="mapCenter" :use-global-leaflet="false" @click="onMapClick">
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
            <InputText v-model="form.lat" required class="w-full h-12 px-4 bg-slate-50 border-slate-200 rounded-xl focus:ring-primary-500 transition-all font-mono text-sm" placeholder="-8.712345" />
          </div>
          <div class="space-y-2 relative group">
            <label class="block text-sm font-bold text-slate-700 transition-colors group-focus-within:text-primary-600">Longitude (Pilih di Peta)</label>
            <InputText v-model="form.lng" required class="w-full h-12 px-4 bg-slate-50 border-slate-200 rounded-xl focus:ring-primary-500 transition-all font-mono text-sm" placeholder="116.27364" />
          </div>
          <div class="md:col-span-2 space-y-2 relative group">
            <label class="block text-sm font-bold text-slate-700 transition-colors group-focus-within:text-primary-600">Alamat Lengkap / Patokan Jalan</label>
            <InputText v-model="form.address" placeholder="Contoh: Depan Pasar Renteng sebelah timur" class="w-full h-12 px-4 bg-slate-50 border-slate-200 rounded-xl focus:ring-primary-500 transition-all text-base" />
          </div>
          <div class="md:col-span-2 space-y-2 relative group">
            <label class="block text-sm font-bold text-slate-700 transition-colors group-focus-within:text-primary-600">Kecamatan Terkait</label>
            <Select v-model="form.regionId" :options="regions" option-label="name" option-value="id" placeholder="Pilih wilayah administratif" required class="w-full bg-slate-50 border-slate-200 rounded-xl focus:ring-primary-500 transition-all text-base h-12 flex items-center" />
          </div>
        </div>
      </div>

      <!-- STEP 3: DETAIL INFO -->
      <div v-show="step === 3" class="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/40 border border-slate-100 animate-fade-in">
        <div class="mb-6">
          <h2 class="text-xl font-bold text-slate-900 mb-1">Rincian Informasi Laporan</h2>
          <p class="text-slate-500 text-sm">Lengkapi keterangan ini untuk membantu petugas mengidentifikasi skala penanganan.</p>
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
            <Select v-model="form.category" :options="categories" option-label="label" option-value="value" placeholder="Pilih kategori" required class="w-full bg-slate-50 border-slate-200 rounded-xl focus:ring-primary-500 transition-all text-base h-12 flex items-center" />
          </div>
          <div class="space-y-2 relative group">
            <label class="block text-sm font-bold text-slate-700 transition-colors group-focus-within:text-primary-600">Perkiraan Tingkat Keparahan</label>
            <Select v-model="form.severity" :options="severities" option-label="label" option-value="value" placeholder="Pilih tingkat urgensi" required class="w-full bg-slate-50 border-slate-200 rounded-xl focus:ring-primary-500 transition-all text-base h-12 flex items-center" />
          </div>
          <div class="md:col-span-2 space-y-2 relative group">
            <label class="block text-sm font-bold text-slate-700 transition-colors group-focus-within:text-primary-600">Deskripsi Tambahan / Kronologi</label>
            <Textarea v-model="form.description" rows="5" placeholder="Tuliskan keterangan tambahan yang bisa membantu petugas menganalisis kebutuhan alat berat atau material... (Opsional)" class="w-full p-4 bg-slate-50 border-slate-200 rounded-xl focus:ring-primary-500 transition-all text-base" />
          </div>
        </div>
      </div>

      <!-- STEP 4: SUCCESS SCREEN -->
      <div v-if="step === 4" class="bg-white rounded-3xl p-10 shadow-xl shadow-emerald-200/40 border border-emerald-100 text-center animate-fade-in relative overflow-hidden">
        <div class="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
        <div class="absolute -top-32 -left-32 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl"></div>
        <div class="absolute -bottom-32 -right-32 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl"></div>
        
        <div class="w-24 h-24 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-6 relative z-10 shadow-lg shadow-emerald-500/20">
          <CheckCircle2 :size="48" />
        </div>
        <h2 class="text-3xl font-extrabold text-slate-900 mb-4 relative z-10">Laporan Berhasil Terkirim!</h2>
        <p class="text-slate-600 mb-8 max-w-md mx-auto relative z-10 font-medium leading-relaxed">
          Terima kasih atas kepedulian Anda. Laporan kerusakan telah masuk ke dalam antrean sistem dan akan segera diverifikasi oleh tim terkait.
        </p>
        
        <div class="bg-slate-50 rounded-2xl p-6 border border-slate-100 mb-8 inline-block text-left relative z-10 shadow-inner">
          <h3 class="text-sm font-extrabold text-slate-500 uppercase tracking-widest mb-4">Langkah Selanjutnya:</h3>
          <ul class="space-y-4">
            <li class="flex items-start gap-3 text-sm text-slate-700 font-medium">
              <div class="w-6 h-6 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center shrink-0 mt-0.5">1</div>
              Petugas akan memverifikasi keabsahan laporan dalam waktu 1x24 jam.
            </li>
            <li class="flex items-start gap-3 text-sm text-slate-700 font-medium">
              <div class="w-6 h-6 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center shrink-0 mt-0.5">2</div>
              Anda akan menerima notifikasi jika status laporan berubah (Diproses/Selesai).
            </li>
            <li class="flex items-start gap-3 text-sm text-slate-700 font-medium">
              <div class="w-6 h-6 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center shrink-0 mt-0.5">3</div>
              Pantau progres penanganan di halaman detail laporan atau dashboard.
            </li>
          </ul>
        </div>

        <div class="flex flex-col sm:flex-row items-center justify-center gap-4 relative z-10">
          <Button type="button" @click="router.push(reportId ? `/reports/${reportId}` : '/dashboard')" label="Lacak Status Laporan" class="bg-primary-600 hover:bg-primary-700 border-none px-8 py-3.5 rounded-xl font-bold shadow-lg shadow-primary-500/30 transition-transform hover:-translate-y-1 w-full sm:w-auto" />
          <Button type="button" @click="router.push('/dashboard')" label="Kembali ke Beranda" class="bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 px-8 py-3.5 rounded-xl font-bold shadow-sm w-full sm:w-auto" />
        </div>
      </div>

      <!-- Navigation Actions -->
      <div v-if="step < 4" class="flex items-center justify-between mt-8 pt-6 border-t border-slate-200 px-4 sm:px-0">
        <Button v-if="step > 1" type="button" @click="step--" label="Kembali" class="bg-white text-slate-700 border border-slate-200 shadow-sm hover:bg-slate-50 font-bold px-6 py-3 rounded-xl transition-all h-14">
          <template #icon><ChevronLeft :size="20" class="mr-2" /></template>
        </Button>
        <div v-else></div> <!-- Spacer for flex alignment -->

        <Button v-if="step < 3" type="button" @click="nextStep" label="Lanjutkan" class="bg-primary-600 border-none shadow-[0_10px_20px_rgba(20,184,166,0.2)] hover:shadow-[0_15px_30px_rgba(20,184,166,0.3)] hover:-translate-y-1 font-bold px-8 py-3 rounded-xl transition-all h-14 text-lg">
          <template #icon><ChevronRight :size="20" class="ml-2" /></template>
        </Button>

        <Button v-if="step === 3" type="submit" label="Kirim Laporan Resmi" :loading="loading" class="bg-primary-600 border-none shadow-[0_10px_20px_rgba(20,184,166,0.2)] hover:shadow-[0_15px_30px_rgba(20,184,166,0.3)] hover:-translate-y-1 font-bold px-8 py-3 rounded-xl transition-all h-14 text-lg">
          <template #icon><Send :size="20" class="mr-2" /></template>
        </Button>
      </div>
    </form>

    <!-- WebRTC Camera Dialog for Desktop -->
    <CameraCapture v-model:visible="cameraVisible" @capture="onCameraCapture" />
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

/* Custom Select styling to make PrimeVue look like Shadcn */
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

/* Override leaflet popup styles */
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
