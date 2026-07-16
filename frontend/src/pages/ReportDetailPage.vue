<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import Textarea from 'primevue/textarea'
import {
  CalendarDays, Camera, CheckCircle2, Clock3, ImageIcon,
  MapPin, ShieldCheck, UserRound, Wrench, X, ArrowLeft, ArrowRight, Play, AlertTriangle, FileText, Trash2, Printer, ThumbsUp, MessageSquare, Send
} from 'lucide-vue-next'
import { api, errorMessage } from '../services/api'
import { useAuthStore } from '../stores/auth'
import type { Report, ReportStatus, ReportComment } from '../types'
import StatusBadge from '../components/StatusBadge.vue'
import SkeletonLoader from '../components/SkeletonLoader.vue'
import { useToast } from 'primevue/usetoast'
import { LMap, LTileLayer, LMarker, LPopup } from '@vue-leaflet/vue-leaflet'
import L from 'leaflet'

const customIcon = L.icon({
  iconUrl: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="36" height="46" viewBox="0 0 30 38"><path fill="#ef4444" stroke="#ffffff" stroke-width="2" d="M15 1.5C7.54 1.5 1.5 7.54 1.5 15c0 10.2 13.5 21.5 13.5 21.5S28.5 25.2 28.5 15C28.5 7.54 22.46 1.5 15 1.5Z"/><circle cx="15" cy="15" r="5" fill="#ffffff"/></svg>')}`,
  iconSize: [36, 46],
  iconAnchor: [18, 46],
  popupAnchor: [0, -42],
})

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const toast = useToast()
const report = ref<Report | null>(null)
const error = ref('')
const loading = ref(true)
const dialogOpen = ref(false)
const targetStatus = ref<ReportStatus>('diverifikasi')
const note = ref('')
const afterPhoto = ref<File | null>(null)
const saving = ref(false)

const isOfficer = computed(() => ['officer', 'admin'].includes(auth.user?.role ?? ''))
const beforePhotos = computed(() => report.value?.photos?.filter((photo) => photo.type === 'before') ?? [])
const afterPhotos = computed(() => report.value?.photos?.filter((photo) => photo.type === 'after') ?? [])
const previewPhoto = ref<{ url: string; label: string } | null>(null)

const comments = ref<ReportComment[]>([])
const loadingComments = ref(false)
const commentContent = ref('')
const submittingComment = ref(false)
const togglingUpvote = ref(false)

const resolutionText = computed(() => {
  if (afterPhotos.value.length) return 'Dokumentasi hasil penanganan sudah tersedia.'
  if (report.value?.status === 'selesai') return 'Laporan selesai, tetapi dokumentasi hasil belum tersedia.'
  if (report.value?.status === 'ditolak') return 'Laporan ditolak sehingga tidak memiliki foto hasil perbaikan.'
  return 'Foto hasil akan muncul setelah petugas menyelesaikan penanganan.'
})

const nextActions = computed<ReportStatus[]>(() => {
  if (!report.value) return []
  const map: Record<ReportStatus, ReportStatus[]> = {
    menunggu: ['diverifikasi', 'ditolak'],
    diverifikasi: ['diproses', 'ditolak'],
    diproses: ['selesai', 'ditolak'],
    selesai: auth.user?.role === 'admin' ? ['diverifikasi'] : [],
    ditolak: auth.user?.role === 'admin' ? ['diverifikasi'] : [],
  }
  return map[report.value.status]
})

async function load() {
  loading.value = true
  try {
    const response = await api.get(`/reports/${route.params.id}`)
    report.value = response.data.data
    await loadComments()
  } catch (requestError) {
    error.value = errorMessage(requestError)
  } finally {
    loading.value = false
  }
}

async function loadComments() {
  loadingComments.value = true
  try {
    const response = await api.get(`/reports/${route.params.id}/comments`)
    comments.value = response.data.data
  } catch (e) {
    console.error("Gagal memuat komentar", e)
  } finally {
    loadingComments.value = false
  }
}

async function submitComment() {
  if (!commentContent.value.trim() || submittingComment.value) return
  submittingComment.value = true
  try {
    const response = await api.post(`/reports/${route.params.id}/comments`, { content: commentContent.value })
    comments.value.push(response.data.data)
    commentContent.value = ''
    toast.add({ severity: 'success', summary: 'Terkirim', detail: 'Komentar berhasil ditambahkan', life: 3000 })
  } catch (e) {
    toast.add({ severity: 'error', summary: 'Gagal', detail: errorMessage(e), life: 3000 })
  } finally {
    submittingComment.value = false
  }
}

