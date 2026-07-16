<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  eyebrow?: string
  title: string
  description?: string
  showTimeGreeting?: boolean
  userName?: string
}>()

const timeGreeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 11) return 'Selamat Pagi'
  if (hour < 15) return 'Selamat Siang'
  if (hour < 19) return 'Selamat Sore'
  return 'Selamat Malam'
})
</script>

<template>
  <header class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pt-2">
    <div>
      <div class="flex items-center gap-2 mb-1.5" v-if="eyebrow || showTimeGreeting">
        <span v-if="showTimeGreeting" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-100/80 text-blue-700 border border-blue-200/60 shadow-2xs">
          ✨ {{ timeGreeting }}{{ userName ? `, ${userName}` : '' }}
        </span>
        <span v-if="eyebrow && !showTimeGreeting" class="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200/60 tracking-normal inline-block">
          {{ eyebrow }}
        </span>
        <span v-else-if="eyebrow && showTimeGreeting" class="text-xs font-medium text-slate-500">
          &bull; {{ eyebrow }}
        </span>
      </div>
      <h1 class="text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight">{{ title }}</h1>
      <p v-if="description" class="mt-1.5 text-sm font-normal text-slate-500 max-w-2xl leading-relaxed">{{ description }}</p>
    </div>
    <div v-if="$slots.actions" class="flex items-center gap-3 shrink-0 self-start md:self-center mt-2 md:mt-0">
      <slot name="actions" />
    </div>
  </header>
</template>
