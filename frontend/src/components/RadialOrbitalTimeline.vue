<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { ArrowRight, Link as LinkIcon, Zap } from 'lucide-vue-next'
import type { Report } from '../types'

const props = defineProps<{
  reports: Report[]
}>()

// Data preparation: Mapping the real Report objects into TimelineItem format
const timelineData = computed(() => {
  return props.reports.map((report, index) => {
    // Generate a pseudo-random relatedIds just for visual effect based on the report category or status
    const relatedIds = props.reports
      .filter(r => r.id !== report.id && r.category === report.category)
      .map(r => r.id)
      .slice(0, 2)

    return {
      id: report.id,
      title: report.title,
      date: new Date(report.createdAt).toLocaleDateString('id-ID', { month: 'short', year: 'numeric', day: 'numeric' }),
      content: report.description,
      category: report.category,
      relatedIds,
      status: report.status, // "menunggu" | "diverifikasi" | "diproses" | "selesai" | "ditolak"
      energy: Math.max(10, 100 - (index * 15)), // Just a visual metric
      coverUrl: report.coverUrl
    }
  })
})

const expandedItems = ref<Record<string, boolean>>({})
const viewMode = ref<"orbital">("orbital")
const rotationAngle = ref<number>(0)
const autoRotate = ref<boolean>(true)
const pulseEffect = ref<Record<string, boolean>>({})
const centerOffset = ref<{ x: number; y: number }>({ x: 0, y: 0 })
const activeNodeId = ref<string | null>(null)

const containerRef = ref<HTMLDivElement | null>(null)
const orbitRef = ref<HTMLDivElement | null>(null)

const handleContainerClick = (e: MouseEvent) => {
  if (e.target === containerRef.value || e.target === orbitRef.value) {
    expandedItems.value = {}
    activeNodeId.value = null
    pulseEffect.value = {}
    autoRotate.value = true
  }
}

const toggleItem = (id: string) => {
  const newExpanded = { ...expandedItems.value }
  
  // Close others
  Object.keys(newExpanded).forEach((key) => {
    if (key !== id) newExpanded[key] = false
  })

  newExpanded[id] = !expandedItems.value[id]
  expandedItems.value = newExpanded

  if (newExpanded[id]) {
    activeNodeId.value = id
    autoRotate.value = false

    const relatedItems = getRelatedItems(id)
    const newPulseEffect: Record<string, boolean> = {}
    relatedItems.forEach((relId) => {
      newPulseEffect[relId] = true
    })
    pulseEffect.value = newPulseEffect

    centerViewOnNode(id)
  } else {
    activeNodeId.value = null
    autoRotate.value = true
    pulseEffect.value = {}
  }
}

let rotationTimer: number | null = null

onMounted(() => {
  rotationTimer = window.setInterval(() => {
    if (autoRotate.value && viewMode.value === "orbital") {
      rotationAngle.value = Number(((rotationAngle.value + 0.3) % 360).toFixed(3))
    }
  }, 50)
})

onUnmounted(() => {
  if (rotationTimer) clearInterval(rotationTimer)
})

const centerViewOnNode = (nodeId: string) => {
  if (viewMode.value !== "orbital") return

  const nodeIndex = timelineData.value.findIndex((item) => item.id === nodeId)
  const totalNodes = timelineData.value.length
  const targetAngle = (nodeIndex / totalNodes) * 360

  rotationAngle.value = 270 - targetAngle
}

const calculateNodePosition = (index: number, total: number) => {
  const angle = ((index / total) * 360 + rotationAngle.value) % 360
  const radius = window.innerWidth < 768 ? 180 : 300 // Responsive radius, increased to prevent overlap
  const radian = (angle * Math.PI) / 180

  const x = radius * Math.cos(radian) + centerOffset.value.x
  const y = radius * Math.sin(radian) + centerOffset.value.y

  const zIndex = Math.round(100 + 50 * Math.cos(radian))
  const opacity = Math.max(0.4, Math.min(1, 0.4 + 0.6 * ((1 + Math.sin(radian)) / 2)))

  return { x, y, angle, zIndex, opacity }
}

