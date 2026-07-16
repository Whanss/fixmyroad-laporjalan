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
    <!-- Card Skeleton: mirrors ReportCard layout -->
    <div
      v-if="props.type === 'card'"
      class="animate-pulse bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden"
    >
      <!-- Image placeholder -->
      <div class="h-48 w-full bg-slate-200/70" />
      <!-- Body -->
      <div class="p-5 space-y-3">
        <div class="flex items-center justify-between">
          <div class="h-3.5 w-24 bg-slate-200/80 rounded-full" />
          <div class="h-5 w-20 bg-slate-200/80 rounded-full" />
        </div>
        <div class="h-5 w-3/4 bg-slate-200 rounded-md" />
        <div class="h-4 w-full bg-slate-200/80 rounded-md" />
        <div class="h-4 w-2/3 bg-slate-200/80 rounded-md" />
        <div class="pt-4 border-t border-slate-100 flex items-center justify-between">
          <div class="flex items-center gap-4">
            <div class="h-3 w-16 bg-slate-200/80 rounded-md" />
            <div class="h-3 w-10 bg-slate-200/80 rounded-md" />
          </div>
          <div class="w-8 h-8 bg-slate-200/80 rounded-full" />
        </div>
      </div>
    </div>

    <!-- Table Row Skeleton -->
    <tr
      v-else-if="props.type === 'table-row'"
      class="animate-pulse border-b border-slate-100/80 last:border-none"
    >
      <td class="py-4 px-5">
        <div class="h-5 w-16 bg-slate-200/80 rounded-full" />
      </td>
      <td class="py-4 px-5">
        <div class="space-y-2 max-w-[300px]">
          <div class="h-4 w-4/5 bg-slate-200 rounded-md" />
          <div class="h-3 w-1/3 bg-slate-200/80 rounded-full" />
        </div>
      </td>
      <td class="py-4 px-5">
        <div class="h-4 w-32 bg-slate-200/80 rounded-md" />
      </td>
      <td class="py-4 px-5">
        <div class="h-6 w-24 bg-slate-200/80 rounded-full" />
      </td>
      <td class="py-4 px-5">
        <div class="h-4 w-24 bg-slate-200/80 rounded-md" />
      </td>
      <td class="py-4 px-5 text-right">
        <div class="h-8 w-24 bg-slate-200/80 rounded-xl ml-auto" />
      </td>
    </tr>

    <!-- Stat Skeleton: mirrors StatCard layout -->
    <div
      v-else-if="props.type === 'stat'"
      class="animate-pulse rounded-2xl p-6 border border-slate-200/80 bg-white shadow-2xs border-l-4 border-l-slate-300"
    >
      <div class="flex items-start justify-between gap-4">
        <div class="space-y-3 flex-1">
          <div class="h-3.5 w-24 bg-slate-200/80 rounded-full" />
          <div class="h-8 w-20 bg-slate-200 rounded-lg" />
          <div class="h-3 w-32 bg-slate-200/70 rounded-full" />
        </div>
        <div class="w-12 h-12 bg-slate-200/80 rounded-2xl shrink-0" />
      </div>
    </div>

    <!-- Text Skeleton -->
    <div
      v-else-if="props.type === 'text'"
      class="animate-pulse space-y-2.5"
    >
      <div class="h-4 w-full bg-slate-200/80 rounded-md" />
      <div class="h-4 w-5/6 bg-slate-200/80 rounded-md" />
      <div class="h-4 w-2/3 bg-slate-200/80 rounded-md" />
    </div>
  </template>
</template>
