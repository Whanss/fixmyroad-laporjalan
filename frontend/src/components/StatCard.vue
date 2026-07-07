<script setup lang="ts">
import { computed } from 'vue'
import type { Component } from 'vue'
import AnimatedCounter from './AnimatedCounter.vue'

const props = defineProps<{
  label: string
  value: string | number
  note?: string
  icon?: Component
  tone?: 'navy' | 'yellow' | 'green' | 'plain' | 'primary'
}>()

const getToneClasses = () => {
  switch (props.tone) {
    case 'navy': return 'bg-slate-900 text-white border-slate-800 shadow-slate-900/20 hover:shadow-slate-900/40 hover:border-slate-700 hover:shadow-[0_0_20px_rgba(15,23,42,0.3)]'
    case 'yellow': return 'bg-amber-50 border-amber-100 text-amber-900 shadow-amber-900/5 hover:shadow-amber-900/10 hover:border-amber-300 hover:shadow-[0_0_20px_rgba(245,158,11,0.2)]'
    case 'green': return 'bg-emerald-50 border-emerald-100 text-emerald-900 shadow-emerald-900/5 hover:shadow-emerald-900/10 hover:border-emerald-300 hover:shadow-[0_0_20px_rgba(16,185,129,0.2)]'
    case 'primary': return 'bg-primary-50 border-primary-100 text-primary-900 shadow-primary-900/5 hover:shadow-primary-900/10 hover:border-primary-300 hover:shadow-[0_0_20px_rgba(20,184,166,0.2)]'
    default: return 'bg-white border-slate-200 text-slate-900 shadow-slate-900/5 hover:shadow-slate-900/10 hover:border-slate-300'
  }
}

const getIconClasses = () => {
  switch (props.tone) {
    case 'navy': return 'bg-slate-800 text-slate-300'
    case 'yellow': return 'bg-amber-100 text-amber-600'
    case 'green': return 'bg-emerald-100 text-emerald-600'
    case 'primary': return 'bg-primary-100 text-primary-600'
    default: return 'bg-slate-100 text-slate-500'
  }
}

const getNoteClasses = () => {
  switch (props.tone) {
    case 'navy': return 'text-slate-400'
    case 'yellow': return 'text-amber-700/70'
    case 'green': return 'text-emerald-700/70'
    case 'primary': return 'text-primary-700/70'
    default: return 'text-slate-500'
  }
}

const parsedValueInfo = computed(() => {
  const val = props.value
  if (typeof val === 'number') {
    return { isNumeric: true, num: val, suffix: '' }
  }
  
  if (typeof val === 'string') {
    // e.g., "75%" or "1.5 Jam" or "100"
    const numMatch = val.match(/^([0-9.]+)(.*)$/)
    if (numMatch) {
      return { 
        isNumeric: true, 
        num: parseFloat(numMatch[1]), 
        suffix: numMatch[2] // keep space and unit if exists
      }
    }
  }
  
  return { isNumeric: false, num: 0, suffix: '' }
})
</script>

<template>
  <article :class="['rounded-2xl p-6 border shadow-sm transition-all duration-300 hover:-translate-y-1.5', getToneClasses()]">
    <div class="flex items-start justify-between">
      <div>
        <span class="text-sm font-semibold opacity-80 uppercase tracking-wider mb-1 block">{{ label }}</span>
        <strong class="text-4xl font-black block mt-2">
          <AnimatedCounter 
            v-if="parsedValueInfo.isNumeric" 
            :value="parsedValueInfo.num" 
            :suffix="parsedValueInfo.suffix" 
          />
          <template v-else>{{ value }}</template>
        </strong>
        <small v-if="note" :class="['block mt-3 text-xs font-medium', getNoteClasses()]">{{ note }}</small>
      </div>
      <span v-if="icon" :class="['w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110', getIconClasses()]">
        <component :is="icon" :size="24" />
      </span>
    </div>
  </article>
</template>
