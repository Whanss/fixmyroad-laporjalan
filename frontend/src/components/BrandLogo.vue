<script setup lang="ts">
import { MapPin } from 'lucide-vue-next'

withDefaults(defineProps<{ compact?: boolean; inverse?: boolean }>(), {
  compact: false,
  inverse: false,
})
</script>

<template>
  <div class="flex items-center gap-3 select-none min-w-0">
    <div :class="[
      'shrink-0 flex items-center justify-center rounded-2xl shadow-sm overflow-hidden relative group transition-all duration-300',
      compact ? 'w-9 h-9' : 'w-10 h-10',
      inverse ? 'bg-white/10 backdrop-blur-md ring-1 ring-white/20' : 'bg-gradient-to-br from-primary-500 to-primary-700 ring-4 ring-primary-50'
    ]">
      <div class="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 mix-blend-overlay"></div>
      <MapPin :class="['relative z-10 transition-transform group-hover:scale-110 text-white']" :size="compact ? 18 : 22" stroke-width="2.5" />
    </div>
    
    <div v-if="!compact" class="flex flex-col justify-center min-w-0">
      <strong :class="['font-black tracking-tight leading-none truncate', compact ? 'text-lg' : 'text-xl', inverse ? 'text-white' : 'text-slate-900']">
        Lapor<span :class="inverse ? 'text-primary-300' : 'text-primary-600'">Jalan</span>
      </strong>
      <small :class="['font-extrabold uppercase tracking-widest mt-1 truncate block', compact ? 'text-[0.55rem]' : 'text-[0.6rem]', inverse ? 'text-primary-200/80' : 'text-slate-500']">
        Layanan Masyarakat
      </small>
    </div>
  </div>
</template>
