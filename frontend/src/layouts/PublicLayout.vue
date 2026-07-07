<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import {
  ChevronRight,
  Facebook,
  Home,
  Instagram,
  LogOut,
  Mail,
  MapPin,
  MapPinned,
  Phone,
  Clock,
  Plus,
  Search,
  ShieldCheck,
  UserRound,
  Youtube,
} from 'lucide-vue-next'
import Button from 'primevue/button'
import BrandLogo from '../components/BrandLogo.vue'
import { useAuthStore } from '../stores/auth'
import { useConfirm } from 'primevue/useconfirm'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const confirm = useConfirm()

const scrolled = ref(false)

const dashboardPath = computed(() => {
  if (auth.user?.role === 'admin') return '/admin'
  if (auth.user?.role === 'officer') return '/officer'
  return '/dashboard'
})

// --- Scroll detection ---
function onScroll() {
  scrolled.value = window.scrollY > 100
}

onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onUnmounted(() => window.removeEventListener('scroll', onScroll))

// --- Tubelight nav links ---
interface NavLink {
  label: string
  to: string
  exact?: boolean
}

const navLinks: NavLink[] = [
  { label: 'Beranda', to: '/', exact: true },
  { label: 'Peta Laporan', to: '/#peta' },
  { label: 'Alur Layanan', to: '/#alur' },
]

function isActiveLink(link: NavLink): boolean {
  if (link.exact) return route.path === link.to
  if (link.to.includes('#')) {
    return route.fullPath === link.to || route.hash === link.to.split('#')[1]
  }
  return route.path.startsWith(link.to)
}

// --- Mobile bottom nav ---
interface MobileTab {
  label: string
  to: string
  icon: string
  elevated?: boolean
}

const mobileTabs: MobileTab[] = [
  { label: 'Home', to: '/', icon: 'home' },
  { label: 'Peta', to: '/#peta', icon: 'map' },
  { label: 'Lapor', to: '/reports/new', icon: 'plus', elevated: true },
  { label: 'Track', to: '/dashboard', icon: 'search' },
  { label: 'Profil', to: '/login', icon: 'user' },
]

function getMobileTabRoute(tab: MobileTab): string {
  if (tab.icon === 'user') {
    return auth.isAuthenticated ? dashboardPath.value : '/login'
  }
  if (tab.icon === 'search') {
    return auth.isAuthenticated ? '/dashboard' : '/login'
  }
  return tab.to
}

function isMobileTabActive(tab: MobileTab): boolean {
  const target = getMobileTabRoute(tab)
  if (tab.icon === 'home') return route.path === '/' && !route.hash
  if (target.includes('#')) return route.fullPath === target
  return route.path === target
}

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
</script>

