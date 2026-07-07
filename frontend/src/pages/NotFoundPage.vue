<script setup lang="ts">
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import { Home, AlertTriangle } from 'lucide-vue-next'

const router = useRouter()
</script>

<template>
  <div class="min-h-screen bg-slate-50 flex items-center justify-center p-4">
    <div class="max-w-md w-full bg-white rounded-3xl p-8 md:p-12 shadow-xl shadow-slate-200/40 border border-slate-100 text-center relative overflow-hidden">
      <!-- Decor -->
      <div class="absolute -top-32 -left-32 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl"></div>
      <div class="absolute -bottom-32 -right-32 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl"></div>
      
      <div class="w-24 h-24 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-8 relative z-10">
        <AlertTriangle :size="48" />
      </div>
      
      <h1 class="text-4xl font-extrabold text-slate-900 mb-2 relative z-10 tracking-tight">404</h1>
      <h2 class="text-xl font-bold text-slate-700 mb-4 relative z-10">Halaman Tidak Ditemukan</h2>
      <p class="text-slate-500 mb-8 relative z-10">
        Maaf, halaman yang Anda cari mungkin telah dipindahkan, dihapus, atau Anda salah mengetik URL.
      </p>
      
      <Button @click="router.push('/')" label="Kembali ke Beranda" class="w-full bg-primary-600 hover:bg-primary-700 border-none font-bold rounded-xl py-3.5 shadow-lg shadow-primary-500/20 hover:-translate-y-1 transition-all relative z-10 flex justify-center">
        <template #icon><Home :size="18" class="mr-2" /></template>
      </Button>
    </div>
  </div>
</template>
