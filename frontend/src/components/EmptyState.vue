<script setup lang="ts">
import type { Component } from 'vue'

defineProps<{
  icon: Component
  title: string
  description: string
  actionLabel?: string
  actionTo?: string
}>()

const emit = defineEmits<{
  action: []
}>()
</script>

<template>
  <div class="bg-slate-50 rounded-2xl border border-dashed border-slate-200 py-16 px-6 flex flex-col items-center justify-center text-center">
    <!-- Icon -->
    <span class="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-5">
      <component :is="icon" :size="32" />
    </span>

    <!-- Title -->
    <h3 class="text-lg font-bold text-slate-900 mb-1.5">{{ title }}</h3>

    <!-- Description -->
    <p class="text-sm text-slate-500 max-w-sm leading-relaxed">{{ description }}</p>

    <!-- Optional Action -->
    <div v-if="actionLabel" class="mt-6">
      <RouterLink
        v-if="actionTo"
        :to="actionTo"
        class="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white text-sm font-semibold rounded-xl hover:bg-primary-700 transition-colors shadow-sm shadow-primary-600/20"
      >
        {{ actionLabel }}
      </RouterLink>
      <button
        v-else
        type="button"
        class="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white text-sm font-semibold rounded-xl hover:bg-primary-700 transition-colors shadow-sm shadow-primary-600/20"
        @click="emit('action')"
      >
        {{ actionLabel }}
      </button>
    </div>
  </div>
</template>
