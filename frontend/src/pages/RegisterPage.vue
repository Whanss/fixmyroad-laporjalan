<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { ArrowLeft, ShieldAlert } from 'lucide-vue-next'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import { errorMessage } from '../services/api'
import { useAuthStore } from '../stores/auth'
import BrandLogo from '../components/BrandLogo.vue'

const fullName = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const loading = ref(false)
const error = ref('')
const auth = useAuthStore()
const router = useRouter()

async function submit() {
  if (password.value !== confirmPassword.value) {
    error.value = 'Kata sandi tidak cocok.'
    return
  }
  if (password.value.length < 8) {
    error.value = 'Kata sandi minimal 8 karakter.'
    return
  }

  loading.value = true
  error.value = ''
  try {
    await auth.register(fullName.value, email.value, password.value)
    await router.push('/dashboard')
  } catch (requestError) {
    error.value = errorMessage(requestError)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-slate-100 flex flex-col font-sans">
    
    <!-- Top Bar (Compact & Fixed) -->
    <div class="bg-blue-900 border-b-4 border-yellow-500 py-1.5 px-4 lg:px-6 shadow-sm">
      <div class="max-w-7xl mx-auto flex justify-between items-center">
        <BrandLogo inverse compact />
        <RouterLink to="/" class="text-white hover:text-yellow-400 font-bold text-[10px] md:text-xs uppercase tracking-widest flex items-center gap-2 transition-colors">
          <ArrowLeft :size="14" /> KEMBALI KE PORTAL
        </RouterLink>
      </div>
    </div>

    <!-- Main Content -->
    <div class="flex-1 flex items-center justify-center p-4">
      <div class="w-full max-w-md bg-white border border-slate-300 shadow-md">
        
        <div class="border-b border-slate-200 bg-slate-50 px-8 py-5 text-center">
          <h1 class="text-xl font-bold text-slate-800 uppercase tracking-widest">Pendaftaran Akun</h1>
          <p class="text-xs font-semibold text-slate-500 mt-1 uppercase">Silakan lengkapi data Anda</p>
        </div>

        <div class="p-8">
          <form @submit.prevent="submit">
            <div v-if="error" class="mb-5 bg-red-100 border border-red-400 text-red-700 px-4 py-3 text-sm flex items-start gap-3">
              <ShieldAlert class="shrink-0 mt-0.5" :size="18" />
              <span>{{ error }}</span>
            </div>

            <div class="space-y-5">
              <div>
                <label class="block text-sm font-bold text-slate-700 mb-1">Nama Lengkap</label>
                <InputText v-model="fullName" placeholder="Sesuai KTP" required class="w-full px-3 py-2 border border-slate-300 rounded-none focus:ring-0 focus:border-blue-600 bg-white text-slate-800" />
              </div>

              <div>
                <label class="block text-sm font-bold text-slate-700 mb-1">Alamat Email</label>
                <InputText v-model="email" type="email" required class="w-full px-3 py-2 border border-slate-300 rounded-none focus:ring-0 focus:border-blue-600 bg-white text-slate-800" />
              </div>

              <div>
                <label class="block text-sm font-bold text-slate-700 mb-1">Kata Sandi</label>
                <Password v-model="password" :feedback="true" toggle-mask appendTo="self" required class="w-full password-static-panel [&>input]:w-full [&>input]:px-3 [&>input]:py-2 [&>input]:border [&>input]:border-slate-300 [&>input]:rounded-none [&>input]:focus:ring-0 [&>input]:focus:border-blue-600 [&>input]:bg-white" />
              </div>
              
              <div>
                <label class="block text-sm font-bold text-slate-700 mb-1">Konfirmasi Kata Sandi</label>
                <Password v-model="confirmPassword" :feedback="false" toggle-mask required class="w-full [&>input]:w-full [&>input]:px-3 [&>input]:py-2 [&>input]:border [&>input]:border-slate-300 [&>input]:rounded-none [&>input]:focus:ring-0 [&>input]:focus:border-blue-600 [&>input]:bg-white" />
              </div>

              <div class="pt-2">
                <Button type="submit" label="DAFTAR SEKARANG" :loading="loading" class="w-full bg-blue-800 text-white rounded-none border-none py-3 font-bold hover:bg-blue-900 transition-colors uppercase tracking-widest" />
              </div>
            </div>
          </form>
        </div>

        <div class="border-t border-slate-200 bg-slate-50 px-8 py-4 text-center">
          <p class="text-xs font-bold text-slate-500 uppercase tracking-widest">
            Sudah memiliki akun? 
            <RouterLink to="/login" class="text-blue-700 hover:underline">Masuk Sekarang</RouterLink>
          </p>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <div class="py-4 text-center text-[10px] font-bold uppercase tracking-widest text-slate-500 border-t border-slate-300 bg-white">
      &copy; {{ new Date().getFullYear() }} Dinas Perhubungan Kabupaten Lombok Tengah.
    </div>
  </div>
</template>

<style>
.p-password-input {
  width: 100%;
}
.password-static-panel .p-password-panel {
  position: relative !important;
  transform: none !important;
  margin-top: 0.5rem !important;
  width: 100% !important;
}
</style>
