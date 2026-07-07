<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    type: 'card' | 'table-row' | 'stat' | 'text'
    count?: number
  }>(),
  { count: 1 }
)
</script>

<template>
  <template v-for="i in props.count" :key="i">
    <!-- Card Skeleton: mirrors ReportCard layout (image + 3 text lines) -->
    <div
      v-if="props.type === 'card'"
      class="animate-pulse bg-white rounded-2xl border border-slate-200 overflow-hidden"
    >
      <!-- Image placeholder -->
      <div class="h-48 w-full bg-slate-200" />
      <!-- Body -->
      <div class="p-5 space-y-3">
        <div class="flex items-center justify-between">
          <div class="h-3 w-24 bg-slate-200 rounded" />
          <div class="h-5 w-16 bg-slate-200 rounded-full" />
        </div>
        <div class="h-5 w-3/4 bg-slate-200 rounded" />
        <div class="h-4 w-full bg-slate-200 rounded" />
        <div class="h-4 w-2/3 bg-slate-200 rounded" />
        <div class="pt-4 border-t border-slate-100 flex items-center justify-between">
          <div class="flex items-center gap-4">
            <div class="h-3 w-16 bg-slate-200 rounded" />
            <div class="h-3 w-10 bg-slate-200 rounded" />
          </div>
          <div class="w-8 h-8 bg-slate-200 rounded-full" />
        </div>
      </div>
    </div>

    <!-- Table Row Skeleton: 5 columns of varying widths -->
    <tr
      v-else-if="props.type === 'table-row'"
      class="animate-pulse"
    >
      <td class="px-4 py-4">
        <div class="h-4 w-8 bg-slate-200 rounded" />
      </td>
      <td class="px-4 py-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-slate-200 rounded-lg shrink-0" />
          <div class="space-y-1.5 flex-1">
            <div class="h-4 w-3/4 bg-slate-200 rounded" />
            <div class="h-3 w-1/2 bg-slate-200 rounded" />
          </div>
        </div>
      </td>
      <td class="px-4 py-4">
        <div class="h-5 w-20 bg-slate-200 rounded-full" />
      </td>
      <td class="px-4 py-4">
        <div class="h-5 w-16 bg-slate-200 rounded-full" />
      </td>
      <td class="px-4 py-4">
        <div class="h-4 w-24 bg-slate-200 rounded" />
      </td>
    </tr>

    <!-- Stat Skeleton: mirrors StatCard layout -->
    <div
      v-else-if="props.type === 'stat'"
      class="animate-pulse rounded-2xl p-6 border border-slate-200 bg-white"
    >
      <div class="flex items-start justify-between">
        <div class="space-y-3 flex-1">
          <div class="h-3 w-24 bg-slate-200 rounded" />
          <div class="h-9 w-20 bg-slate-200 rounded" />
          <div class="h-3 w-32 bg-slate-200 rounded" />
        </div>
        <div class="w-12 h-12 bg-slate-200 rounded-xl shrink-0" />
      </div>
    </div>

    <!-- Text Skeleton: 3 lines of varying widths -->
    <div
      v-else-if="props.type === 'text'"
      class="animate-pulse space-y-2.5"
    >
      <div class="h-4 w-full bg-slate-200 rounded" />
      <div class="h-4 w-5/6 bg-slate-200 rounded" />
      <div class="h-4 w-2/3 bg-slate-200 rounded" />
    </div>
  </template>
</template>
