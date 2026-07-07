<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { api, errorMessage } from '../services/api'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import { Mail, ArrowLeft, Send, CheckCircle2, ShieldAlert } from 'lucide-vue-next'

const router = useRouter()
const email = ref('')
const loading = ref(false)
const error = ref('')
const success = ref(false)

async function submit() {
  if (!email.value) return
  loading.value = true
  error.value = ''
  try {
    await api.post('/auth/forgot-password', { email: email.value })
    success.value = true
  } catch (err) {
    error.value = errorMessage(err)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-slate-50 flex items-center justify-center p-4">
    <div class="w-full max-w-md bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/40 border border-slate-100 relative overflow-hidden animate-fade-in">
      <div class="absolute -top-32 -left-32 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl"></div>
      
      <button @click="router.back()" class="absolute top-8 left-8 text-slate-400 hover:text-slate-700 transition-colors z-10">
        <ArrowLeft :size="24" />
      </button>

      <div class="text-center mt-12 mb-8 relative z-10">
        <div class="w-16 h-16 bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-primary-100 shadow-sm">
          <Mail :size="32" />
        </div>
        <h1 class="text-2xl font-extrabold text-slate-900 mb-2">Lupa Kata Sandi?</h1>
        <p class="text-slate-500 text-sm font-medium">Masukkan email yang terdaftar, kami akan mengirimkan tautan untuk mereset kata sandi Anda.</p>
      </div>

      <div v-if="success" class="text-center bg-emerald-50 p-6 rounded-2xl border border-emerald-100 relative z-10 animate-fade-in">
        <CheckCircle2 :size="48" class="text-emerald-500 mx-auto mb-3" />
        <h3 class="font-bold text-emerald-900 mb-1">Tautan Terkirim!</h3>
        <p class="text-sm text-emerald-700 font-medium">Silakan periksa kotak masuk atau folder spam email Anda.</p>
        <Button @click="router.push('/login')" label="Kembali ke Login" class="mt-6 w-full bg-emerald-600 hover:bg-emerald-700 border-none rounded-xl" />
      </div>

      <form v-else @submit.prevent="submit" class="space-y-6 relative z-10">
        <div v-if="error" class="bg-red-50 text-red-700 p-4 rounded-xl border border-red-100 text-sm font-medium flex items-center gap-2">
          <ShieldAlert :size="16" class="shrink-0" /> {{ error }}
        </div>

        <div class="space-y-2 group">
          <label class="block text-sm font-bold text-slate-700 group-focus-within:text-primary-600 transition-colors">Alamat Email</label>
          <div class="relative">
            <Mail class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" :size="18" />
            <InputText v-model="email" type="email" required placeholder="nama@email.com" class="w-full h-12 !pl-12 pr-4 bg-slate-50 border-slate-200 rounded-xl focus:ring-primary-500 font-medium" />
          </div>
        </div>

        <Button type="submit" :loading="loading" label="Kirim Tautan Reset" class="w-full bg-primary-600 hover:bg-primary-700 border-none font-bold py-3.5 rounded-xl shadow-lg shadow-primary-500/20 hover:-translate-y-0.5 transition-transform whitespace-nowrap">
          <template #icon><Send :size="18" class="mr-2" /></template>
        </Button>
      </form>
    </div>
  </div>
</template>

<style scoped>
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-in {
  animation: fadeIn 0.4s ease-out forwards;
}
</style>
