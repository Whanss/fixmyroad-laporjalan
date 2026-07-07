<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { api, errorMessage } from '../services/api'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import { KeyRound, ArrowRight, ShieldCheck, CheckCircle2, ShieldAlert } from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()

const token = ref('')
const password = ref('')
const passwordConfirm = ref('')
const loading = ref(false)
const error = ref('')
const success = ref(false)

onMounted(() => {
  const queryToken = route.query.token as string
  if (queryToken) {
    token.value = queryToken
  } else {
    error.value = 'Token reset password tidak valid atau tidak ditemukan.'
  }
})

async function submit() {
  if (password.value !== passwordConfirm.value) {
    error.value = 'Kata sandi tidak cocok.'
    return
  }
  if (!token.value) {
    error.value = 'Token reset tidak valid.'
    return
  }

  loading.value = true
  error.value = ''
  try {
    await api.post('/auth/reset-password', { token: token.value, password: password.value })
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
      <div class="absolute -top-32 -right-32 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl"></div>
      
      <div class="text-center mt-4 mb-8 relative z-10">
        <div class="w-16 h-16 bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-primary-100 shadow-sm">
          <KeyRound :size="32" />
        </div>
        <h1 class="text-2xl font-extrabold text-slate-900 mb-2">Buat Sandi Baru</h1>
        <p class="text-slate-500 text-sm font-medium">Silakan masukkan kata sandi baru Anda yang kuat dan mudah diingat.</p>
      </div>

      <div v-if="success" class="text-center bg-emerald-50 p-6 rounded-2xl border border-emerald-100 relative z-10 animate-fade-in">
        <CheckCircle2 :size="48" class="text-emerald-500 mx-auto mb-3" />
        <h3 class="font-bold text-emerald-900 mb-1">Berhasil Diperbarui!</h3>
        <p class="text-sm text-emerald-700 font-medium">Kata sandi Anda telah berhasil direset. Silakan login kembali dengan kata sandi baru.</p>
        <Button @click="router.push('/login')" label="Lanjut ke Login" class="mt-6 w-full bg-emerald-600 hover:bg-emerald-700 border-none rounded-xl">
          <template #icon><ArrowRight :size="18" class="ml-2" /></template>
        </Button>
      </div>

      <form v-else @submit.prevent="submit" class="space-y-6 relative z-10">
        <div v-if="error" class="bg-red-50 text-red-700 p-4 rounded-xl border border-red-100 text-sm font-medium flex items-center gap-2">
          <ShieldAlert :size="16" class="shrink-0" /> {{ error }}
        </div>

        <div class="space-y-4">
          <div class="space-y-2 group">
            <label class="block text-sm font-bold text-slate-700 group-focus-within:text-primary-600 transition-colors">Kata Sandi Baru</label>
            <div class="relative">
              <ShieldCheck class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" :size="18" />
              <InputText v-model="password" type="password" required minlength="6" class="w-full h-12 !pl-12 pr-4 bg-slate-50 border-slate-200 rounded-xl focus:ring-primary-500 font-medium" />
            </div>
          </div>
          
          <div class="space-y-2 group">
            <label class="block text-sm font-bold text-slate-700 group-focus-within:text-primary-600 transition-colors">Konfirmasi Sandi Baru</label>
            <div class="relative">
              <ShieldCheck class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" :size="18" />
              <InputText v-model="passwordConfirm" type="password" required minlength="6" class="w-full h-12 !pl-12 pr-4 bg-slate-50 border-slate-200 rounded-xl focus:ring-primary-500 font-medium" />
            </div>
          </div>
        </div>

        <Button type="submit" :loading="loading" :disabled="!token" label="Simpan Kata Sandi" class="w-full bg-primary-600 hover:bg-primary-700 border-none font-bold py-3.5 rounded-xl shadow-lg shadow-primary-500/20 hover:-translate-y-0.5 transition-transform whitespace-nowrap">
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
