<script setup lang="ts">
import { ref, onBeforeUnmount } from 'vue'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import { Camera, X, RefreshCcw } from 'lucide-vue-next'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  'capture': [file: File]
}>()

const videoRef = ref<HTMLVideoElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
const stream = ref<MediaStream | null>(null)
const error = ref('')
const facingMode = ref<'environment' | 'user'>('environment')
const isStarting = ref(false)

async function startCamera() {
  error.value = ''
  isStarting.value = true
  try {
    if (stream.value) {
      stream.value.getTracks().forEach(track => track.stop())
    }
    const mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: facingMode.value, width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false
    })
    stream.value = mediaStream
    if (videoRef.value) {
      videoRef.value.srcObject = mediaStream
    }
  } catch (err: any) {
    error.value = 'Gagal mengakses kamera. Pastikan Anda telah memberikan izin.'
    console.error(err)
  } finally {
    isStarting.value = false
  }
}

function stopCamera() {
  if (stream.value) {
    stream.value.getTracks().forEach(track => track.stop())
    stream.value = null
  }
}

function toggleCamera() {
  facingMode.value = facingMode.value === 'environment' ? 'user' : 'environment'
  startCamera()
}

function takePhoto() {
  if (!videoRef.value || !canvasRef.value) return
  
  const video = videoRef.value
  const canvas = canvasRef.value
  canvas.width = video.videoWidth
  canvas.height = video.videoHeight
  
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
  
  canvas.toBlob((blob) => {
    if (blob) {
      const file = new File([blob], `capture_${Date.now()}.jpg`, { type: 'image/jpeg' })
      emit('capture', file)
      close()
    }
  }, 'image/jpeg', 0.85)
}

function close() {
  stopCamera()
  emit('update:visible', false)
}

function onShow() {
  startCamera()
}

function onHide() {
  stopCamera()
}

onBeforeUnmount(() => {
  stopCamera()
})
</script>

<template>
  <Dialog
    :visible="visible"
    @update:visible="$emit('update:visible', $event)"
    @show="onShow"
    @hide="onHide"
    modal
    header="Ambil Foto"
    :style="{ width: '100%', maxWidth: '600px' }"
    :closable="false"
    class="custom-camera-dialog"
  >
    <template #header>
      <div class="flex items-center justify-between w-full">
        <h3 class="font-bold text-slate-800 text-lg">Kamera Langsung</h3>
        <button type="button" @click="close" class="text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 p-2 rounded-full transition-colors">
          <X :size="20" />
        </button>
      </div>
    </template>

    <div class="flex flex-col items-center gap-4 py-2">
      <div v-if="error" class="bg-red-50 text-red-600 p-4 rounded-xl text-sm w-full font-medium">
        {{ error }}
      </div>
      
      <div class="relative w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-inner flex items-center justify-center">
        <div v-if="isStarting" class="absolute inset-0 flex items-center justify-center text-white/50 text-sm font-medium">
          Memulai kamera...
        </div>
        <video 
          ref="videoRef" 
          autoplay 
          playsinline 
          class="w-full h-full object-cover"
        ></video>
      </div>

      <canvas ref="canvasRef" class="hidden"></canvas>

      <div class="flex items-center justify-center gap-6 mt-2 w-full">
        <button 
          type="button" 
          @click="toggleCamera"
          class="flex flex-col items-center gap-1 text-slate-500 hover:text-primary-600 transition-colors p-2"
        >
          <div class="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
            <RefreshCcw :size="18" />
          </div>
          <span class="text-[10px] font-bold uppercase tracking-widest">Balik</span>
        </button>

        <button 
          type="button"
          @click="takePhoto"
          class="w-20 h-20 rounded-full border-4 border-slate-200 p-1 flex items-center justify-center hover:scale-105 transition-transform group focus:outline-none"
        >
          <div class="w-full h-full rounded-full bg-primary-500 group-hover:bg-primary-600 transition-colors shadow-lg flex items-center justify-center text-white">
            <Camera :size="28" />
          </div>
        </button>
        
        <div class="w-10"></div> <!-- Spacer to balance flex -->
      </div>
    </div>
  </Dialog>
</template>

<style>
.custom-camera-dialog .p-dialog-header {
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #f1f5f9;
}
.custom-camera-dialog .p-dialog-content {
  padding: 1.5rem;
}
</style>
