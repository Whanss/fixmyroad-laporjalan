<script setup lang="ts">
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import {
  BarChart3, ClipboardList, FileClock, Home, LandPlot, Menu,
  Plus, Users, X, Bell, ChevronDown, LogOut
} from 'lucide-vue-next'
import BrandLogo from '../components/BrandLogo.vue'
import { useAuthStore } from '../stores/auth'
import { api } from '../services/api'
import type { Notification } from '../types'
import { useConfirm } from 'primevue/useconfirm'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const confirm = useConfirm()

// ── Mobile Menu State ──
const mobileMenuOpen = ref(false)
const userMenuOpen = ref(false)

// ── Notification dropdown ──
const notifOpen = ref(false)
const notifRef = ref<HTMLElement | null>(null)
const userMenuRef = ref<HTMLElement | null>(null)

const notifications = ref<Notification[]>([])
const unreadCount = ref(0)
let pollInterval: any = null

async function fetchNotifications() {
  if (!auth.isAuthenticated) return
  try {
    const response = await api.get('/notifications', { params: { limit: 10 } })
    notifications.value = response.data.data
    unreadCount.value = response.data.meta?.unread || 0
  } catch (e) {
    // silently fail for polling
  }
}

async function markAllRead() {
  if (unreadCount.value === 0) return
  try {
    await api.patch('/notifications/read-all')
    await fetchNotifications()
  } catch (e) {
    console.error('Failed to mark all as read')
  }
}

async function markReadAndNavigate(notif: Notification) {
  notifOpen.value = false
  if (!notif.isRead) {
    try {
      await api.patch(`/notifications/${notif.id}/read`)
      notif.isRead = true
      unreadCount.value = Math.max(0, unreadCount.value - 1)
    } catch (e) {
      console.error('Failed to mark read')
    }
  }
  if (notif.reportId) {
    router.push(`/reports/${notif.reportId}`)
  }
}

function handleClickOutside(e: MouseEvent) {
  if (notifRef.value && !notifRef.value.contains(e.target as Node)) {
    notifOpen.value = false
  }
  if (userMenuRef.value && !userMenuRef.value.contains(e.target as Node)) {
    userMenuOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside, true)
  fetchNotifications()
  pollInterval = setInterval(fetchNotifications, 30000)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside, true)
  if (pollInterval) clearInterval(pollInterval)
})

// ── Auth & Role ──
const roleLabel = computed(() => ({
  reporter: 'Warga',
  officer: 'Petugas Wilayah',
  admin: 'Administrator',
}[auth.user?.role ?? 'reporter']))

// ── Navigation items ──
const navItems = computed(() => {
  if (auth.user?.role === 'admin') {
    return [
      { label: 'Ringkasan', to: '/admin', icon: Home },
      { label: 'Laporan', to: '/officer', icon: ClipboardList },
      { label: 'Analitik', to: '/analytics', icon: BarChart3 },
      { label: 'Pengguna', to: '/admin/users', icon: Users },
      { label: 'Wilayah', to: '/admin/regions', icon: LandPlot },
      { label: 'Audit Aktivitas', to: '/admin/audit', icon: FileClock },
    ]
  }
  if (auth.user?.role === 'officer') {
    return [
      { label: 'Antrean Laporan', to: '/officer', icon: ClipboardList },
      { label: 'Analitik Wilayah', to: '/analytics', icon: BarChart3 },
    ]
  }
  return [
    { label: 'Laporan Saya', to: '/dashboard', icon: ClipboardList },
    { label: 'Buat Laporan', to: '/reports/new', icon: Plus },
  ]
})

function logout(event: Event) {
  confirm.require({
    group: 'logout',
    target: event.currentTarget as HTMLElement,
    message: 'Apakah Anda yakin ingin keluar dari sistem?',
    icon: 'pi pi-exclamation-triangle',
    rejectProps: {
      label: 'Batal',
      severity: 'secondary',
      outlined: true
    },
    acceptProps: {
      label: 'Keluar',
      severity: 'danger'
    },
    accept: async () => {
      await auth.logout()
      await router.push('/')
    }
  })
}

const userInitial = computed(() => auth.user?.fullName?.charAt(0).toUpperCase() ?? '?')
</script>

