<script setup lang="ts">
import { useRoute } from 'vue-router'
import Toast from 'primevue/toast'
import ConfirmDialog from 'primevue/confirmdialog'
import Button from 'primevue/button'
import { LogOut } from 'lucide-vue-next'
</script>

<template>
  <Toast />
  <ConfirmDialog group="logout" :pt="{ root: { style: 'background: transparent; border: none; box-shadow: none;' } }">
    <template #container="{ message, acceptCallback, rejectCallback }">
      <div class="flex flex-col items-center p-8 bg-white rounded-[2rem] shadow-2xl relative overflow-hidden max-w-sm w-full mx-4 border border-slate-100">
        <!-- Background decorator -->
        <div class="absolute -top-20 -right-20 w-40 h-40 bg-red-500/10 rounded-full blur-2xl"></div>
        <div class="absolute -bottom-20 -left-20 w-40 h-40 bg-red-500/10 rounded-full blur-2xl"></div>
        
        <div class="w-20 h-20 rounded-full bg-red-50 text-red-500 flex items-center justify-center mb-6 relative z-10 shadow-inner">
          <LogOut :size="32" class="ml-1" />
        </div>
        
        <h2 class="text-2xl font-black text-slate-800 mb-3 relative z-10 text-center">{{ message.header || 'Konfirmasi' }}</h2>
        <p class="text-slate-500 text-center mb-8 relative z-10 font-medium leading-relaxed">
          {{ message.message }}
        </p>
        
        <div class="flex w-full gap-3 relative z-10">
          <button 
            @click="rejectCallback" 
            class="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold border-none rounded-xl py-3.5 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button 
            @click="acceptCallback" 
            class="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold border-none rounded-xl py-3.5 shadow-lg shadow-red-500/30 transition-all hover:-translate-y-0.5 cursor-pointer"
          >
            Ya, Keluar
          </button>
        </div>
      </div>
    </template>
  </ConfirmDialog>
  <RouterView v-slot="{ Component, route }">
    <Transition name="page" mode="out-in">
      <component :is="Component" :key="route.path" />
    </Transition>
  </RouterView>
</template>

<style>
/* Global Page Transitions */
.page-enter-active,
.page-leave-active {
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.page-enter-from {
  opacity: 0;
  transform: translateY(15px);
}

.page-leave-to {
  opacity: 0;
  transform: translateY(-15px);
}
</style>
