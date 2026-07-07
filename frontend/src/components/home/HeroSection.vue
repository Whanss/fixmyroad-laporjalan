<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { Camera, Ticket, ShieldCheck, AlertCircle } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'

const router = useRouter()
const trackingId = ref('')

const phrases = [
  'laporan yang jelas.',
  'tindakan yang cepat.',
  'transparansi publik.',
  'partisipasi Anda.'
]

const currentPhraseIndex = ref(0)
const typedText = ref('')
const isDeleting = ref(false)
const typingSpeed = ref(100)

let typingTimer: ReturnType<typeof setTimeout> | null = null

function typeEffect() {
  const currentPhrase = phrases[currentPhraseIndex.value]
  
  if (isDeleting.value) {
    typedText.value = currentPhrase.substring(0, typedText.value.length - 1)
    typingSpeed.value = 50
  } else {
    typedText.value = currentPhrase.substring(0, typedText.value.length + 1)
    typingSpeed.value = 100
  }

  if (!isDeleting.value && typedText.value === currentPhrase) {
    isDeleting.value = true
    typingSpeed.value = 2000 // Pause before deleting
  } else if (isDeleting.value && typedText.value === '') {
    isDeleting.value = false
    currentPhraseIndex.value = (currentPhraseIndex.value + 1) % phrases.length
    typingSpeed.value = 500 // Pause before typing next
  }

  typingTimer = setTimeout(typeEffect, typingSpeed.value)
}

onMounted(() => {
  typingTimer = setTimeout(typeEffect, 1000)
})

onUnmounted(() => {
  if (typingTimer) clearTimeout(typingTimer)
})