<template>
  <div class="min-h-screen bg-slate-50/80 font-sans flex text-slate-800 antialiased">
    
    <!-- ═══ SIDEBAR (DESKTOP) ═══ -->
    <aside class="hidden lg:flex flex-col w-72 bg-white border-r border-slate-200/80 shrink-0 sticky top-0 h-screen z-40 select-none overflow-x-hidden">
      <!-- Logo Area -->
      <div class="h-20 px-5 flex items-center border-b border-slate-100 shrink-0 overflow-hidden w-full min-w-0">
        <RouterLink to="/" class="flex items-center gap-2.5 hover:opacity-90 transition-opacity min-w-0 w-full overflow-hidden">
          <BrandLogo :inverse="false" class="w-full min-w-0" />
        </RouterLink>
      </div>

      <!-- Navigation List -->
      <div class="flex-1 overflow-y-auto px-4 py-6 space-y-1.5 custom-scrollbar">
        <div class="px-3 mb-2 text-[11px] font-extrabold tracking-widest text-slate-400 uppercase">
          Menu Utama
        </div>
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-3.5 px-4 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all duration-200 group"
          :class="route.path === item.to 
            ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25 scale-[1.01]' 
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'"
        >
          <component 
            :is="item.icon" 
            :size="18" 
            :class="route.path === item.to ? 'text-white' : 'text-slate-400 group-hover:text-blue-600 transition-colors'" 
          />
          <span class="truncate">{{ item.label }}</span>
        </RouterLink>
      </div>

      <!-- User Profile Card in Sidebar Bottom -->
      <div class="p-4 border-t border-slate-100 shrink-0 bg-slate-50/50">
        <div class="bg-white rounded-2xl p-3 border border-slate-200/70 shadow-2xs flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center font-bold text-white shadow-sm shrink-0 overflow-hidden">
            <img v-if="auth.user?.avatarUrl" :src="auth.user.avatarUrl" alt="Avatar" class="w-full h-full object-cover" />
            <span v-else>{{ userInitial }}</span>
          </div>
          <div class="min-w-0 flex-1">
            <strong class="block text-xs font-extrabold text-slate-900 truncate uppercase">{{ auth.user?.fullName }}</strong>
            <span class="inline-block px-2 py-0.5 mt-0.5 text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-100/80 rounded-full uppercase tracking-wider truncate max-w-full">
              {{ roleLabel }}
            </span>
          </div>
          <button
            @click="logout"
            title="Keluar"
            class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all shrink-0"
          >
            <LogOut :size="16" />
          </button>
        </div>
      </div>
    </aside>

    <!-- ═══ MOBILE SIDEBAR DRAWER & BACKDROP ═══ -->
    <Transition
      enter-active-class="transition-opacity duration-300 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-200 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div 
        v-if="mobileMenuOpen" 
        class="lg:hidden fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50"
        @click="mobileMenuOpen = false"
      />
    </Transition>

    <Transition
      enter-active-class="transition-transform duration-300 ease-out"
      enter-from-class="-translate-x-full"
      enter-to-class="translate-x-0"
      leave-active-class="transition-transform duration-200 ease-in"
      leave-from-class="translate-x-0"
      leave-to-class="-translate-x-full"
    >
      <aside 
        v-if="mobileMenuOpen" 
        class="lg:hidden fixed inset-y-0 left-0 w-72 bg-white border-r border-slate-200 shadow-2xl z-50 flex flex-col"
      >
        <div class="h-20 px-6 flex items-center justify-between border-b border-slate-100 shrink-0">
          <RouterLink to="/" class="flex items-center gap-3" @click="mobileMenuOpen = false">
            <BrandLogo :inverse="false" :compact="true" />
          </RouterLink>
          <button 
            @click="mobileMenuOpen = false"
            class="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <X :size="20" />
          </button>
        </div>

        <div class="flex-1 overflow-y-auto px-4 py-6 space-y-1.5">
          <div class="px-3 mb-2 text-[11px] font-extrabold tracking-widest text-slate-400 uppercase">
            Menu Utama
          </div>
          <RouterLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="flex items-center gap-3.5 px-4 py-3.5 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all duration-200"
            :class="route.path === item.to 
              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20' 
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'"
            @click="mobileMenuOpen = false"
          >
            <component :is="item.icon" :size="18" />
            <span>{{ item.label }}</span>
          </RouterLink>
        </div>

        <div class="p-4 border-t border-slate-100 shrink-0 bg-slate-50/50">
          <div class="bg-white rounded-2xl p-3 border border-slate-200 shadow-2xs flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center font-bold text-white shadow-sm shrink-0 overflow-hidden">
              <img v-if="auth.user?.avatarUrl" :src="auth.user.avatarUrl" alt="Avatar" class="w-full h-full object-cover" />
              <span v-else>{{ userInitial }}</span>
            </div>
            <div class="min-w-0 flex-1">
              <strong class="block text-xs font-extrabold text-slate-900 truncate uppercase">{{ auth.user?.fullName }}</strong>
              <span class="inline-block px-2 py-0.5 mt-0.5 text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-100/80 rounded-full uppercase tracking-wider truncate max-w-full">
                {{ roleLabel }}
              </span>
            </div>
            <button
              @click="(e) => { mobileMenuOpen = false; logout(e); }"
              title="Keluar"
              class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all shrink-0"
            >
              <LogOut :size="16" />
            </button>
          </div>
        </div>
      </aside>
    </Transition>

    <!-- ═══ RIGHT COLUMN: TOPBAR + MAIN CONTENT ═══ -->
    <div class="flex-1 flex flex-col min-w-0 min-h-screen">
      
      <!-- TOP HEADER BAR -->
      <header class="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-30">
        
        <!-- Left Area: Hamburger (Mobile) & Breadcrumb/Title -->
        <div class="flex items-center gap-4">
          <button 
            @click="mobileMenuOpen = true" 
            class="lg:hidden p-2.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-2xl border border-slate-200/80 shadow-2xs transition-all active:scale-95"
          >
            <Menu :size="20" />
          </button>
          
          <div>
            <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              <span>LaporDishub</span>
              <span>/</span>
              <span class="text-blue-600 font-extrabold">{{ route.name && typeof route.name === 'string' ? route.name : 'Ruang Kerja' }}</span>
            </div>
            <h1 class="text-base sm:text-lg font-black text-slate-900 tracking-tight mt-0.5">
              Selamat Datang, <span class="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">{{ auth.user?.fullName || 'Pengguna' }}</span>
            </h1>
          </div>
        </div>

        <!-- Right Area: Notifications & Profile Shortcut -->
        <div class="flex items-center gap-3">
          
          <!-- Notifications Bell -->
          <div ref="notifRef" class="relative">
            <button
              class="relative p-2.5 bg-slate-50 border border-slate-200/80 hover:bg-slate-100/80 text-slate-700 hover:text-blue-600 rounded-2xl transition-all shadow-2xs active:scale-95 flex items-center justify-center"
              @click.stop="notifOpen = !notifOpen"
            >
              <Bell :size="18" />
              <span
                v-if="unreadCount > 0"
                class="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center bg-red-500 text-white text-[10px] font-extrabold rounded-full border-2 border-white px-1 shadow-sm"
              >
                {{ unreadCount }}
              </span>
            </button>

            <!-- Notification Dropdown -->
            <Transition
              enter-active-class="transition-all duration-200 ease-out"
              enter-from-class="opacity-0 translate-y-2 scale-95"
              enter-to-class="opacity-100 translate-y-0 scale-100"
              leave-active-class="transition-all duration-150 ease-in"
              leave-from-class="opacity-100 translate-y-0 scale-100"
              leave-to-class="opacity-0 translate-y-2 scale-95"
            >
              <div
                v-if="notifOpen"
                class="absolute right-0 top-full mt-3 w-[320px] sm:w-[380px] bg-white shadow-2xl border border-slate-200/80 z-50 rounded-3xl overflow-hidden"
              >
                <div class="px-5 py-4 border-b border-slate-100 bg-slate-50/80 backdrop-blur-sm flex items-center justify-between">
                  <div class="flex items-center gap-2.5">
                    <h3 class="text-xs font-extrabold text-slate-800 uppercase tracking-widest">Notifikasi</h3>
                    <span v-if="unreadCount > 0" class="text-[10px] font-bold text-blue-700 bg-blue-100/80 px-2.5 py-0.5 rounded-full border border-blue-200 uppercase">
                      {{ unreadCount }} Baru
                    </span>
                  </div>
                  <button 
                    v-if="unreadCount > 0" 
                    @click="markAllRead" 
                    class="text-[10px] font-bold text-slate-500 hover:text-blue-600 hover:underline uppercase tracking-widest transition-colors"
                  >
                    Tandai Semua Dibaca
                  </button>
                </div>

                <div class="max-h-[360px] overflow-y-auto divide-y divide-slate-100 custom-scrollbar">
                  <div v-if="!notifications.length" class="py-12 text-center flex flex-col items-center justify-center text-slate-400">
                    <div class="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
                      <Bell :size="20" />
                    </div>
                    <p class="text-xs font-bold text-slate-600">Belum ada notifikasi baru</p>
                    <p class="text-[11px] text-slate-400 mt-0.5">Semua aktivitas akan muncul di sini</p>
                  </div>

                  <div
                    v-for="notif in notifications"
                    :key="notif.id"
                    @click="markReadAndNavigate(notif)"
                    class="p-4 hover:bg-slate-50 transition-colors cursor-pointer flex items-start gap-3.5 group"
                    :class="!notif.isRead ? 'bg-blue-50/40' : ''"
                  >
                    <div
                      class="w-2.5 h-2.5 mt-1 rounded-full shrink-0 transition-transform group-hover:scale-125"
                      :class="!notif.isRead ? 'bg-blue-600 shadow-sm shadow-blue-500/50' : 'bg-slate-300'"
                    />
                    <div class="min-w-0 flex-1">
                      <strong class="block text-xs font-extrabold text-slate-900 mb-1 group-hover:text-blue-600 transition-colors uppercase line-clamp-1">
                        {{ notif.title }}
                      </strong>
                      <p class="text-xs text-slate-600 leading-relaxed line-clamp-2" :class="!notif.isRead ? 'font-medium text-slate-800' : ''">
                        {{ notif.message }}
                      </p>
                      <span class="text-[10px] font-bold text-slate-400 mt-2 flex items-center gap-1.5 uppercase tracking-wider">
                        <FileClock :size="11" />
                        {{ new Date(notif.createdAt).toLocaleDateString('id-ID', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' }) }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Transition>
          </div>

          <!-- User Menu Dropdown (Desktop & Tablet shortcut) -->
          <div ref="userMenuRef" class="relative">
            <button
              @click.stop="userMenuOpen = !userMenuOpen"
              class="flex items-center gap-3 p-1.5 pr-4 bg-slate-50 border border-slate-200/80 hover:bg-slate-100/80 rounded-2xl transition-all shadow-2xs active:scale-98"
            >
              <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center font-extrabold text-white text-xs shadow-xs overflow-hidden">
                <img v-if="auth.user?.avatarUrl" :src="auth.user.avatarUrl" alt="Avatar" class="w-full h-full object-cover" />
                <span v-else>{{ userInitial }}</span>
              </div>
              <div class="hidden md:block text-left min-w-0 max-w-[120px]">
                <strong class="block text-xs font-extrabold text-slate-800 uppercase truncate leading-tight">{{ auth.user?.fullName }}</strong>
                <span class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider truncate leading-tight">{{ roleLabel }}</span>
              </div>
              <ChevronDown :size="14" class="text-slate-400 transition-transform duration-200" :class="userMenuOpen ? 'rotate-180' : ''" />
            </button>

            <!-- User Dropdown Card -->
            <Transition
              enter-active-class="transition-all duration-200 ease-out"
              enter-from-class="opacity-0 translate-y-2 scale-95"
              enter-to-class="opacity-100 translate-y-0 scale-100"
              leave-active-class="transition-all duration-150 ease-in"
              leave-from-class="opacity-100 translate-y-0 scale-100"
              leave-to-class="opacity-0 translate-y-2 scale-95"
            >
              <div
                v-if="userMenuOpen"
                class="absolute right-0 top-full mt-3 w-56 bg-white shadow-2xl border border-slate-200/80 z-50 rounded-2xl p-2 overflow-hidden"
              >
                <div class="px-3 py-2.5 border-b border-slate-100 mb-1 md:hidden">
                  <strong class="block text-xs font-extrabold text-slate-900 truncate uppercase">{{ auth.user?.fullName }}</strong>
                  <span class="block text-[10px] font-bold text-blue-600 uppercase">{{ roleLabel }}</span>
                </div>
                <RouterLink
                  to="/profile"
                  @click="userMenuOpen = false"
                  class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors uppercase tracking-wider"
                >
                  <Users :size="15" />
                  <span>Profil Saya</span>
                </RouterLink>
                <div class="h-px bg-slate-100 my-1" />
                <button
                  @click="(e) => { userMenuOpen = false; logout(e); }"
                  class="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 transition-colors uppercase tracking-wider text-left"
                >
                  <LogOut :size="15" />
                  <span>Keluar</span>
                </button>
              </div>
            </Transition>
          </div>

        </div>
      </header>

      <!-- MAIN SCROLLABLE CONTENT -->
      <main class="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <RouterView />
      </main>

      <!-- FOOTER -->
      <footer class="bg-white border-t border-slate-200/80 py-4 px-6 lg:px-8 shrink-0">
        <div class="text-center sm:text-left text-xs font-bold text-slate-400 uppercase tracking-widest flex flex-col sm:flex-row justify-between items-center gap-2">
          <span>&copy; {{ new Date().getFullYear() }} Dinas Perhubungan Kab. Lombok Tengah.</span>
          <span class="text-slate-500 font-extrabold">Versi 2.0 Modern UI</span>
        </div>
      </footer>

    </div>

  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 5px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #cbd5e1;
  border-radius: 10px;
}
</style>