<template>
  <div class="min-h-screen flex flex-col bg-slate-50 font-sans text-slate-800">
    <!-- ═══════════════════════════════════════════════
         TOP INFO BAR
    ═══════════════════════════════════════════════ -->
    <div class="bg-primary-950 text-slate-400 text-xs py-2 hidden md:block">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
        <div class="flex items-center gap-5">
          <a href="#" class="hover:text-white transition-colors duration-200 flex items-center gap-1.5">
            <Facebook :size="13" /> Facebook
          </a>
          <a href="#" class="hover:text-white transition-colors duration-200 flex items-center gap-1.5">
            <Instagram :size="13" /> Instagram
          </a>
          <a href="#" class="hover:text-white transition-colors duration-200 flex items-center gap-1.5">
            <Youtube :size="13" /> Youtube
          </a>
        </div>
        <div class="flex items-center gap-5 font-medium tracking-wide">
          <RouterLink to="/#faq" class="hover:text-white transition-colors duration-200">FAQS</RouterLink>
          <RouterLink to="/#kontak" class="hover:text-white transition-colors duration-200">KONTAK</RouterLink>
          <span class="flex items-center gap-1.5 text-primary-400 font-semibold">
            <ShieldCheck :size="13" /> Platform Partisipasi Independen
          </span>
        </div>
      </div>
    </div>

    <!-- ═══════════════════════════════════════════════
         MAIN HEADER (Desktop)
    ═══════════════════════════════════════════════ -->
    <header class="bg-white py-6 hidden lg:block border-b border-slate-100">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
        <RouterLink to="/" aria-label="Beranda LaporJalan" class="transform hover:scale-[1.03] transition-transform duration-200">
          <BrandLogo />
        </RouterLink>
        <div class="flex gap-8">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-primary-50 flex items-center justify-center text-primary-600">
              <Phone :size="20" />
            </div>
            <div>
              <p class="text-xs text-slate-500 font-semibold uppercase tracking-wider">Telepon</p>
              <p class="font-bold text-slate-800">(0370) 123456</p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-primary-50 flex items-center justify-center text-primary-600">
              <Mail :size="20" />
            </div>
            <div>
              <p class="text-xs text-slate-500 font-semibold uppercase tracking-wider">Email</p>
              <p class="font-bold text-slate-800">layanan@laporjalan.id</p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-primary-50 flex items-center justify-center text-primary-600">
              <Clock :size="20" />
            </div>
            <div>
              <p class="text-xs text-slate-500 font-semibold uppercase tracking-wider">Jam Layanan</p>
              <p class="font-bold text-slate-800">08:00 - 16:00 WITA</p>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- ═══════════════════════════════════════════════
         STICKY NAVBAR  —  Tubelight Effect
    ═══════════════════════════════════════════════ -->
    <nav
      class="sticky top-0 z-50 backdrop-blur-md border-b transition-all duration-300"
      :class="scrolled
        ? 'bg-white/95 shadow-lg border-slate-200/80'
        : 'bg-white/80 border-slate-200/50'"
    >
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <!-- Mobile: Brand logo -->
          <div class="flex items-center lg:hidden">
            <RouterLink to="/" aria-label="Beranda LaporJalan">
              <BrandLogo />
            </RouterLink>
          </div>

          <!-- Desktop: Nav links with tubelight -->
          <div class="hidden lg:flex items-center space-x-1">
            <RouterLink
              v-for="link in navLinks"
              :key="link.to"
              :to="link.to"
              class="relative px-4 py-5 text-sm font-semibold uppercase tracking-wide transition-colors duration-200"
              :class="isActiveLink(link) ? 'text-primary-600' : 'text-slate-600 hover:text-primary-600'"
            >
              {{ link.label }}
              <!-- Tubelight glow indicator -->
              <span
                v-if="isActiveLink(link)"
                class="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-primary-500 shadow-[0_0_8px_rgba(20,184,166,0.6)] transition-all duration-300"
              />
            </RouterLink>

            <!-- Create report link (always highlighted) -->
            <RouterLink
              to="/reports/new"
              class="relative px-4 py-5 text-sm font-bold uppercase tracking-wide text-primary-600 hover:text-primary-700 flex items-center gap-1 transition-colors duration-200"
            >
              <Plus :size="16" /> Buat Laporan
              <span
                v-if="route.path === '/reports/new'"
                class="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-primary-500 shadow-[0_0_8px_rgba(20,184,166,0.6)] transition-all duration-300"
              />
            </RouterLink>
          </div>

          <!-- Desktop: Right side actions -->
          <div class="hidden lg:flex items-center space-x-4">

            <template v-if="auth.isAuthenticated">
              <RouterLink
                :to="dashboardPath"
                class="flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-primary-600 transition-colors duration-200"
              >
                <div class="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 overflow-hidden shrink-0">
                  <img v-if="auth.user?.avatarUrl" :src="auth.user.avatarUrl" alt="Avatar" class="w-full h-full object-cover" />
                  <UserRound v-else :size="16" />
                </div>
                {{ auth.user?.fullName }}
              </RouterLink>
              <button
                @click="logout($event)"
                class="p-2 text-slate-400 hover:text-red-500 transition-colors duration-200 rounded-full hover:bg-red-50"
                aria-label="Keluar"
              >
                <LogOut :size="18" />
              </button>
            </template>
            <template v-else>
              <RouterLink to="/login" class="text-sm font-semibold text-slate-600 hover:text-primary-600 transition-colors duration-200 px-3 py-2">
                Masuk
              </RouterLink>
              <RouterLink to="/register">
                <Button label="Daftar Area" size="small" class="rounded-full shadow-md hover:shadow-lg transition-shadow" />
              </RouterLink>
            </template>
          </div>

          <!-- Mobile: Auth quick action (visible on navbar) -->
          <div class="flex items-center gap-2 lg:hidden">
            <template v-if="auth.isAuthenticated">
              <RouterLink
                :to="dashboardPath"
                class="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 overflow-hidden"
              >
                <img v-if="auth.user?.avatarUrl" :src="auth.user.avatarUrl" alt="Avatar" class="w-full h-full object-cover" />
                <UserRound v-else :size="16" />
              </RouterLink>
            </template>
            <template v-else>
              <RouterLink to="/login" class="text-sm font-semibold text-primary-600 px-3 py-1.5 rounded-full border border-primary-200 hover:bg-primary-50 transition-colors duration-200">
                Masuk
              </RouterLink>
            </template>
          </div>
        </div>
      </div>
    </nav>

    <!-- ═══════════════════════════════════════════════
         MAIN CONTENT
    ═══════════════════════════════════════════════ -->
    <main class="flex-grow pb-20 lg:pb-0">
      <RouterView />
    </main>

    <!-- ═══════════════════════════════════════════════
         FOOTER  —  4-Column, API-Ready
    ═══════════════════════════════════════════════ -->
    <footer id="kontak" class="bg-slate-900 text-slate-300 relative hidden lg:block">
      <!-- Gradient top border -->
      <div class="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary-500/60 to-transparent" />

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          <!-- Col 1: Brand -->
          <div class="space-y-5">
            <BrandLogo inverse class="opacity-90" />
            <p class="text-sm leading-relaxed text-slate-400">
              Wadah transparan bagi warga Kabupaten Lombok Tengah untuk melaporkan dan memantau penanganan infrastruktur jalan serta fasilitas publik lainnya.
            </p>
            <div class="flex gap-3 pt-1">
              <a href="#" class="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 hover:bg-primary-600 hover:text-white transition-colors duration-200">
                <Facebook :size="16" />
              </a>
              <a href="#" class="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 hover:bg-pink-600 hover:text-white transition-colors duration-200">
                <Instagram :size="16" />
              </a>
              <a href="#" class="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 hover:bg-red-600 hover:text-white transition-colors duration-200">
                <Youtube :size="16" />
              </a>
            </div>
          </div>

          <!-- Col 2: Navigation -->
          <div class="space-y-5">
            <h3 class="text-sm font-bold text-white uppercase tracking-wider">Navigasi</h3>
            <ul class="space-y-3">
              <li>
                <RouterLink to="/" class="text-sm text-slate-400 hover:text-white transition-colors duration-200 flex items-center gap-2">
                  <ChevronRight :size="14" class="text-primary-500" /> Beranda
                </RouterLink>
              </li>
              <li>
                <RouterLink to="/#peta" class="text-sm text-slate-400 hover:text-white transition-colors duration-200 flex items-center gap-2">
                  <ChevronRight :size="14" class="text-primary-500" /> Peta Laporan
                </RouterLink>
              </li>
              <li>
                <RouterLink to="/#alur" class="text-sm text-slate-400 hover:text-white transition-colors duration-200 flex items-center gap-2">
                  <ChevronRight :size="14" class="text-primary-500" /> Alur Layanan
                </RouterLink>
              </li>
              <li>
                <RouterLink to="/reports/new" class="text-sm text-slate-400 hover:text-white transition-colors duration-200 flex items-center gap-2">
                  <ChevronRight :size="14" class="text-primary-500" /> Buat Laporan
                </RouterLink>
              </li>
              <li>
                <RouterLink to="/#faq" class="text-sm text-slate-400 hover:text-white transition-colors duration-200 flex items-center gap-2">
                  <ChevronRight :size="14" class="text-primary-500" /> FAQ
                </RouterLink>
              </li>
            </ul>
          </div>

          <!-- Col 3: Contact -->
          <div class="space-y-5">
            <h3 class="text-sm font-bold text-white uppercase tracking-wider">Kontak</h3>
            <ul class="space-y-4">
              <li class="flex items-start gap-3">
                <Phone :size="16" class="text-primary-500 mt-0.5 shrink-0" />
                <div>
                  <p class="text-sm text-slate-400">(0370) 123456</p>
                </div>
              </li>
              <li class="flex items-start gap-3">
                <Mail :size="16" class="text-primary-500 mt-0.5 shrink-0" />
                <div>
                  <p class="text-sm text-slate-400">layanan@laporjalan.id</p>
                </div>
              </li>
              <li class="flex items-start gap-3">
                <MapPin :size="16" class="text-primary-500 mt-0.5 shrink-0" />
                <div>
                  <p class="text-sm text-slate-400">Lombok Tengah, Nusa Tenggara Barat</p>
                </div>
              </li>
              <li class="flex items-start gap-3">
                <Clock :size="16" class="text-primary-500 mt-0.5 shrink-0" />
                <div>
                  <p class="text-sm text-slate-400">Senin–Jumat, 08:00–16:00 WITA</p>
                </div>
              </li>
            </ul>
          </div>

          <!-- Col 4: Legal -->
          <div class="space-y-5">
            <h3 class="text-sm font-bold text-white uppercase tracking-wider">Legal</h3>
            <ul class="space-y-3">
              <li>
                <a href="#" class="text-sm text-slate-400 hover:text-white transition-colors duration-200 flex items-center gap-2">
                  <ChevronRight :size="14" class="text-primary-500" /> Kebijakan Privasi
                </a>
              </li>
              <li>
                <a href="#" class="text-sm text-slate-400 hover:text-white transition-colors duration-200 flex items-center gap-2">
                  <ChevronRight :size="14" class="text-primary-500" /> Syarat & Ketentuan
                </a>
              </li>
              <li>
                <a href="#" class="text-sm text-slate-400 hover:text-white transition-colors duration-200 flex items-center gap-2">
                  <ChevronRight :size="14" class="text-primary-500" /> Disclaimer
                </a>
              </li>
            </ul>
            <div class="pt-2">
              <p class="text-xs text-slate-500 leading-relaxed">
                Platform ini bersifat independen dan tidak terafiliasi resmi dengan pemerintah daerah.
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Copyright bar -->
      <div class="bg-slate-950 py-5">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <p>&copy; {{ new Date().getFullYear() }} LaporJalan. Platform civic tech independen.</p>
          <div class="flex gap-5">
            <a href="#" class="hover:text-slate-300 transition-colors duration-200">Kebijakan Privasi</a>
            <a href="#" class="hover:text-slate-300 transition-colors duration-200">Syarat Ketentuan</a>
          </div>
        </div>
      </div>
    </footer>

    <!-- ═══════════════════════════════════════════════
         MOBILE BOTTOM NAV BAR
    ═══════════════════════════════════════════════ -->
    <nav class="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t border-slate-200 z-50 px-4 py-2 lg:hidden pb-[env(safe-area-inset-bottom,8px)]">
      <div class="flex items-end justify-around max-w-md mx-auto">
        <template v-for="tab in mobileTabs" :key="tab.icon">
          <!-- Elevated center button (Lapor) -->
          <RouterLink
            v-if="tab.elevated"
            :to="getMobileTabRoute(tab)"
            class="flex flex-col items-center -mt-5"
          >
            <div
              class="w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all duration-200"
              :class="isMobileTabActive(tab)
                ? 'bg-primary-700 shadow-primary-500/40'
                : 'bg-primary-600 shadow-primary-500/30 hover:bg-primary-700'"
            >
              <Plus :size="26" class="text-white" />
            </div>
            <span class="text-[10px] font-semibold mt-1" :class="isMobileTabActive(tab) ? 'text-primary-600' : 'text-slate-400'">
              {{ tab.label }}
            </span>
          </RouterLink>

          <!-- Normal tabs -->
          <RouterLink
            v-else
            :to="getMobileTabRoute(tab)"
            class="flex flex-col items-center py-1 px-3 transition-colors duration-200"
          >
            <!-- Home icon -->
            <Home
              v-if="tab.icon === 'home'"
              :size="22"
              :class="isMobileTabActive(tab) ? 'text-primary-600' : 'text-slate-400'"
              :fill="isMobileTabActive(tab) ? 'currentColor' : 'none'"
            />
            <!-- Map icon -->
            <MapPinned
              v-else-if="tab.icon === 'map'"
              :size="22"
              :class="isMobileTabActive(tab) ? 'text-primary-600' : 'text-slate-400'"
              :fill="isMobileTabActive(tab) ? 'currentColor' : 'none'"
            />
            <!-- Search icon -->
            <Search
              v-else-if="tab.icon === 'search'"
              :size="22"
              :class="isMobileTabActive(tab) ? 'text-primary-600' : 'text-slate-400'"
            />
            <!-- User icon -->
            <UserRound
              v-else-if="tab.icon === 'user'"
              :size="22"
              :class="isMobileTabActive(tab) ? 'text-primary-600' : 'text-slate-400'"
              :fill="isMobileTabActive(tab) ? 'currentColor' : 'none'"
            />

            <span
              class="text-[10px] font-semibold mt-1"
              :class="isMobileTabActive(tab) ? 'text-primary-600' : 'text-slate-400'"
            >
              {{ tab.label }}
            </span>
          </RouterLink>
        </template>
      </div>
    </nav>
  </div>
</template>