async function toggleUpvote() {
  if (!auth.isAuthenticated) {
    router.push('/login')
    return
  }
  if (!report.value || togglingUpvote.value) return
  togglingUpvote.value = true
  try {
    const action = report.value.isUpvoted ? 'remove' : 'add'
    await api.post(`/reports/${route.params.id}/upvote`)
    report.value.isUpvoted = action === 'add'
    report.value.upvoteCount += (action === 'add' ? 1 : -1)
  } catch (e) {
    toast.add({ severity: 'error', summary: 'Gagal', detail: errorMessage(e), life: 3000 })
  } finally {
    togglingUpvote.value = false
  }
}

function handlePrint() {
  window.print()
}

function openAction(status: ReportStatus) {
  targetStatus.value = status
  note.value = ''
  afterPhoto.value = null
  dialogOpen.value = true
}

async function updateStatus() {
  if (!report.value) return
  saving.value = true
  error.value = ''
  try {
    if (targetStatus.value === 'selesai' && afterPhoto.value) {
      const photos = new FormData()
      photos.append('photo', afterPhoto.value)
      await api.post(`/reports/${report.value.id}/photos`, photos)
    }
    await api.patch(`/reports/${report.value.id}/status`, {
      status: targetStatus.value,
      note: note.value,
      rejectReason: targetStatus.value === 'ditolak' ? note.value : undefined,
    })
    dialogOpen.value = false
    toast.add({ severity: 'success', summary: 'Berhasil', detail: `Status laporan diperbarui ke "${targetStatus.value}".`, life: 4000 })
    // Background refresh — no full loading spinner
    const response = await api.get(`/reports/${route.params.id}`)
    report.value = response.data.data
  } catch (requestError) {
    error.value = errorMessage(requestError)
    toast.add({ severity: 'error', summary: 'Gagal', detail: error.value, life: 5000 })
  } finally {
    saving.value = false
  }
}

async function confirmDelete() {
  if (!confirm('Apakah Anda yakin ingin menghapus laporan ini secara permanen?')) return
  
  saving.value = true
  error.value = ''
  try {
    await api.delete(`/reports/${report.value!.id}`)
    router.replace('/dashboard')
  } catch (err) {
    error.value = errorMessage(err)
    saving.value = false
  }
}

onMounted(load)

const getSeverityClass = (sev: string) => {
  if (sev === 'berat') return 'bg-red-50 text-red-700 border-red-200 shadow-sm shadow-red-500/10'
  if (sev === 'sedang') return 'bg-amber-50 text-amber-700 border-amber-200 shadow-sm shadow-amber-500/10'
  return 'bg-yellow-50 text-yellow-700 border-yellow-200'
}

const statusSteps = ['menunggu', 'diverifikasi', 'diproses', 'selesai']
const getStepIndex = (status: string) => {
  if (status === 'ditolak') return -1;
  return statusSteps.indexOf(status);
}
</script>

