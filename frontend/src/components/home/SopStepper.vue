<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { Camera, ClipboardCheck, Wrench, CheckCircle2 } from 'lucide-vue-next'

const sectionRef = ref<HTMLElement | null>(null)
const steps = ref([
  {
    id: 1,
    title: 'Laporan Masuk',
    desc: 'Warga mengirim data foto, GPS, dan keterangan kejadian.',
    icon: Camera,
    isActive: false,
    color: 'text-blue-500',
    bg: 'bg-blue-500',
  },
  {
    id: 2,
    title: 'Verifikasi Validitas',
    desc: 'Petugas wilayah memvalidasi keabsahan data dan memprioritaskan jadwal.',
    icon: ClipboardCheck,
    isActive: false,
    color: 'text-amber-500',
    bg: 'bg-amber-500',
  },
  {
    id: 3,
    title: 'Proses Eksekusi',
    desc: 'Tim teknis ditugaskan. Status berubah menjadi Dalam Penanganan.',
    icon: Wrench,
    isActive: false,
    color: 'text-primary-500',
    bg: 'bg-primary-500',
  },
  {
    id: 4,
    title: 'Dokumentasi Akhir',
    desc: 'Laporan ditutup setelah foto bukti pengerjaan (After) diunggah.',
    icon: CheckCircle2,
    isActive: false,
    color: 'text-emerald-500',
    bg: 'bg-emerald-500',
  }
])

const fillHeight = ref('0%')
let ticking = false

function handleScroll() {
  if (!sectionRef.value) return
  
  const rect = sectionRef.value.getBoundingClientRect()
  const windowHeight = window.innerHeight
  
  // Start filling when the top of the timeline is in the middle of the screen
  const startOffset = windowHeight / 2
  const scrolledDistance = startOffset - rect.top
  
  if (scrolledDistance < 0) {
    fillHeight.value = '0%'
    steps.value.forEach(s => s.isActive = false)
    return
  }

  const timelineHeight = rect.height
  // Add some padding so it reaches 100% before completely leaving
  let percentage = (scrolledDistance / (timelineHeight * 0.8)) * 100
  
  if (percentage > 100) percentage = 100
  if (percentage < 0) percentage = 0
  
  fillHeight.value = `${percentage}%`

  // Activate steps based on percentage
  steps.value.forEach((step, index) => {
    const threshold = (index / (steps.value.length - 1)) * 100
    // Give a 10% tolerance for activation
    step.isActive = percentage >= (threshold - 10)
  })
}

function onScroll() {
  if (!ticking) {
    window.requestAnimationFrame(() => {
      handleScroll()
      ticking = false
    })
    ticking = true
  }
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  // Initial check
  setTimeout(handleScroll, 100)
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
})
</script>

<template>
  <section id="alur" class="bg-slate-50 py-32 text-slate-900 relative overflow-hidden">
    <!-- Background glows -->
    <div class="absolute top-0 right-0 w-[600px] h-[600px] bg-primary-100 rounded-full blur-[120px] pointer-events-none opacity-50"></div>
    <div class="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-100 rounded-full blur-[120px] pointer-events-none opacity-50"></div>
    
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      <div class="text-center mb-24">
        <h2 class="text-xs font-bold text-primary-600 uppercase tracking-[0.2em] mb-3">SOP Terintegrasi</h2>
        <h3 class="text-4xl md:text-5xl font-extrabold mb-6 tracking-tight text-slate-900">Mekanisme Penanganan</h3>
        <p class="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Sistem menjamin setiap aduan diproses melalui alur kerja yang terstandarisasi untuk akuntabilitas tinggi.
        </p>
      </div>
      
      <!-- Interactive Vertical Stepper -->
      <div ref="sectionRef" class="relative py-10">
        <!-- Background Track -->
        <div class="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-1 bg-slate-200 rounded-full"></div>
        
        <!-- Animated Fill Line -->
        <div 
          class="absolute left-1/2 -translate-x-1/2 top-0 w-1 bg-gradient-to-b from-blue-500 via-primary-500 to-emerald-500 rounded-full transition-all duration-300 ease-out shadow-[0_0_15px_rgba(20,184,166,0.3)]"
          :style="{ height: fillHeight }"
        ></div>
        
        <div class="space-y-24 relative z-10">
          <div 
            v-for="(step, index) in steps" 
            :key="step.id"
            class="flex items-center justify-between w-full"
            :class="index % 2 === 0 ? 'flex-row-reverse' : 'flex-row'"
          >
            <!-- Empty space for layout balance -->
            <div class="w-5/12"></div>
            
            <!-- Node -->
            <div class="w-2/12 flex justify-center">
              <div class="relative group">
                <!-- Pulse ring when active -->
                <div 
                  v-if="step.isActive" 
                  class="absolute inset-0 rounded-full animate-ping opacity-20"
                  :class="step.bg"
                ></div>
                
                <div 
                  class="w-16 h-16 rounded-2xl flex items-center justify-center border-4 relative z-10 transition-all duration-500 shadow-xl bg-white"
                  :class="[
                    step.isActive 
                      ? `border-white ${step.color} scale-110 shadow-${step.bg.replace('bg-', '')}/20` 
                      : 'border-slate-100 text-slate-300 scale-100 shadow-sm'
                  ]"
                >
                  <component :is="step.icon" :size="28" :class="step.isActive ? 'animate-pulse' : ''" />
                </div>
              </div>
            </div>
            
            <!-- Content -->
            <div 
              class="w-5/12 transition-all duration-700"
              :class="[
                index % 2 === 0 ? 'text-right pr-8' : 'text-left pl-8',
                step.isActive ? 'opacity-100 translate-y-0' : 'opacity-40 translate-y-8'
              ]"
            >
              <span class="text-[10px] font-bold tracking-[0.2em] uppercase mb-2 block" :class="step.isActive ? step.color : 'text-slate-400'">
                Fase 0{{ step.id }}
              </span>
              <h4 class="text-2xl font-bold mb-3" :class="step.isActive ? 'text-slate-900' : 'text-slate-400'">{{ step.title }}</h4>
              <p class="leading-relaxed" :class="step.isActive ? 'text-slate-600' : 'text-slate-400'">{{ step.desc }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