function trackReport() {
  const id = trackingId.value.trim().replace(/^#/, '')
  if (id) router.push(`/reports/${id}`)
}
</script>

<template>
  <section class="relative min-h-[90vh] bg-slate-950 flex flex-col justify-center overflow-hidden">
    <!-- Aurora/Mesh Animated Background -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute -inset-[100%] opacity-50 mix-blend-screen" style="background-image: url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E');"></div>
      
      <!-- Primary Aurora -->
      <div class="absolute top-[20%] left-[20%] w-[50%] h-[50%] rounded-full bg-primary-600/30 blur-[120px] animate-blob mix-blend-screen origin-center" style="animation-duration: 20s; animation-direction: alternate;"></div>
      <!-- Secondary Aurora -->
      <div class="absolute top-[30%] right-[10%] w-[40%] h-[60%] rounded-full bg-blue-600/30 blur-[130px] animate-blob mix-blend-screen origin-top" style="animation-duration: 25s; animation-direction: alternate-reverse;"></div>
      <!-- Accent Aurora -->
      <div class="absolute bottom-[10%] left-[40%] w-[60%] h-[40%] rounded-full bg-emerald-500/20 blur-[100px] animate-blob mix-blend-screen origin-bottom" style="animation-duration: 18s; animation-delay: 2s;"></div>
    </div>
    
    <!-- Deep gradient mask -->
    <div class="absolute inset-0 bg-gradient-to-b from-transparent via-slate-950/80 to-slate-950 z-0 pointer-events-none"></div>
    <div class="absolute inset-0 bg-gradient-to-r from-slate-950 via-transparent to-slate-950 z-0 pointer-events-none opacity-80"></div>
    
    <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32 grid lg:grid-cols-2 gap-16 items-center">
      <!-- Content Area -->
      <div class="space-y-8">
        <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-primary-300 text-sm font-semibold tracking-wide backdrop-blur-md shadow-2xl shadow-primary-500/10">
          <ShieldCheck :size="16" class="text-primary-400" /> Platform Partisipasi Independen
        </div>
        
        <div class="relative">
          <!-- Invisible placeholder to lock the height dynamically based on screen size -->
          <h1 class="text-5xl md:text-6xl lg:text-7xl font-extrabold leading-[1.1] tracking-tight opacity-0 pointer-events-none select-none" aria-hidden="true">
            Jalan yang aman dimulai dari<br />
            <span class="text-transparent">tindakan yang cepat.</span>
          </h1>
          
          <!-- Actual animated text -->
          <h1 class="absolute top-0 left-0 text-5xl md:text-6xl lg:text-7xl font-extrabold text-white leading-[1.1] tracking-tight w-full">
            Jalan yang aman dimulai dari<br />
            <span class="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-emerald-400 relative inline-block">
              {{ typedText }}<span class="absolute -right-3 top-0 w-[4px] h-full bg-primary-400 animate-pulse"></span>
            </span>
          </h1>
        </div>
        
        <p class="text-lg md:text-xl text-slate-300 max-w-xl leading-relaxed font-medium">
          Sistem pelaporan kerusakan infrastruktur terpadu. Laporkan kendala jalan, pantau status pengerjaan, dan bantu ciptakan lingkungan publik yang lebih baik.
        </p>
        
        <div class="flex flex-col sm:flex-row gap-4 pt-6">
          <RouterLink to="/reports/new" class="group relative inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-bold text-white transition-all duration-300 bg-primary-600 rounded-full hover:bg-primary-500 hover:shadow-[0_0_30px_rgba(20,184,166,0.4)] hover:-translate-y-1">
            <Camera :size="20" class="group-hover:scale-110 transition-transform" />
            Lapor Kerusakan
            <div class="absolute inset-0 rounded-full ring-2 ring-primary-500 ring-offset-2 ring-offset-slate-950 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </RouterLink>
          
          <a href="#peta" class="group relative inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-bold text-white transition-all duration-300 bg-white/5 border border-white/10 rounded-full hover:bg-white/10 backdrop-blur-md hover:-translate-y-1">
            Jelajahi Peta
            <div class="absolute inset-0 rounded-full bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 group-hover:animate-shimmer transition-opacity"></div>
          </a>
        </div>
      </div>

      <!-- Tracking Card floating over aurora -->
      <div class="relative perspective-1000">
        <!-- Floating 3D effect container -->
        <div class="bg-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-[0_30px_60px_rgba(0,0,0,0.4)] transform lg:rotate-y-[-5deg] lg:rotate-x-[5deg] hover:rotate-0 transition-transform duration-700">
          
          <div class="absolute -top-10 -right-10 w-32 h-32 bg-primary-500/20 blur-[40px] rounded-full pointer-events-none"></div>
          
          <div class="relative z-10">
            <div class="flex items-center gap-4 mb-8">
              <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-primary-500/30">
                <Ticket :size="26" />
              </div>
              <div>
                <h2 class="text-2xl font-black text-white tracking-wide">Cek Tiket Laporan</h2>
                <p class="text-slate-400 font-medium">Pantau progres penanganan instan</p>
              </div>
            </div>
            
            <form @submit.prevent="trackReport" class="space-y-6">
              <div class="space-y-2">
                <label for="tracking-id" class="block text-sm font-bold text-slate-300 uppercase tracking-wider">Masukkan ID Laporan</label>
                <div class="relative group">
                  <InputText id="tracking-id" v-model="trackingId" placeholder="Contoh: 15" class="w-full h-14 pl-5 pr-32 bg-slate-900/50 border-slate-700/50 text-white placeholder-slate-500 rounded-xl focus:ring-primary-500 focus:border-primary-500 text-lg transition-all shadow-inner group-hover:bg-slate-900/70" />
                  <Button type="submit" label="Lacak" class="absolute right-1.5 top-1.5 bottom-1.5 bg-primary-600 hover:bg-primary-500 border-none shadow-md" />
                </div>
              </div>
            </form>
            
            <div class="mt-8 flex items-start gap-3 p-4 rounded-xl bg-primary-950/50 border border-primary-900/50 text-primary-200 text-sm backdrop-blur-sm">
              <AlertCircle :size="18" class="shrink-0 mt-0.5 text-primary-400" />
              <p class="leading-relaxed">Gunakan nomor ID laporan yang Anda dapatkan setelah berhasil melakukan pelaporan.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
@keyframes shimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}
.animate-shimmer {
  animation: shimmer 2s infinite;
}
.perspective-1000 {
  perspective: 1000px;
}
</style>
