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
    case 'navy': return 'stat-glow-navy border-l-4 border-l-blue-400'
    case 'yellow': return 'stat-glow-yellow border-l-4 border-l-amber-500'
    case 'green': return 'stat-glow-green border-l-4 border-l-emerald-500'
    case 'primary': return 'stat-glow-primary border-l-4 border-l-blue-500'
    default: return 'stat-glow-plain border-l-4 border-l-slate-300'
  }
}

const getIconClasses = () => {
  switch (props.tone) {
    case 'navy': return 'bg-blue-800/80 text-blue-200 border border-blue-600/60'
    case 'yellow': return 'bg-amber-100 text-amber-600 border border-amber-200/80'
    case 'green': return 'bg-emerald-100 text-emerald-600 border border-emerald-200/80'
    case 'primary': return 'bg-blue-100 text-blue-600 border border-blue-200/80'
    default: return 'bg-slate-100 text-slate-600 border border-slate-200'
  }
}

const getNoteClasses = () => {
  switch (props.tone) {
    case 'navy': return 'text-blue-200 font-normal'
    default: return 'text-slate-500 font-normal'
  }
}

const parsedValueInfo = computed(() => {
  const val = props.value
  if (typeof val === 'number') {
    return { isNumeric: true, num: val, suffix: '' }
  }
  
  if (typeof val === 'string') {
    const numMatch = val.match(/^([0-9.]+)(.*)$/)
    if (numMatch) {
      return { 
        isNumeric: true, 
        num: parseFloat(numMatch[1]), 
        suffix: numMatch[2]
      }
    }
  }
  
  return { isNumeric: false, num: 0, suffix: '' }
})
</script>

<template>
  <article :class="[getToneClasses()]">
    <div class="flex items-start justify-between gap-4">
      <div class="flex-1 min-w-0">
        <span class="text-xs font-semibold text-slate-500 capitalize tracking-normal mb-1.5 block truncate" :class="{ 'text-blue-200': tone === 'navy' }">{{ label }}</span>
        <strong class="text-3xl font-extrabold block tracking-tight">
          <AnimatedCounter 
            v-if="parsedValueInfo.isNumeric" 
            :value="parsedValueInfo.num" 
            :suffix="parsedValueInfo.suffix" 
          />
          <template v-else>{{ value }}</template>
        </strong>
        <small v-if="note" :class="['block mt-2 text-xs truncate', getNoteClasses()]">{{ note }}</small>
      </div>
      <span v-if="icon" :class="['w-12 h-12 flex items-center justify-center shrink-0 rounded-2xl shadow-2xs', getIconClasses()]">
        <component :is="icon" :size="22" />
      </span>
    </div>
  </article>
</template>