const getRelatedItems = (itemId: string): string[] => {
  const currentItem = timelineData.value.find((item) => item.id === itemId)
  return currentItem ? currentItem.relatedIds : []
}

const isRelatedToActive = (itemId: string): boolean => {
  if (!activeNodeId.value) return false
  const relatedItems = getRelatedItems(activeNodeId.value)
  return relatedItems.includes(itemId)
}

const getStatusStyles = (status: string): string => {
  switch (status) {
    case "selesai":
      return "text-emerald-50 bg-emerald-950/80 border-emerald-500/50"
    case "diproses":
      return "text-blue-50 bg-blue-950/80 border-blue-500/50"
    case "menunggu":
      return "text-amber-50 bg-amber-950/80 border-amber-500/50"
    default:
      return "text-slate-50 bg-slate-900/80 border-slate-500/50"
  }
}
</script>

<template>
  <div
    class="w-full h-[700px] flex flex-col items-center justify-center overflow-hidden rounded-3xl bg-slate-950"
    ref="containerRef"
    @click="handleContainerClick"
  >
    <div class="relative w-full min-h-[700px] lg:min-h-[800px] flex items-center justify-center overflow-hidden">
      <div
        class="absolute w-full h-full flex items-center justify-center"
        ref="orbitRef"
        :style="{
          perspective: '1000px',
          transform: `translate(${centerOffset.x}px, ${centerOffset.y}px)`,
        }"
      >
        <!-- Center Core (Pulsing Heart) -->
        <div class="absolute w-16 h-16 rounded-full bg-gradient-to-br from-primary-600 via-blue-500 to-teal-500 animate-pulse-orbital flex items-center justify-center z-10">
          <div class="absolute w-20 h-20 rounded-full border border-white/20 animate-ping-orbital opacity-70"></div>
          <div
            class="absolute w-24 h-24 rounded-full border border-white/10 animate-ping-orbital opacity-50"
            style="animation-delay: 0.5s"
          ></div>
          <div class="w-8 h-8 rounded-full bg-white/80 backdrop-blur-md"></div>
        </div>

        <!-- Orbit Ring -->
        <div class="absolute w-[280px] h-[280px] md:w-[400px] md:h-[400px] rounded-full border border-white/10"></div>

        <!-- Nodes -->
        <div
          v-for="(item, index) in timelineData"
          :key="item.id"
          class="absolute transition-all duration-700 cursor-pointer"
          :style="{
            transform: `translate(${calculateNodePosition(index, timelineData.length).x}px, ${calculateNodePosition(index, timelineData.length).y}px)`,
            zIndex: expandedItems[item.id] ? 200 : calculateNodePosition(index, timelineData.length).zIndex,
            opacity: expandedItems[item.id] ? 1 : calculateNodePosition(index, timelineData.length).opacity,
          }"
          @click.stop="toggleItem(item.id)"
        >
          <!-- Node Energy Field -->
          <div
            class="absolute rounded-full -inset-1"
            :class="{ 'animate-pulse-orbital duration-1000': pulseEffect[item.id] }"
            :style="{
              background: `radial-gradient(circle, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 70%)`,
              width: `${item.energy * 0.5 + 40}px`,
              height: `${item.energy * 0.5 + 40}px`,
              left: `-${(item.energy * 0.5) / 2}px`,
              top: `-${(item.energy * 0.5) / 2}px`,
            }"
          ></div>

          <!-- Node Circle -->
          <div
            class="w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 transform bg-cover bg-center"
            :class="[
              expandedItems[item.id]
                ? 'border-white shadow-lg shadow-white/30 scale-150'
                : isRelatedToActive(item.id)
                ? 'border-white animate-pulse-orbital opacity-80'
                : 'border-white/40 bg-slate-900',
            ]"
            :style="item.coverUrl ? { backgroundImage: `url(${item.coverUrl})` } : {}"
          >
            <div v-if="!item.coverUrl" class="w-full h-full rounded-full bg-slate-800 flex items-center justify-center text-white/50 text-xs font-bold">
              {{ item.category.slice(0, 1).toUpperCase() }}
            </div>
            <!-- Overlay to make the text pop if there is an image -->
            <div v-if="item.coverUrl" class="absolute inset-0 rounded-full bg-black/30"></div>
          </div>

          <!-- Node Title Label (Visible when not expanded) -->
          <div
            class="absolute top-12 whitespace-nowrap text-xs font-semibold tracking-wider transition-all duration-300 left-1/2 -translate-x-1/2"
            :class="expandedItems[item.id] ? 'opacity-0 scale-125' : 'text-white/70'"
          >
            {{ item.title }}
          </div>

          <!-- Expanded Detail Card -->
          <div
            v-if="expandedItems[item.id]"
            class="absolute top-20 left-1/2 -translate-x-1/2 w-72 bg-slate-900/90 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl shadow-black overflow-hidden flex flex-col"
          >
            <div class="absolute -top-3 left-1/2 -translate-x-1/2 w-px h-3 bg-white/50"></div>
            
            <!-- Optional Thumbnail -->
            <div v-if="item.coverUrl" class="h-24 w-full bg-slate-800 relative">
              <img :src="item.coverUrl" alt="Bukti laporan" class="w-full h-full object-cover opacity-80 mix-blend-luminosity hover:mix-blend-normal transition-all" />
              <div class="absolute inset-0 bg-gradient-to-t from-slate-900/90 to-transparent"></div>
            </div>

            <div class="p-4 relative z-10">
              <div class="flex justify-between items-center mb-3">
                <span :class="['px-2.5 py-1 text-[10px] uppercase font-bold tracking-widest rounded-full border', getStatusStyles(item.status)]">
                  {{ item.status }}
                </span>
                <span class="text-[10px] font-mono text-white/50">{{ item.date }}</span>
              </div>
              <h3 class="text-sm font-bold text-white mb-2 leading-tight">{{ item.title }}</h3>
              <p class="text-xs text-white/70 leading-relaxed line-clamp-3">{{ item.content }}</p>

              <div class="mt-4 pt-3 border-t border-white/10">
                <div class="flex justify-between items-center text-xs mb-1.5">
                  <span class="flex items-center text-white/60">
                    <Zap :size="12" class="mr-1 text-primary-400" />
                    Prioritas (Energy)
                  </span>
                  <span class="font-mono text-white/80">{{ item.energy }}%</span>
                </div>
                <div class="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                  <div
                    class="h-full bg-gradient-to-r from-primary-500 to-blue-500"
                    :style="{ width: `${item.energy}%` }"
                  ></div>
                </div>
              </div>

              <!-- Related Nodes -->
              <div v-if="item.relatedIds.length > 0" class="mt-4 pt-3 border-t border-white/10">
                <div class="flex items-center mb-2">
                  <LinkIcon :size="10" class="text-white/50 mr-1.5" />
                  <h4 class="text-[10px] uppercase tracking-widest font-bold text-white/50">
                    Laporan Serupa
                  </h4>
                </div>
                <div class="flex flex-wrap gap-1.5">
                  <button
                    v-for="relatedId in item.relatedIds"
                    :key="relatedId"
                    class="flex items-center h-6 px-2 py-0 text-[10px] font-medium rounded-md border border-white/20 bg-white/5 hover:bg-white/10 text-white/80 hover:text-white transition-all"
                    @click.stop="toggleItem(relatedId)"
                  >
                    #{{ String(relatedId).substring(0, 4).toUpperCase() }}
                    <ArrowRight :size="10" class="ml-1 text-white/40" />
                  </button>
                </div>
              </div>
              
              <div class="mt-4 flex justify-end">
                 <RouterLink :to="`/reports/${item.id}`" class="text-xs text-primary-400 font-semibold flex items-center hover:text-primary-300">
                    Lihat detail penuh <ArrowRight :size="12" class="ml-1" />
                 </RouterLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Scoped animations if needed, though we already put pulse-orbital and ping-orbital in Tailwind theme */
</style>
