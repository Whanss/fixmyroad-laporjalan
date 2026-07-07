<script setup lang="ts">
defineProps<{
  eyebrow?: string
  title: string
  description?: string
}>()
</script>

<template>
  <header class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
    <div>
      <span v-if="eyebrow" class="text-xs font-bold text-primary-600 uppercase tracking-widest mb-1 block">{{ eyebrow }}</span>
      <h1 class="text-3xl font-extrabold text-slate-900">{{ title }}</h1>
      <p v-if="description" class="mt-2 text-slate-600 max-w-2xl">{{ description }}</p>
    </div>
    <div v-if="$slots.actions" class="flex items-center gap-3 shrink-0">
      <slot name="actions" />
    </div>
  </header>
</template>
