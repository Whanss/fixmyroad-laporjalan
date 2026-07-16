<script setup lang="ts">
withDefaults(defineProps<{ compact?: boolean; inverse?: boolean }>(), {
  compact: false,
  inverse: false,
})
</script>

<template>
  <div class="flex items-center gap-4 select-none min-w-0">
    <!-- Lambang Lombok Tengah -->
    <img 
      src="/logo-loteng.png" 
      alt="Logo Lombok Tengah"
      :class="[compact ? 'w-10' : 'w-14', 'object-contain shrink-0']"
    />
    
    <!-- Teks Resmi Aplikasi -->
    <div v-if="!compact" class="flex flex-col justify-center min-w-0 pt-0.5 overflow-hidden flex-1">
      <strong :class="['font-black uppercase tracking-tight leading-none truncate', compact ? 'text-lg' : 'text-2xl', inverse ? 'text-white' : 'text-blue-900']">
        Lapor<span :class="inverse ? 'text-blue-200' : 'text-blue-600'">Dishub</span>
      </strong>
      <small :class="['font-bold uppercase tracking-wider mt-1 leading-tight block line-clamp-2 break-words', compact ? 'text-[0.55rem]' : 'text-[10px]', inverse ? 'text-blue-100' : 'text-slate-500']">
        Dinas Perhubungan Kab. Lombok Tengah
      </small>
    </div>
  </div>
</template>
