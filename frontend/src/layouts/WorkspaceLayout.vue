<script setup lang="ts">
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import {
  BarChart3, ClipboardList, FileClock, Home, LandPlot, LogOut, Menu,
  Plus, ShieldCheck, Users, X, ChevronRight, Bell,
  PanelLeftClose, PanelLeftOpen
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

// ── Mobile sidebar toggle ──
const sidebarOpen = ref(false)

// ── Collapsed dock state (persisted) ──
const sidebarCollapsed = ref<boolean>(
  localStorage.getItem('sidebar-collapsed') === 'true'
)

// ── Resizable Sidebar State ──
const sidebarWidth = ref<number>(
  Number(localStorage.getItem('sidebar-width')) || 256
)
const isResizing = ref(false)

function startResize(e: MouseEvent) {
  isResizing.value = true
  document.addEventListener('mousemove', resize)
  document.addEventListener('mouseup', stopResize)
  document.body.style.userSelect = 'none' // Prevent text selection
}

function resize(e: MouseEvent) {
  if (isResizing.value) {
    let newWidth = e.clientX
    if (newWidth < 200) newWidth = 200
    if (newWidth > 400) newWidth = 400
    sidebarWidth.value = newWidth
  }
}

function stopResize() {
  isResizing.value = false
  localStorage.setItem('sidebar-width', String(sidebarWidth.value))
  document.removeEventListener('mousemove', resize)
  document.removeEventListener('mouseup', stopResize)
  document.body.style.userSelect = ''
}

watch(sidebarCollapsed, (val) => {
  localStorage.setItem('sidebar-collapsed', String(val))
})

// ── Notification dropdown ──
const notifOpen = ref(false)
const notifRef = ref<HTMLElement | null>(null)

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
      // Optimistic update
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
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside, true)
  fetchNotifications()
  pollInterval = setInterval(fetchNotifications, 30000) // Poll every 30s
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
      { label: 'Semua Laporan', to: '/officer', icon: ClipboardList },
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

// ── Dynamic breadcrumbs from route path ──
const breadcrumbs = computed(() => {
  const segments = route.path.split('/').filter(Boolean)
  const crumbs: { label: string; to: string }[] = [{ label: 'LaporJalan', to: '/' }]

  const labelMap: Record<string, string> = {
    admin: 'Admin',
    officer: 'Petugas',
    dashboard: 'Dashboard',
    reports: 'Laporan',
    analytics: 'Analitik',
    users: 'Pengguna',
    regions: 'Wilayah',
    audit: 'Audit',
    new: 'Buat Baru',
  }

  let path = ''
  for (const seg of segments) {
    path += `/${seg}`
    
    let targetPath = path
    if (path === '/reports') {
      targetPath = auth.user?.role === 'admin' ? '/admin' : (auth.user?.role === 'officer' ? '/officer' : '/dashboard')
    }

    crumbs.push({ label: labelMap[seg] || seg.charAt(0).toUpperCase() + seg.slice(1), to: targetPath })
  }

  // Override last crumb with route meta title if available
  if (route.meta.title && crumbs.length > 1) {
    crumbs[crumbs.length - 1].label = String(route.meta.title)
  }

  return crumbs
})

const pageTitle = computed(() => String(route.meta.title || 'Ruang Kerja'))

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

