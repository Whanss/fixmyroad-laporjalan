<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { api, errorMessage } from '../services/api'
import { useToast } from 'primevue/usetoast'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import { Camera, Save, UserRound, ArrowLeft, Loader2, ShieldCheck, Mail } from 'lucide-vue-next'
import PageHeader from '../components/PageHeader.vue'

const auth = useAuthStore()
const toast = useToast()
const router = useRouter()

const loading = ref(false)
const saving = ref(false)
const error = ref('')

const form = ref({
  fullName: '',
  email: '',
  phone: '',
  role: '',
  regionName: ''
})

const uploadLoading = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

onMounted(() => {
  if (auth.user) {
    form.value.fullName = auth.user.fullName || ''
    form.value.email = auth.user.email || ''
    form.value.role = auth.user.role || ''
  }
  fetchProfileDetails()
})

async function fetchProfileDetails() {
  loading.value = true
  try {
    const response = await api.get('/profile')
    const data = response.data.data
    if (data.regionName) {
      form.value.regionName = data.regionName
    }
    if (data.phone) {
      form.value.phone = data.phone
    }
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

async function saveProfile() {
  saving.value = true
  error.value = ''
  try {
    await api.patch('/profile', form.value)
    if (auth.user) {
      auth.user.fullName = form.value.fullName
    }
    toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Profil berhasil diperbarui.', life: 3000 })
  } catch (err) {
    error.value = errorMessage(err)
    toast.add({ severity: 'error', summary: 'Gagal', detail: error.value, life: 3000 })
  } finally {
    saving.value = false
  }
}

async function handleAvatarUpload(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  
  uploadLoading.value = true
  try {
    const formData = new FormData()
    formData.append('avatar', file)
    const response = await api.post('/profile/avatar', formData)
    
    // Update store avatar
    if (auth.user) {
      auth.user.avatarUrl = response.data.data.avatarUrl
    }
    toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Foto profil diperbarui.', life: 3000 })
  } catch (err) {
    toast.add({ severity: 'error', summary: 'Gagal', detail: errorMessage(err), life: 3000 })
  } finally {
    uploadLoading.value = false
    if (fileInput.value) fileInput.value.value = ''
  }
}
</script>

<template>
  <div class="space-y-8 animate-fade-in pb-20">
    <PageHeader eyebrow="Pengaturan Akun" title="Profil Saya" description="Kelola informasi pribadi dan atur preferensi akun Anda.">
      <template #actions>
        <Button @click="router.back()" label="Kembali" class="bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 px-6 py-2.5 rounded-xl font-bold shadow-sm transition-all h-12">
          <template #icon><ArrowLeft :size="16" class="mr-2" /></template>
        </Button>
      </template>
    </PageHeader>
    
    <div v-if="error" class="bg-red-50 text-red-700 p-4 rounded-2xl border border-red-100 font-medium flex items-center gap-3">
      <ShieldCheck class="shrink-0" /> {{ error }}
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- Profile Card -->
      <article class="bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden lg:col-span-1">
        <div class="h-32 bg-gradient-to-br from-primary-500 to-blue-600 relative">
          <div class="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        </div>
        <div class="px-8 pb-8 relative text-center">
          <!-- Avatar Upload -->
          <div class="relative -mt-16 mx-auto w-32 h-32 rounded-full border-4 border-white shadow-xl shadow-slate-900/10 bg-white overflow-hidden group mb-4">
            <img v-if="auth.user?.avatarUrl" :src="auth.user.avatarUrl" alt="Avatar" class="w-full h-full object-cover" />
            <div v-else class="w-full h-full bg-slate-100 text-slate-400 flex items-center justify-center">
              <UserRound :size="48" />
            </div>
            
            <label class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer flex flex-col items-center justify-center text-white backdrop-blur-sm z-10">
              <Loader2 v-if="uploadLoading" :size="24" class="animate-spin mb-1" />
              <Camera v-else :size="24" class="mb-1" />
              <span class="text-xs font-bold">{{ uploadLoading ? 'Mengunggah...' : 'Ubah Foto' }}</span>
              <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="handleAvatarUpload" :disabled="uploadLoading" />
            </label>
          </div>
          
          <h2 class="text-2xl font-extrabold text-slate-900 line-clamp-1">{{ auth.user?.fullName }}</h2>
          <p class="text-slate-500 font-medium capitalize">{{ auth.user?.role === 'reporter' ? 'Warga Pelapor' : auth.user?.role }}</p>
          
          <div class="mt-6 pt-6 border-t border-slate-100 text-left space-y-4">
            <div class="flex items-center gap-3 text-sm text-slate-600">
              <div class="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400"><Mail :size="14" /></div>
              <span class="font-medium truncate">{{ auth.user?.email }}</span>
            </div>
            <div class="flex items-center gap-3 text-sm text-slate-600">
              <div class="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400"><ShieldCheck :size="14" /></div>
              <span class="font-medium">Akun Terverifikasi</span>
            </div>
          </div>
        </div>
      </article>

      <!-- Edit Form -->
      <article class="bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden lg:col-span-2 p-8 md:p-10">
        <h3 class="text-xl font-bold text-slate-900 mb-6">Informasi Dasar</h3>
        
        <form @submit.prevent="saveProfile" class="space-y-6">
          <div class="space-y-2 relative group">
            <label class="block text-sm font-bold text-slate-700">Nama Lengkap</label>
            <InputText v-model="form.fullName" required class="w-full h-12 px-4 bg-slate-50 border-slate-200 rounded-xl focus:ring-primary-500 transition-all font-medium" />
          </div>
          
          <div class="space-y-2 relative group">
            <label class="block text-sm font-bold text-slate-700">Nomor Telepon (Opsional)</label>
            <InputText v-model="form.phone" class="w-full h-12 px-4 bg-slate-50 border-slate-200 rounded-xl focus:ring-primary-500 transition-all font-medium" placeholder="08xxxxxxxxxx" />
          </div>

          <div class="space-y-2 relative group">
            <label class="block text-sm font-bold text-slate-700">Email Utama</label>
            <InputText :value="auth.user?.email" disabled class="w-full h-12 px-4 bg-slate-100 border-slate-200 text-slate-500 rounded-xl transition-all font-medium cursor-not-allowed" />
            <p class="text-xs text-slate-400 font-medium">Email tidak dapat diubah karena digunakan sebagai identitas login utama.</p>
          </div>
          
          <div class="pt-6 mt-6 border-t border-slate-100 flex justify-end">
            <Button type="submit" :loading="saving" label="Simpan Perubahan" class="bg-primary-600 border-none hover:bg-primary-700 text-white font-bold px-8 py-3.5 rounded-xl shadow-lg shadow-primary-500/20 hover:-translate-y-0.5 transition-transform whitespace-nowrap">
              <template #icon><Save :size="18" class="mr-2" /></template>
            </Button>
          </div>
        </form>
      </article>
    </div>
  </div>
</template>