<template>
  <div class="max-w-6xl mx-auto pt-8 px-4 sm:px-6 lg:px-8 space-y-8 animate-fade-in pb-24">
    <div class="mb-4 flex flex-wrap items-center justify-between gap-4">
      <button type="button" @click="router.back()" class="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-primary-600 bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-sm hover:shadow-md hover:border-primary-200 transition-all">
        <ArrowLeft :size="16" /> Kembali ke Daftar
      </button>

      <div class="flex gap-2 print:hidden">
        <button type="button" @click="handlePrint" class="inline-flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-primary-600 bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-sm hover:shadow-md hover:border-primary-200 transition-all">
          <Printer :size="16" /> Cetak PDF
        </button>
        <template v-if="report && report.status === 'menunggu' && report.reporterId === auth.user?.id">
          <RouterLink :to="`/reports/${report.id}/edit`" class="inline-flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-primary-600 bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-sm hover:shadow-md hover:border-primary-200 transition-all">
            <Wrench :size="16" /> Edit
          </RouterLink>
          <button type="button" @click="confirmDelete" :disabled="saving" class="inline-flex items-center gap-2 text-sm font-bold text-red-600 hover:text-white hover:bg-red-600 border border-red-200 bg-red-50 px-4 py-2 rounded-xl shadow-sm hover:shadow-md transition-all disabled:opacity-50">
            <Trash2 :size="16" /> Hapus
          </button>
        </template>
      </div>
    </div>

    <div v-if="error" class="bg-red-50 text-red-700 p-4 rounded-2xl border border-red-100 font-medium flex items-center gap-3">
      <AlertTriangle class="shrink-0" /> {{ error }}
    </div>

    <div v-if="loading" class="space-y-8">
      <div class="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
        <SkeletonLoader type="text" :count="2" />
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div class="lg:col-span-2"><SkeletonLoader type="card" :count="2" /></div>
        <div><SkeletonLoader type="card" /></div>
      </div>
    </div>

    <template v-else-if="report">
      <!-- Premium Detail Header -->
      <header class="bg-white rounded-3xl p-6 md:p-10 shadow-xl shadow-slate-200/40 border border-slate-100 relative group">
        <!-- Glow Effect -->
        <div class="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none z-0">
          <div class="absolute -right-20 -top-20 w-64 h-64 bg-primary-500/5 rounded-full blur-3xl group-hover:bg-primary-500/10 transition-colors duration-700"></div>
        </div>
        
        <div class="relative z-10 flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div class="flex-1">
            <span class="inline-block px-3 py-1 bg-primary-50 text-primary-600 rounded-lg text-[10px] font-extrabold uppercase tracking-widest mb-4 border border-primary-100">
              Kategori Laporan: {{ report.category.replace('_', ' ') }}
            </span>
            <h1 class="text-3xl md:text-5xl font-extrabold text-slate-900 mb-6 leading-tight tracking-tight">{{ report.title }}</h1>
            <div class="flex flex-wrap items-center gap-x-6 gap-y-4 text-sm font-bold text-slate-600 mb-6">
              <span class="flex items-center gap-1.5 px-4 py-1.5 bg-slate-50 rounded-xl text-slate-700 border border-slate-200 shadow-sm">
                ID: #{{ String(report.id).substring(0,8).toUpperCase() }}
              </span>
              <span class="flex items-center gap-1.5"><MapPin :size="16" class="text-primary-500" /> {{ report.address || report.regionName }}</span>
              <span class="flex items-center gap-1.5"><CalendarDays :size="16" class="text-primary-500" /> {{ new Date(report.createdAt).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' }) }}</span>
            </div>

            <!-- Upvote Button -->
            <button 
              type="button" 
              @click="toggleUpvote" 
              :disabled="togglingUpvote"
              :class="['inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl font-bold transition-all shadow-sm', report.isUpvoted ? 'bg-primary-500 text-white shadow-primary-500/30 border border-primary-400' : 'bg-white text-slate-700 border border-slate-200 hover:border-primary-300 hover:text-primary-600 hover:bg-primary-50']"
            >
              <ThumbsUp :size="18" :class="report.isUpvoted ? 'fill-current' : ''" /> 
              {{ report.isUpvoted ? 'Mendukung' : 'Dukung Laporan' }}
              <span class="ml-2 pl-3 border-l" :class="report.isUpvoted ? 'border-primary-400' : 'border-slate-200'">{{ report.upvoteCount }}</span>
            </button>
          </div>
          <div class="shrink-0 flex flex-col items-end gap-3">
            <StatusBadge :status="report.status" class="scale-110 origin-right" />
            <span :class="['px-4 py-1.5 rounded-xl text-[10px] font-extrabold uppercase tracking-wider border inline-flex items-center gap-1.5', getSeverityClass(report.severity)]">
              Prioritas {{ report.severity }}
            </span>
          </div>
        </div>
        
        <!-- Interactive Stepper -->
        <div class="mt-10 pt-8 border-t border-slate-100 relative z-10">
          <div class="flex items-center justify-between relative">
            <!-- Connecting Line -->
            <div class="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-100 rounded-full z-0 overflow-hidden">
              <div class="h-full bg-primary-500 transition-all duration-1000 ease-out" :style="{ width: report.status === 'ditolak' ? '0%' : `${(getStepIndex(report.status) / 3) * 100}%` }"></div>
            </div>
            
            <!-- Steps -->
            <div v-for="(step, idx) in statusSteps" :key="step" class="relative z-10 flex flex-col items-center gap-2">
              <div :class="[
                'w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border-4 transition-all duration-500',
                getStepIndex(report.status) > idx ? 'bg-primary-500 border-white text-white shadow-md' :
                getStepIndex(report.status) === idx ? 'bg-white border-primary-500 text-primary-600 shadow-lg scale-110' :
                report.status === 'ditolak' && idx === 0 ? 'bg-red-500 border-white text-white' :
                'bg-slate-100 border-white text-slate-400'
              ]">
                <CheckCircle2 v-if="getStepIndex(report.status) > idx" :size="20" />
                <span v-else>{{ idx + 1 }}</span>
              </div>
              <span :class="[
                'text-[10px] font-extrabold uppercase tracking-wider hidden sm:block',
                getStepIndex(report.status) >= idx ? 'text-slate-800' : 'text-slate-400'
              ]">{{ step }}</span>
            </div>
          </div>
        </div>
      </header>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Main Content (Evidence & Detail) -->
        <div class="lg:col-span-2 space-y-8">
          
          <!-- Evidence Section -->
          <section>
            <div class="flex items-end justify-between mb-6 px-2">
              <div>
                <span class="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest block mb-1">Bukti Penanganan Laporan</span>
                <h2 class="text-2xl font-bold text-slate-900">Kondisi Lapangan Terkini</h2>
              </div>
              <span class="text-xs font-bold bg-white border border-slate-200 px-3 py-1.5 rounded-xl text-slate-600 shadow-sm flex items-center gap-1.5">
                <Camera :size="14"/> {{ beforePhotos.length + afterPhotos.length }} Foto Terlampir
              </span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 relative">
              <!-- Connector Icon in Desktop -->
              <div class="hidden sm:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white border border-slate-100 shadow-xl items-center justify-center text-primary-500 z-10 group hover:scale-110 transition-transform cursor-pointer">
                <ArrowRight :size="24" />
              </div>

              <!-- Before Card -->
              <article class="bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden flex flex-col group/card">
                <header class="p-5 bg-slate-100 flex items-center gap-4 border-b border-slate-200 relative z-10">
                  <div class="w-12 h-12 rounded-2xl bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 border border-slate-300 shadow-sm">
                    <UserRound :size="24" />
                  </div>
                  <div class="flex-1">
                    <small class="block text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">Sebelum Penanganan</small>
                    <h3 class="font-bold text-slate-900 text-base">Foto dari Pelapor</h3>
                  </div>
                </header>
                
                <div class="relative bg-slate-100 aspect-[4/3] group/img cursor-pointer overflow-hidden z-0" v-if="beforePhotos[0]" @click="previewPhoto = { url: beforePhotos[0].url, label: 'Kondisi sebelum penanganan' }">
                  <img :src="beforePhotos[0].url" alt="Kondisi awal" class="w-full h-full object-cover transition-transform duration-700 group-hover/img:scale-110" />
                  <div class="absolute inset-0 bg-slate-900/20 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                    <span class="bg-white/95 text-slate-900 px-5 py-2.5 rounded-full font-bold text-sm flex items-center gap-2 shadow-lg transform translate-y-4 group-hover/img:translate-y-0 transition-transform duration-300">
                      <ImageIcon :size="18" class="text-primary-600" /> Lihat Detail
                    </span>
                  </div>
                </div>
                <div v-else class="flex-1 min-h-[300px] bg-slate-50/50 border-t border-slate-100 flex flex-col items-center justify-center text-slate-400 p-8 text-center relative overflow-hidden">
                  <div class="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/diagonal-stripes.png')] opacity-5"></div>
                  <Camera :size="48" class="mb-4 text-slate-300 relative z-10" />
                  <strong class="text-slate-700 font-bold mb-1 relative z-10 text-lg">Foto awal tidak tersedia</strong>
                  <p class="text-sm relative z-10 max-w-[200px]">Pelapor tidak menyertakan foto saat membuat laporan.</p>
                </div>

                <footer class="p-5 bg-white text-xs text-slate-500 flex items-center justify-between border-t border-slate-100">
                  <div class="flex items-center gap-2 font-bold">
                    <CalendarDays :size="14" class="text-slate-400" />
                    {{ new Date(report.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) }}
                  </div>
                </footer>
              </article>

              <!-- After Card -->
              <article class="bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden flex flex-col group/card">
                <header class="p-5 bg-emerald-100 flex items-center gap-4 border-b border-emerald-200 relative z-10">
                  <div class="w-12 h-12 rounded-2xl bg-emerald-200 text-emerald-800 flex items-center justify-center shrink-0 border border-emerald-300 shadow-sm">
                    <Wrench :size="24" />
                  </div>
                  <div class="flex-1">
                    <small class="block text-[10px] font-extrabold text-emerald-700/70 uppercase tracking-widest">Sesudah Penanganan</small>
                    <h3 class="font-bold text-emerald-900 text-base">Foto dari Petugas</h3>
                  </div>
                </header>
                
                <div class="relative bg-slate-100 aspect-[4/3] group/img cursor-pointer overflow-hidden z-0" v-if="afterPhotos[0]" @click="previewPhoto = { url: afterPhotos[0].url, label: 'Kondisi sesudah penanganan' }">
                  <img :src="afterPhotos[0].url" alt="Kondisi akhir" class="w-full h-full object-cover transition-transform duration-700 group-hover/img:scale-110" />
                  <div class="absolute inset-0 bg-slate-900/20 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                    <span class="bg-emerald-500 text-white px-5 py-2.5 rounded-full font-bold text-sm flex items-center gap-2 shadow-lg transform translate-y-4 group-hover/img:translate-y-0 transition-transform duration-300">
                      <CheckCircle2 :size="18" /> Bukti Perbaikan
                    </span>
                  </div>
                </div>
                <div v-else class="flex-1 min-h-[300px] bg-slate-50/50 border-t border-slate-100 flex flex-col items-center justify-center text-slate-400 p-8 text-center relative overflow-hidden">
                  <div class="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/diagonal-stripes.png')] opacity-5"></div>
                  <div class="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mb-4 relative z-10">
                    <Clock3 :size="32" class="text-slate-400" />
                  </div>
                  <strong class="text-slate-700 font-bold mb-2 relative z-10 text-lg leading-tight">{{ report.status === 'selesai' ? 'Belum Ada Foto' : 'Menunggu Penanganan' }}</strong>
                  <p class="text-sm relative z-10">{{ resolutionText }}</p>
                </div>

                <footer :class="['p-5 text-xs flex items-center justify-between border-t font-bold', afterPhotos.length ? 'bg-emerald-50/50 border-emerald-100 text-emerald-700' : 'bg-white border-slate-100 text-slate-500']">
                  <div class="flex items-center gap-2">
                    <component :is="afterPhotos.length ? ShieldCheck : Clock3" :size="14" />
                    <span>{{ afterPhotos.length ? 'Perbaikan Terverifikasi' : 'Status Pending' }}</span>
                  </div>
                </footer>
              </article>
            </div>
          </section>

          <!-- Text Details -->
          <article class="bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden">
            <header class="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
              <div class="w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center">
                <FileText :size="16" />
              </div>
              <h2 class="text-lg font-bold text-slate-900">Keterangan Tambahan Laporan</h2>
            </header>
            <div class="p-8 space-y-8">
              <div class="relative">
                <div class="absolute -left-4 top-0 bottom-0 w-1 bg-primary-500 rounded-r-full"></div>
                <p class="text-slate-700 leading-relaxed text-base whitespace-pre-wrap font-medium">
                  {{ report.description || 'Tidak ada deskripsi tambahan yang diberikan oleh pelapor.' }}
                </p>
              </div>
              
              <div class="grid grid-cols-2 md:grid-cols-3 gap-6 pt-6 border-t border-slate-100">
                <div class="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <span class="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">Kategori Infrastruktur</span>
                  <strong class="text-sm text-slate-900 capitalize">{{ report.category.replace('_', ' ') }}</strong>
                </div>
                <div class="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <span class="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">Tingkat Kerusakan</span>
                  <strong class="text-sm text-slate-900 capitalize">{{ report.severity }}</strong>
                </div>
                <div class="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <span class="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">Wilayah Operasional</span>
                  <strong class="text-sm text-slate-900">{{ report.regionName }}</strong>
                </div>
              </div>
            </div>
          </article>

          <!-- Map Section -->
          <article v-if="report.lat && report.lng" class="bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden">
            <header class="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
              <div class="w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center">
                <MapPin :size="16" />
              </div>
              <h2 class="text-lg font-bold text-slate-900">Titik Koordinat Lapangan</h2>
            </header>
            <div class="h-[350px] relative z-0">
              <LMap :zoom="16" :center="[Number(report.lat), Number(report.lng)]" :use-global-leaflet="false" class="z-0">
                <LTileLayer
                  url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                  :max-zoom="19"
                  :keep-buffer="8"
                  attribution='&copy; OpenStreetMap contributors'
                />
                <LMarker :lat-lng="[Number(report.lat), Number(report.lng)]" :icon="customIcon">
                  <LPopup :options="{ className: 'custom-popup' }">
                    <div class="p-2 font-bold text-center">Titik Insiden<br/><span class="text-xs text-slate-500 font-normal">{{ report.lat }}, {{ report.lng }}</span></div>
                  </LPopup>
                </LMarker>
              </LMap>
            </div>
            <footer class="p-4 bg-slate-50 border-t border-slate-100 text-sm font-medium text-slate-600 flex items-center gap-2">
              <MapPin :size="16" class="text-slate-400 shrink-0" /> {{ report.address || report.regionName }}
            </footer>
          </article>

          <!-- Comments Section -->
          <article class="bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden print:hidden">
            <header class="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                  <MessageSquare :size="16" />
                </div>
                <h2 class="text-lg font-bold text-slate-900">Diskusi Laporan</h2>
              </div>
              <span class="text-xs font-bold bg-white border border-slate-200 px-3 py-1.5 rounded-xl text-slate-600 shadow-sm">{{ comments.length }} Komentar</span>
            </header>
            
            <div class="p-6">
              <!-- Comment List -->
              <div class="space-y-6 mb-8 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                <div v-if="loadingComments" class="flex justify-center p-4">
                  <SkeletonLoader type="text" :count="3" />
                </div>
                <div v-else-if="!comments.length" class="text-center py-10">
                  <MessageSquare :size="32" class="mx-auto text-slate-300 mb-3" />
                  <p class="text-slate-500 font-medium text-sm">Belum ada diskusi untuk laporan ini.</p>
                </div>
                <div v-for="comment in comments" :key="comment.id" class="flex gap-4 group/comment">
                  <div class="shrink-0">
                    <img v-if="comment.userAvatar" :src="comment.userAvatar" alt="Avatar" class="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm" />
                    <div v-else class="w-10 h-10 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center font-bold text-sm border-2 border-white shadow-sm uppercase">
                      {{ comment.userName.substring(0,2) }}
                    </div>
                  </div>
                  <div class="flex-1 min-w-0 bg-slate-50 border border-slate-100 rounded-2xl rounded-tl-none p-4 relative group-hover/comment:border-slate-200 transition-colors">
                    <div class="flex items-center justify-between mb-2">
                      <div class="flex items-center gap-2">
                        <span class="font-bold text-slate-900 text-sm">{{ comment.userName }}</span>
                        <span v-if="['admin', 'officer'].includes(comment.userRole)" class="text-[9px] px-2 py-0.5 rounded-full bg-primary-100 text-primary-700 font-extrabold uppercase tracking-wider">
                          Petugas
                        </span>
                      </div>
                      <span class="text-xs text-slate-400 font-medium">{{ new Date(comment.createdAt).toLocaleDateString('id-ID', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) }}</span>
                    </div>
                    <p class="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap">{{ comment.content }}</p>
                  </div>
                </div>
              </div>

              <!-- Comment Input -->
              <div v-if="auth.isAuthenticated" class="flex gap-4">
                <div class="shrink-0 hidden sm:block">
                  <div class="w-10 h-10 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center font-bold text-sm border-2 border-white shadow-sm uppercase">
                    {{ auth.user?.fullName?.substring(0,2) || 'ME' }}
                  </div>
                </div>
                <div class="flex-1 relative group">
                  <Textarea v-model="commentContent" :disabled="submittingComment" autoResize rows="2" placeholder="Tulis komentar atau pertanyaan..." class="w-full bg-slate-50 border-slate-200 rounded-2xl focus:ring-primary-500 text-sm p-4 pr-16 font-medium resize-none overflow-hidden" />
                  <button type="button" @click="submitComment" :disabled="!commentContent.trim() || submittingComment" class="absolute right-2 top-2 bottom-2 aspect-square flex items-center justify-center bg-primary-600 hover:bg-primary-700 text-white rounded-xl transition-colors disabled:opacity-50 disabled:hover:bg-primary-600 shadow-sm">
                    <Send :size="16" />
                  </button>
                </div>
              </div>
              <div v-else class="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-center">
                <p class="text-slate-600 text-sm mb-4">Silakan login untuk bergabung dalam diskusi</p>
                <RouterLink to="/login" class="inline-block bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-xl font-bold text-sm transition-colors shadow-sm">
                  Login Sekarang
                </RouterLink>
              </div>
            </div>
          </article>
        </div>

        <!-- Sidebar -->
        <aside class="space-y-6">
          <!-- Officer Actions -->
          <article v-if="isOfficer && nextActions.length > 0" class="bg-white rounded-3xl shadow-xl shadow-primary-500/10 border-2 border-primary-100 overflow-hidden relative group">
            <div class="absolute -inset-1 bg-gradient-to-br from-primary-400/20 to-blue-500/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <header class="p-6 border-b border-primary-100 bg-primary-50/50 relative z-10">
              <h2 class="text-lg font-bold text-primary-900 flex items-center gap-2"><Play :size="18" class="text-primary-500" fill="currentColor"/> Panel Tindakan Petugas</h2>
            </header>
            <div class="p-6 space-y-6 relative z-10 bg-white">
              <p class="text-sm text-slate-600 font-medium">Perbarui status laporan ini sesuai dengan progres penanganan teknis di lapangan.</p>
              <div class="flex flex-col gap-3">
                <Button v-for="action in nextActions" :key="action" :label="`Ubah Status ke ${action}`" :severity="action === 'ditolak' ? 'danger' : 'primary'" :outlined="action !== 'selesai'" @click="openAction(action)" class="w-full justify-center capitalize font-bold rounded-xl h-12 shadow-sm transition-transform hover:-translate-y-0.5" />
              </div>
            </div>
          </article>

          <!-- Status Timeline -->
          <article class="bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden">
            <header class="p-6 border-b border-slate-100 bg-slate-50/50">
              <h2 class="text-lg font-bold text-slate-900">Riwayat Perjalanan Status</h2>
            </header>
            <div class="p-6">
              <div class="relative before:absolute before:inset-0 before:ml-4 before:-translate-x-px md:before:mx-4 md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-slate-200 before:via-slate-200 before:to-transparent space-y-6">
                <div v-for="(item, idx) in report.history" :key="item.createdAt" class="relative flex items-start gap-4 group/tl">
                  <div class="flex items-center justify-center w-8 h-8 rounded-full border-4 border-white bg-slate-100 text-slate-500 shrink-0 z-10 mt-0.5 shadow-sm transition-transform group-hover/tl:scale-125">
                    <div :class="['w-2.5 h-2.5 rounded-full', idx === 0 ? 'bg-primary-500' : 'bg-slate-400']"></div>
                  </div>
                  <div class="flex-1 bg-slate-50 p-4 rounded-2xl border border-slate-100 shadow-sm transition-colors group-hover/tl:border-primary-200 group-hover/tl:bg-primary-50/30">
                    <div class="flex justify-between items-center mb-1.5">
                      <strong class="text-sm text-slate-900 capitalize">{{ item.newStatus }}</strong>
                      <small class="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider bg-white px-2 py-1 rounded-md border border-slate-100 shadow-sm">{{ new Date(item.createdAt).toLocaleDateString('id-ID', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) }}</small>
                    </div>
                    <p v-if="item.note" class="text-xs text-slate-600 mt-3 p-3 bg-white rounded-xl border border-slate-100 shadow-inner font-medium relative">
                      <span class="absolute -top-1.5 left-4 w-3 h-3 bg-white border-t border-l border-slate-100 rotate-45"></span>
                      {{ item.note }}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </aside>
      </div>
    </template>
  </div>

  <!-- Action Dialog -->
  <Dialog v-model:visible="dialogOpen" modal :header="`Pembaruan Status: ${targetStatus.charAt(0).toUpperCase() + targetStatus.slice(1)}`" :style="{ width: '550px', maxWidth: '95vw' }" class="p-fluid rounded-3xl overflow-hidden shadow-2xl">
    <div class="space-y-6 pt-4">
      <div class="bg-blue-50/80 p-5 rounded-2xl text-sm text-blue-800 flex gap-4 items-start border border-blue-100 shadow-sm">
        <ShieldCheck :size="24" class="shrink-0 mt-0.5 text-blue-600" />
        <p class="font-medium leading-relaxed">Pembaruan status ini bersifat final, akan terekam dalam audit trail sistem, dan dapat dilihat secara publik oleh warga pelapor.</p>
      </div>

      <div class="space-y-2">
        <label class="block text-sm font-bold text-slate-700">
          {{ targetStatus === 'ditolak' ? 'Alasan Penolakan Laporan (Wajib diisi)' : 'Catatan Perkembangan Lapangan (Opsional)' }}
        </label>
        <Textarea v-model="note" rows="4" class="w-full bg-slate-50 border-slate-200 rounded-xl focus:ring-primary-500 text-sm p-4 font-medium" placeholder="Ketik rincian pesan yang akan dibaca oleh pelapor..." />
      </div>
      
      <div v-if="targetStatus === 'selesai'" class="space-y-2">
        <label class="block text-sm font-bold text-slate-700">Unggah Bukti Foto Perbaikan (Wajib)</label>
        <div class="border-2 border-dashed border-slate-300 rounded-2xl p-8 bg-slate-50/50 text-center hover:bg-slate-50 transition-colors group relative overflow-hidden">
          <div class="absolute inset-0 bg-primary-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <Camera :size="32" class="mx-auto mb-3 text-slate-400 group-hover:text-primary-500 transition-colors" />
          <input type="file" accept="image/*" class="w-full max-w-xs mx-auto block text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-6 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-primary-100 file:text-primary-700 hover:file:bg-primary-200 hover:file:text-primary-800 cursor-pointer transition-colors relative z-10" @change="afterPhoto = ($event.target as HTMLInputElement).files?.[0] ?? null" />
        </div>
        <p class="text-xs text-slate-500 mt-1.5 font-medium flex items-center gap-1.5"><CheckCircle2 :size="12" class="text-emerald-500"/> Bukti foto akan menutup laporan secara resmi.</p>
      </div>
      
      <div class="flex justify-end pt-6 border-t border-slate-100 gap-3 mt-4">
        <Button label="Batal" severity="secondary" text @click="dialogOpen = false" class="font-bold rounded-xl px-6" />
        <Button label="Simpan Status Baru" :loading="saving" :disabled="targetStatus === 'selesai' && !afterPhoto && !afterPhotos.length" @click="updateStatus" class="bg-primary-600 border-none font-bold rounded-xl px-6 shadow-lg shadow-primary-500/20 hover:-translate-y-0.5 transition-transform" />
      </div>
    </div>
  </Dialog>

  <!-- Photo Preview Dialog -->
  <Dialog :visible="Boolean(previewPhoto)" modal :show-header="false" :style="{ width: '800px', maxWidth: '95vw', padding: 0 }" :content-style="{ padding: 0 }" class="overflow-hidden bg-transparent shadow-none" @update:visible="previewPhoto = null">
    <div class="relative bg-slate-900 rounded-3xl overflow-hidden shadow-2xl ring-1 ring-white/10">
      <button type="button" @click="previewPhoto = null" class="absolute top-4 right-4 z-20 w-12 h-12 bg-black hover:bg-slate-800 rounded-full text-white flex items-center justify-center transition-all hover:scale-110 border-2 border-white shadow-lg">
        <X :size="24" />
      </button>
      <div class="relative max-h-[85vh] flex items-center justify-center bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]">
        <img v-if="previewPhoto" :src="previewPhoto.url" :alt="previewPhoto.label" class="w-full h-auto object-contain max-h-[85vh] relative z-10" />
      </div>
      <div v-if="previewPhoto" class="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black via-black/80 to-transparent p-8 pt-20 z-20">
        <strong class="text-white text-xl font-bold block mb-1">{{ previewPhoto.label }}</strong>
        <p class="text-white/60 text-sm font-medium">Dokumentasi Laporan #{{ report ? String(report.id).substring(0,8).toUpperCase() : '' }}</p>
      </div>
    </div>
  </Dialog>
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
