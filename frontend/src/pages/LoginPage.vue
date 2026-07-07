<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { ArrowLeft, ShieldCheck, CheckCircle2 } from 'lucide-vue-next'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import { errorMessage } from '../services/api'
import { useAuthStore } from '../stores/auth'
import BrandLogo from '../components/BrandLogo.vue'
import AnimatedCounter from '../components/AnimatedCounter.vue'

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')
const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

async function submit() {
  loading.value = true
  error.value = ''
  try {
    await auth.login(email.value, password.value)
    const fallback =
      auth.user?.role === 'admin'
        ? '/admin'
        : auth.user?.role === 'officer'
          ? '/officer'
          : '/dashboard'
    await router.push((route.query.redirect as string) || fallback)
  } catch (requestError) {
    error.value = errorMessage(requestError)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <section class="flex bg-white font-sans text-slate-800" style="min-height: calc(100vh / 0.9)">
    <!-- Left Copy Area with Aurora -->
    <div class="hidden lg:flex lg:w-5/12 bg-slate-950 text-white flex-col justify-between p-12 relative overflow-hidden">
      <!-- Animated Aurora Background -->
      <div class="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div class="absolute -top-[20%] -left-[20%] w-[70%] h-[70%] rounded-full bg-primary-600/30 blur-[120px] animate-blob"></div>
        <div class="absolute bottom-[10%] -right-[10%] w-[60%] h-[60%] rounded-full bg-blue-600/20 blur-[120px] animate-blob" style="animation-delay: 2s;"></div>
      </div>
      
      <div class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAzNHYzLTVsMi0ydjVsLTItMnYtNWwyaDJ2LTVsLTIgMnYtNWwyIDJWMjRWMTRsLTIgMnYtNWwyIDJWNHYtNGgtMnY0aC0ydjRMMzQgMTRsLTIgMmgtMnY0aDJ2MmgtMnY0bDIgMmgydjJsLTIgMmgtMnY0aDJ2MmgtMnY0bDItMnoiIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyIvPjwvZz48L3N2Zz4=')] z-0"></div>

      <div class="relative z-10">
        <RouterLink to="/" class="inline-block transform hover:-translate-x-1 transition-transform mb-12"><BrandLogo inverse /></RouterLink>
        <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-500/20 text-primary-300 text-xs font-bold uppercase tracking-wider mb-6 border border-primary-500/20">
          <ShieldCheck :size="16" /> Akses Sistem Terpadu
        </div>
        <h1 class="text-4xl lg:text-5xl font-black leading-[1.1] mb-6 tracking-tight">
          Satu akun.<br />Seluruh laporan<br /><span class="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-emerald-400">terpantau transparan.</span>
        </h1>
        <p class="text-slate-400 text-lg max-w-md leading-relaxed mb-12">
          Masuk untuk memantau perkembangan laporan Anda, memberi dukungan pada laporan lain, atau mengelola penanganan di wilayah tugas Anda.
        </p>
      </div>

      <!-- Social Proof / Stats floating card -->
      <div class="relative z-10 bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-6 max-w-md shadow-2xl">
        <div class="flex items-center gap-4 mb-4">
          <div class="flex -space-x-3">
            <div class="w-10 h-10 rounded-full border-2 border-slate-900 bg-slate-700 flex items-center justify-center text-xs font-bold">AJ</div>
            <div class="w-10 h-10 rounded-full border-2 border-slate-900 bg-primary-700 flex items-center justify-center text-xs font-bold">SR</div>
            <div class="w-10 h-10 rounded-full border-2 border-slate-900 bg-blue-700 flex items-center justify-center text-xs font-bold">BS</div>
          </div>
          <div class="text-sm font-medium text-slate-300">
            Bergabung bersama <strong class="text-white"><AnimatedCounter :value="1245" />+</strong> warga lainnya
          </div>
        </div>
        <div class="flex items-center gap-2 text-sm text-emerald-400 font-bold">
          <CheckCircle2 :size="16" /> Laporan ditangani lebih cepat
        </div>
      </div>
    </div>

    <!-- Right Form Area -->
    <div class="w-full lg:w-7/12 flex items-center justify-center p-6 lg:p-12 relative bg-white">
      <RouterLink to="/" class="absolute top-8 left-8 flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors bg-slate-50 px-4 py-2 rounded-full hover:bg-slate-100">
        <ArrowLeft :size="16" /> Kembali ke Beranda
      </RouterLink>

      <form @submit.prevent="submit" class="w-full max-w-md">
        <div class="text-center lg:text-left mb-10">
          <div class="lg:hidden mb-10 flex justify-center"><BrandLogo /></div>
          <span class="text-xs font-bold text-primary-600 uppercase tracking-[0.2em] mb-3 block">Selamat Datang Kembali</span>
          <h2 class="text-4xl font-extrabold text-slate-900 mb-3 tracking-tight">Masuk ke Akun</h2>
          <p class="text-slate-500 text-lg">Gunakan email dan kata sandi terdaftar Anda.</p>
        </div>

        <div v-if="error" class="mb-6 bg-red-50 text-red-700 p-4 rounded-2xl border border-red-100 text-sm font-medium flex items-center gap-3">
          <ShieldCheck class="shrink-0" /> {{ error }}
        </div>

        <div class="space-y-6">
          <div class="space-y-2 relative group">
            <label class="block text-sm font-bold text-slate-700 transition-colors group-focus-within:text-primary-600">Alamat Email</label>
            <InputText v-model="email" type="email" placeholder="nama@email.com" required class="w-full h-14 px-4 bg-slate-50 border-slate-200 text-lg rounded-xl focus:ring-primary-500 focus:border-primary-500 transition-all hover:bg-slate-100 focus:bg-white" />
          </div>
          
          <div class="space-y-2 relative group">
            <div class="flex justify-between items-end">
              <label class="block text-sm font-bold text-slate-700 transition-colors group-focus-within:text-primary-600">Kata Sandi</label>
              <RouterLink to="/forgot-password" class="text-sm font-bold text-primary-600 hover:text-primary-700 transition-colors">Lupa sandi?</RouterLink>
            </div>
            <Password v-model="password" :feedback="false" placeholder="Masukkan kata sandi" toggle-mask required class="w-full [&>input]:h-14 [&>input]:px-4 [&>input]:bg-slate-50 [&>input]:border-slate-200 [&>input]:text-lg [&>input]:rounded-xl [&>input]:focus:ring-primary-500 [&>input]:focus:border-primary-500 [&>input]:transition-all [&>input]:hover:bg-slate-100 [&>input]:focus:bg-white" />
          </div>

          <Button type="submit" label="Masuk ke Dashboard" :loading="loading" class="w-full h-14 shadow-[0_10px_20px_rgba(20,184,166,0.2)] hover:shadow-[0_15px_30px_rgba(20,184,166,0.3)] transition-all text-lg font-bold rounded-xl mt-4 bg-primary-600 border-none hover:-translate-y-1" />
        </div>

        <p class="mt-10 text-center text-slate-500 text-base font-medium">
          Belum mempunyai akun? 
          <RouterLink to="/register" class="text-primary-600 font-bold hover:text-primary-700 transition-colors underline decoration-2 underline-offset-4">Daftar sekarang</RouterLink>
        </p>
      </form>
    </div>
  </section>
</template>

<style>
/* PrimeVue Password specific override */
.p-password-input {
  width: 100%;
}
</style>
