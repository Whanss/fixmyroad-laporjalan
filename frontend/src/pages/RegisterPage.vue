<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { ArrowLeft, Navigation, Smartphone, ShieldCheck, User } from 'lucide-vue-next'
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
const step = ref(1) // Multi-step logic
const auth = useAuthStore()
const router = useRouter()

function nextStep() {
  error.value = ''
  if (step.value === 1) {
    if (!fullName.value || !email.value) {
      error.value = 'Silakan lengkapi nama dan email.'
      return
    }
    // simple email regex
    if (!/^\S+@\S+\.\S+$/.test(email.value)) {
      error.value = 'Format email tidak valid.'
      return
    }
    step.value = 2
  }
}

function prevStep() {
  error.value = ''
  step.value = 1
}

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
  <section class="flex flex-row-reverse bg-white font-sans text-slate-800" style="min-height: calc(100vh / 0.9)">
    <!-- Right Copy Area (Reversed) with Aurora -->
    <div class="hidden lg:flex lg:w-5/12 bg-slate-950 text-white flex-col justify-between p-12 relative overflow-hidden">
      <!-- Animated Aurora Background -->
      <div class="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div class="absolute -bottom-[20%] -right-[20%] w-[80%] h-[80%] rounded-full bg-primary-600/30 blur-[120px] animate-blob" style="animation-delay: 1s;"></div>
        <div class="absolute top-[10%] -left-[10%] w-[60%] h-[60%] rounded-full bg-emerald-600/20 blur-[120px] animate-blob" style="animation-delay: 3s;"></div>
      </div>
      
      <div class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAzNHYzLTVsMi0ydjVsLTItMnYtNWwyaDJ2LTVsLTIgMnYtNWwyIDJWMjRWMTRsLTIgMnYtNWwyIDJWNHYtNGgtMnY0aC0ydjRMMzQgMTRsLTIgMmgtMnY0aDJ2MmgtMnY0bDIgMmgydjJsLTIgMmgtMnY0aDJ2MmgtMnY0bDItMnoiIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyIvPjwvZz48L3N2Zz4=')] z-0"></div>

      <div class="relative z-10 text-right flex flex-col items-end">
        <RouterLink to="/" class="inline-block transform hover:translate-x-1 transition-transform mb-12"><BrandLogo inverse /></RouterLink>
        <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-500/20 text-primary-300 text-xs font-bold uppercase tracking-wider mb-6 border border-primary-500/20">
          <User :size="16" /> Pendaftaran Warga Baru
        </div>
        <h1 class="text-4xl lg:text-5xl font-black leading-[1.1] mb-6 tracking-tight">
          Suara Anda bantu<br />jalan kita jadi<br /><span class="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-emerald-400">lebih aman.</span>
        </h1>
        <p class="text-slate-400 text-lg max-w-md leading-relaxed mb-12">
          Buat akun secara gratis untuk mulai melaporkan kerusakan dan fasilitas infrastruktur di wilayah tempat tinggal Anda.
        </p>
      </div>

      <!-- Feature list with glassmorphism -->
      <div class="relative z-10 space-y-6 max-w-md mt-12 self-end">
        <div class="group flex gap-4 flex-row-reverse text-right bg-white/5 p-4 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors backdrop-blur-md">
          <div class="w-12 h-12 rounded-xl bg-primary-500/20 flex items-center justify-center shrink-0 border border-primary-500/30 group-hover:scale-110 transition-transform"><Smartphone class="text-primary-400" /></div>
          <div>
            <h3 class="font-bold text-white text-base">Pelaporan Cepat dari Ponsel</h3>
            <p class="text-xs text-slate-400 mt-1 leading-relaxed">Unggah foto dan detail langsung dari tempat kejadian hanya dalam hitungan menit.</p>
          </div>
        </div>
        <div class="group flex gap-4 flex-row-reverse text-right bg-white/5 p-4 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors backdrop-blur-md">
          <div class="w-12 h-12 rounded-xl bg-primary-500/20 flex items-center justify-center shrink-0 border border-primary-500/30 group-hover:scale-110 transition-transform"><Navigation class="text-primary-400" /></div>
          <div>
            <h3 class="font-bold text-white text-base">Deteksi Lokasi Akurat</h3>
            <p class="text-xs text-slate-400 mt-1 leading-relaxed">Sistem kami menggunakan sensor GPS cerdas untuk memastikan akurasi data titik koordinat.</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Left Form Area (Multi-Step) -->
    <div class="w-full lg:w-7/12 flex flex-col p-6 lg:p-12 relative bg-white overflow-y-auto">
      <div class="flex justify-between items-center w-full max-w-xl mx-auto mb-10">
        <RouterLink to="/" class="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors bg-slate-50 px-4 py-2 rounded-full hover:bg-slate-100">
          <ArrowLeft :size="16" /> Kembali
        </RouterLink>
        <div class="text-sm font-bold text-slate-400">
          Langkah <span class="text-primary-600">{{ step }}</span> dari 2
        </div>
      </div>

      <div class="flex-1 flex items-center justify-center">
        <form @submit.prevent="step === 1 ? nextStep() : submit()" class="w-full max-w-md">
          <div class="text-center lg:text-left mb-10">
            <div class="lg:hidden mb-10 flex justify-center"><BrandLogo /></div>
            <span class="text-xs font-bold text-primary-600 uppercase tracking-[0.2em] mb-3 block">Daftar Akun Baru</span>
            <h2 class="text-4xl font-extrabold text-slate-900 mb-3 tracking-tight">Mulai Berpartisipasi</h2>
            <p class="text-slate-500 text-lg">
              {{ step === 1 ? 'Lengkapi identitas dasar Anda di bawah ini.' : 'Buat kata sandi yang kuat untuk keamanan.' }}
            </p>
          </div>

          <!-- Progress Dots -->
          <div class="flex gap-2 mb-10">
            <div class="h-1.5 flex-1 rounded-full transition-colors duration-300" :class="step >= 1 ? 'bg-primary-500' : 'bg-slate-100'"></div>
            <div class="h-1.5 flex-1 rounded-full transition-colors duration-300" :class="step >= 2 ? 'bg-primary-500' : 'bg-slate-100'"></div>
          </div>

          <div v-if="error" class="mb-6 bg-red-50 text-red-700 p-4 rounded-2xl border border-red-100 text-sm font-medium flex items-center gap-3">
            <ShieldCheck class="shrink-0" /> {{ error }}
          </div>

          <!-- STEP 1: Basic Info -->
          <div v-if="step === 1" class="space-y-6 animate-fade-in">
            <div class="space-y-2 relative group">
              <label class="block text-sm font-bold text-slate-700 transition-colors group-focus-within:text-primary-600">Nama Lengkap</label>
              <InputText v-model="fullName" placeholder="Sesuai KTP resmi" class="w-full h-14 px-4 bg-slate-50 border-slate-200 text-lg rounded-xl focus:ring-primary-500 focus:border-primary-500 transition-all hover:bg-slate-100 focus:bg-white" />
            </div>

            <div class="space-y-2 relative group">
              <label class="block text-sm font-bold text-slate-700 transition-colors group-focus-within:text-primary-600">Alamat Email</label>
              <InputText v-model="email" type="email" placeholder="nama@email.com" class="w-full h-14 px-4 bg-slate-50 border-slate-200 text-lg rounded-xl focus:ring-primary-500 focus:border-primary-500 transition-all hover:bg-slate-100 focus:bg-white" />
            </div>

            <Button type="submit" label="Lanjutkan" icon="pi pi-arrow-right" iconPos="right" class="w-full h-14 shadow-[0_10px_20px_rgba(20,184,166,0.2)] hover:shadow-[0_15px_30px_rgba(20,184,166,0.3)] transition-all text-lg font-bold rounded-xl mt-4 bg-primary-600 border-none hover:-translate-y-1" />
          </div>

          <!-- STEP 2: Password -->
          <div v-else class="space-y-6 animate-fade-in">
            <div class="space-y-2 relative group">
              <label class="block text-sm font-bold text-slate-700 transition-colors group-focus-within:text-primary-600">Kata Sandi</label>
              <Password v-model="password" :feedback="true" placeholder="Minimal 8 karakter" toggle-mask appendTo="self" class="w-full password-static-panel [&>input]:h-14 [&>input]:px-4 [&>input]:bg-slate-50 [&>input]:border-slate-200 [&>input]:text-lg [&>input]:rounded-xl [&>input]:focus:ring-primary-500 [&>input]:focus:border-primary-500 [&>input]:transition-all [&>input]:hover:bg-slate-100 [&>input]:focus:bg-white" />
            </div>
            
            <div class="space-y-2 relative group">
              <label class="block text-sm font-bold text-slate-700 transition-colors group-focus-within:text-primary-600">Konfirmasi Kata Sandi</label>
              <Password v-model="confirmPassword" :feedback="false" placeholder="Ulangi kata sandi" toggle-mask class="w-full [&>input]:h-14 [&>input]:px-4 [&>input]:bg-slate-50 [&>input]:border-slate-200 [&>input]:text-lg [&>input]:rounded-xl [&>input]:focus:ring-primary-500 [&>input]:focus:border-primary-500 [&>input]:transition-all [&>input]:hover:bg-slate-100 [&>input]:focus:bg-white" />
            </div>

            <div class="flex gap-4 pt-4">
              <Button type="button" @click="prevStep" icon="pi pi-arrow-left" class="w-14 h-14 shrink-0 bg-slate-100 border-none text-slate-600 hover:bg-slate-200 rounded-xl" />
              <Button type="submit" label="Daftar Sekarang" :loading="loading" class="flex-1 h-14 shadow-[0_10px_20px_rgba(20,184,166,0.2)] hover:shadow-[0_15px_30px_rgba(20,184,166,0.3)] transition-all text-lg font-bold rounded-xl bg-primary-600 border-none hover:-translate-y-1 whitespace-nowrap" />
            </div>
          </div>

          <p class="mt-10 text-center text-slate-500 text-base font-medium">
            Sudah memiliki akun terdaftar? 
            <RouterLink to="/login" class="text-primary-600 font-bold hover:text-primary-700 transition-colors underline decoration-2 underline-offset-4">Masuk sekarang</RouterLink>
          </p>
        </form>
      </div>
    </div>
  </section>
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
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-in {
  animation: fadeIn 0.4s ease-out forwards;
}
</style>