function toggleCollapse() {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

const userInitial = computed(() => auth.user?.fullName?.charAt(0).toUpperCase() ?? '?')
</script>

<template>
  <div 
    class="min-h-screen bg-slate-50 font-sans"
    :style="{ '--sidebar-width': sidebarCollapsed ? '64px' : `${sidebarWidth}px` }"
  >
    <!-- ═══ Mobile Sidebar Backdrop ═══ -->
    <Transition
      enter-active-class="transition-opacity duration-300"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-300"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="sidebarOpen"
        class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden"
        @click="sidebarOpen = false"
      />
    </Transition>

    <!-- ═══ Sidebar (Fixed Dock) ═══ -->
    <aside
      :class="[
        'fixed inset-y-0 left-0 z-50 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800/80',
        !isResizing ? 'transition-all duration-300 ease-in-out' : '',
        'w-72 lg:w-[var(--sidebar-width)] transform lg:translate-x-0',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full',
      ]"
    >
      <!-- Drag Handle for Resizing -->
      <div 
        v-if="!sidebarCollapsed"
        class="absolute top-0 right-0 w-1.5 h-full cursor-col-resize hover:bg-primary-500 transition-colors z-[60] hidden lg:block"
        @mousedown.prevent="startResize"
        @dblclick="sidebarWidth = 256"
      ></div>
      <!-- Logo Area -->
      <div
        class="h-16 flex items-center bg-slate-950/80 border-b border-slate-800/60 shrink-0 min-w-0 overflow-hidden"
        :class="sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-5 gap-3'"
      >
        <RouterLink to="/" class="transform hover:scale-105 transition-transform duration-200 min-w-0">
          <BrandLogo inverse :compact="sidebarCollapsed" />
        </RouterLink>
        <button
          class="lg:hidden text-slate-400 hover:text-white transition-colors"
          @click="sidebarOpen = false"
        >
          <X :size="22" />
        </button>
      </div>

      <!-- User Profile Section -->
      <div
        class="border-b border-slate-800/60 bg-slate-900/50 shrink-0 transition-all duration-300"
        :class="sidebarCollapsed ? 'p-3 flex justify-center' : 'p-5'"
      >
        <!-- Expanded profile -->
        <div v-if="!sidebarCollapsed" class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-primary-500/20 border-2 border-primary-500/30 flex items-center justify-center text-primary-300 font-bold text-sm shrink-0 overflow-hidden">
            <img v-if="auth.user?.avatarUrl" :src="auth.user.avatarUrl" alt="Avatar" class="w-full h-full object-cover" />
            <span v-else>{{ userInitial }}</span>
          </div>
          <div class="min-w-0 flex-1">
            <div class="font-bold text-white text-sm truncate leading-tight">{{ auth.user?.fullName }}</div>
            <div class="flex items-center gap-1.5 mt-1">
              <ShieldCheck :size="12" class="text-primary-400 shrink-0" />
              <span class="text-xs font-semibold text-primary-400 uppercase tracking-wider truncate">{{ roleLabel }}</span>
            </div>
          </div>
        </div>
        <!-- Collapsed profile: avatar only -->
        <div v-else class="group relative">
          <div class="w-9 h-9 rounded-full bg-primary-500/20 border-2 border-primary-500/30 flex items-center justify-center text-primary-300 font-bold text-xs cursor-default transition-transform duration-200 group-hover:scale-110 overflow-hidden">
            <img v-if="auth.user?.avatarUrl" :src="auth.user.avatarUrl" alt="Avatar" class="w-full h-full object-cover" />
            <span v-else>{{ userInitial }}</span>
          </div>
          <!-- Tooltip -->
          <div class="absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-lg shadow-xl whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none z-[60]">
            {{ auth.user?.fullName }}
            <div class="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-slate-800" />
          </div>
        </div>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 overflow-y-auto py-4 px-3 space-y-1 scrollbar-thin">
        <p v-if="!sidebarCollapsed" class="px-3 text-[0.65rem] font-semibold text-slate-500 uppercase tracking-widest mb-3">
          Menu Utama
        </p>
        <div v-else class="w-full h-px bg-slate-800/60 mb-3" />

        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="group relative flex items-center rounded-xl text-sm font-medium transition-all duration-200"
          :class="[
            sidebarCollapsed ? 'justify-center px-0 py-2.5' : 'gap-3 px-3 py-2.5',
            route.path === item.to
              ? 'bg-primary-600/10 text-primary-400 border-l-2 border-primary-500'
              : 'text-slate-400 hover:bg-slate-800/70 hover:text-white border-l-2 border-transparent',
          ]"
          @click="sidebarOpen = false"
        >
          <component
            :is="item.icon"
            :size="20"
            :class="[
              route.path === item.to ? 'text-primary-400' : 'text-slate-500 group-hover:text-slate-300',
              sidebarCollapsed ? 'transition-transform duration-200 group-hover:scale-110' : '',
            ]"
          />
          <!-- Label (expanded) -->
          <span v-if="!sidebarCollapsed">{{ item.label }}</span>
          <!-- Tooltip (collapsed) -->
          <div
            v-if="sidebarCollapsed"
            class="absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-lg shadow-xl whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none z-[60]"
          >
            {{ item.label }}
            <div class="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-slate-800" />
          </div>
        </RouterLink>
      </nav>

      <!-- Bottom Actions -->
      <div class="border-t border-slate-800/60 bg-slate-950/60 shrink-0" :class="sidebarCollapsed ? 'p-2 space-y-1' : 'p-3 space-y-1'">
        <!-- Portal link -->
        <RouterLink
          to="/"
          class="group relative flex items-center rounded-xl text-sm font-medium text-slate-400 hover:bg-slate-800/70 hover:text-white transition-all duration-200"
          :class="sidebarCollapsed ? 'justify-center py-2.5' : 'gap-3 px-3 py-2.5'"
        >
          <Home :size="18" class="text-slate-500 group-hover:text-slate-300 shrink-0" :class="sidebarCollapsed ? 'transition-transform duration-200 group-hover:scale-110' : ''" />
          <span v-if="!sidebarCollapsed">Kembali ke Portal</span>
          <div
            v-if="sidebarCollapsed"
            class="absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-lg shadow-xl whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none z-[60]"
          >
            Kembali ke Portal
            <div class="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-slate-800" />
          </div>
        </RouterLink>

        <!-- Logout -->
        <button
          type="button"
          @click="logout($event)"
          class="group relative w-full flex items-center rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all duration-200"
          :class="sidebarCollapsed ? 'justify-center py-2.5' : 'gap-3 px-3 py-2.5'"
        >
          <LogOut :size="18" class="text-red-500/70 group-hover:text-red-400 shrink-0" :class="sidebarCollapsed ? 'transition-transform duration-200 group-hover:scale-110' : ''" />
          <span v-if="!sidebarCollapsed">Keluar dari Sistem</span>
          <div
            v-if="sidebarCollapsed"
            class="absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-lg shadow-xl whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none z-[60]"
          >
            Keluar dari Sistem
            <div class="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-slate-800" />
          </div>
        </button>

        <!-- Divider -->
        <div class="h-px bg-slate-800/60 !my-2" />

        <!-- Collapse toggle button (desktop only) -->
        <button
          type="button"
          @click="toggleCollapse"
          class="hidden lg:flex group relative w-full items-center rounded-xl text-sm font-medium text-slate-500 hover:bg-slate-800/70 hover:text-slate-300 transition-all duration-200"
          :class="sidebarCollapsed ? 'justify-center py-2.5' : 'gap-3 px-3 py-2.5'"
        >
          <PanelLeftOpen v-if="sidebarCollapsed" :size="18" class="transition-transform duration-200 group-hover:scale-110" />
          <PanelLeftClose v-else :size="18" />
          <span v-if="!sidebarCollapsed" class="text-xs">Tutup Sidebar</span>
          <div
            v-if="sidebarCollapsed"
            class="absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-lg shadow-xl whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none z-[60]"
          >
            Buka Sidebar
            <div class="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-slate-800" />
          </div>
        </button>
      </div>
    </aside>

    <!-- ═══ Main Content Wrapper ═══ -->
    <div
      class="flex flex-col min-h-screen lg:ml-[var(--sidebar-width)]"
      :class="!isResizing ? 'transition-[margin-left] duration-300 ease-in-out' : ''"
    >
      <!-- Topbar -->
      <header class="sticky top-0 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 flex items-center justify-between px-4 sm:px-6 lg:px-8 shrink-0 z-30">
        <!-- Left: hamburger + breadcrumbs -->
        <div class="flex items-center gap-4 min-w-0">
          <button
            class="lg:hidden text-slate-500 hover:text-slate-700 transition-colors"
            @click="sidebarOpen = true"
          >
            <Menu :size="22" />
          </button>

          <!-- Dynamic Breadcrumbs (desktop) -->
          <nav class="hidden sm:flex items-center gap-1.5 text-sm min-w-0">
            <template v-for="(crumb, i) in breadcrumbs" :key="crumb.to">
              <ChevronRight v-if="i > 0" :size="14" class="text-slate-300 shrink-0" />
              <RouterLink
                v-if="i < breadcrumbs.length - 1"
                :to="crumb.to"
                class="text-slate-500 hover:text-primary-600 transition-colors truncate"
              >
                {{ crumb.label }}
              </RouterLink>
              <span v-else class="text-slate-900 font-bold truncate">
                {{ crumb.label }}
              </span>
            </template>
          </nav>

          <!-- Mobile title -->
          <strong class="sm:hidden text-slate-900 font-bold truncate text-sm">{{ pageTitle }}</strong>
        </div>

        <!-- Right: notification + user -->
        <div class="flex items-center gap-5 shrink-0">
          <!-- Notification Bell -->
          <div ref="notifRef" class="relative">
            <button
              class="text-slate-400 hover:text-primary-600 transition-colors relative p-1"
              @click.stop="notifOpen = !notifOpen"
            >
              <Bell :size="20" />
              <span
                v-if="unreadCount > 0"
                class="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center bg-red-500 text-white text-[10px] font-bold rounded-full border-2 border-white px-1"
              >
                {{ unreadCount }}
              </span>
            </button>

            <!-- Notification Dropdown -->
            <Transition
              enter-active-class="transition-all duration-200 ease-out"
              enter-from-class="opacity-0 -translate-y-1 scale-95"
              enter-to-class="opacity-100 translate-y-0 scale-100"
              leave-active-class="transition-all duration-150 ease-in"
              leave-from-class="opacity-100 translate-y-0 scale-100"
              leave-to-class="opacity-0 -translate-y-1 scale-95"
            >
              <div
                v-if="notifOpen"
                class="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200/80 overflow-hidden z-50"
              >
                <div class="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                  <h3 class="text-sm font-bold text-slate-900">Notifikasi</h3>
                  <div class="flex items-center gap-2">
                    <span v-if="unreadCount > 0" class="text-[10px] font-bold text-primary-600 bg-primary-50 px-2 py-0.5 rounded-md border border-primary-100">
                      {{ unreadCount }} Baru
                    </span>
                    <button v-if="unreadCount > 0" @click="markAllRead" class="text-[10px] font-bold text-slate-500 hover:text-slate-800 transition-colors uppercase tracking-widest px-2 py-1 bg-slate-50 rounded-md border border-slate-200">
                      Tandai Dibaca
                    </button>
                  </div>
                </div>
                <div class="max-h-[350px] overflow-y-auto divide-y divide-slate-100 custom-scrollbar">
                  <div v-if="!notifications.length" class="py-8 text-center text-slate-400 text-sm">
                    Belum ada notifikasi
                  </div>
                  <div
                    v-for="notif in notifications"
                    :key="notif.id"
                    @click="markReadAndNavigate(notif)"
                    class="px-4 py-4 hover:bg-slate-50 transition-colors cursor-pointer flex items-start gap-3 group"
                    :class="!notif.isRead ? 'bg-primary-50/30' : ''"
                  >
                    <div
                      class="w-2 h-2 rounded-full mt-1.5 shrink-0 transition-colors"
                      :class="!notif.isRead ? 'bg-primary-500 shadow-[0_0_8px_rgba(20,184,166,0.5)]' : 'bg-slate-200'"
                    />
                    <div class="min-w-0 flex-1">
                      <strong class="block text-xs font-bold text-slate-900 mb-0.5 group-hover:text-primary-600 transition-colors line-clamp-1">{{ notif.title }}</strong>
                      <p class="text-sm text-slate-600 leading-snug line-clamp-2" :class="!notif.isRead ? 'font-medium' : ''">
                        {{ notif.message }}
                      </p>
                      <p class="text-xs text-slate-400 mt-1.5 flex items-center gap-1 font-medium">
                        <FileClock :size="10" />
                        {{ new Date(notif.createdAt).toLocaleDateString('id-ID', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' }) }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Transition>
          </div>

          <div class="h-8 w-px bg-slate-200" />

          <!-- User info -->
          <RouterLink to="/profile" class="flex items-center gap-3 group hover:bg-slate-100 p-1.5 rounded-xl transition-colors cursor-pointer">
            <div class="text-right hidden sm:block">
              <div class="text-sm font-bold text-slate-900 leading-tight group-hover:text-primary-600 transition-colors">{{ auth.user?.fullName }}</div>
              <div class="text-xs text-slate-500">{{ roleLabel }}</div>
            </div>
            <div class="w-10 h-10 rounded-full bg-primary-100 border-2 border-primary-200 flex items-center justify-center text-primary-700 font-bold text-sm shadow-sm overflow-hidden">
              <img v-if="auth.user?.avatarUrl" :src="auth.user.avatarUrl" alt="Avatar" class="w-full h-full object-cover" />
              <span v-else>{{ userInitial }}</span>
            </div>
          </RouterLink>
        </div>
      </header>

      <!-- Page Content -->
      <main class="flex-1 bg-slate-50/50 p-4 sm:p-6 lg:p-8">
        <div class="max-w-7xl mx-auto">
          <RouterView />
        </div>
      </main>
    </div>
  </div>
</template>
