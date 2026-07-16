<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import {
  Facebook,
  Instagram,
  Youtube,
  LogOut,
  UserRound,
  Phone,
  Mail,
  Clock,
  Home,
  FileText,
  MapPinned,
  Plus
} from 'lucide-vue-next'
import BrandLogo from '../components/BrandLogo.vue'
import { useAuthStore } from '../stores/auth'
import { useConfirm } from 'primevue/useconfirm'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const confirm = useConfirm()

const dashboardPath = computed(() => {
  if (auth.user?.role === 'admin') return '/admin'
  if (auth.user?.role === 'officer') return '/officer'
  return '/dashboard'
})

// --- Nav links ---
interface NavLink {
  label: string
  to: string
  exact?: boolean
}

const navLinks: NavLink[] = [
  { label: 'COBA LAPOR', to: '/reports/new' },
  { label: 'BERANDA', to: '/', exact: true },
  { label: 'PETA LAPORAN', to: '/peta-laporan' },
  { label: 'FEED PUBLIK', to: '/laporan-publik' },
  { label: 'PANDUAN', to: '/panduan' },
]

function isActiveLink(link: NavLink): boolean {
  if (link.exact) return route.path === link.to
  return route.path.startsWith(link.to) && link.to !== '/'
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
  { label: 'Feed', to: '/laporan-publik', icon: 'file' },
  { label: 'Lapor', to: '/reports/new', icon: 'plus', elevated: true },
  { label: 'Peta', to: '/peta-laporan', icon: 'map' },
  { label: 'Profil', to: '/login', icon: 'user' },
]

function getMobileTabRoute(tab: MobileTab): string {
  if (tab.icon === 'user') {
    return auth.isAuthenticated ? dashboardPath.value : '/login'
  }
  return tab.to
}

function isMobileTabActive(tab: MobileTab): boolean {
  const target = getMobileTabRoute(tab)
  if (tab.icon === 'home') return route.path === '/'
  return route.path === target
}

function logout(event: Event) {
  confirm.require({
    group: 'logout',
    target: event.currentTarget as HTMLElement,
    message: 'Apakah Anda yakin ingin keluar dari sistem?',
    icon: 'pi pi-exclamation-triangle',
    accept: async () => {
      await auth.logout()
      await router.push('/')
    }
  })
}
</script>

<template>
  <div class="min-h-screen flex flex-col bg-white font-sans text-slate-800">
    
    <!-- ═══════════════════════════════════════════════
         ROW 1: TOP INFO BAR (Classic Government Style)
    ═══════════════════════════════════════════════ -->
    <div class="bg-white border-b border-slate-200 text-slate-500 text-xs py-1.5 hidden lg:block">
      <div class="max-w-7xl mx-auto px-4 flex justify-between items-center">
        <div class="flex items-center gap-4">
          <a href="#" class="hover:text-blue-700 transition-colors flex items-center gap-1.5"><Facebook :size="14" /></a>
          <a href="#" class="hover:text-blue-700 transition-colors flex items-center gap-1.5"><Youtube :size="14" /></a>
          <a href="#" class="hover:text-blue-700 transition-colors flex items-center gap-1.5"><Instagram :size="14" /></a>
        </div>
        <div class="flex items-center gap-6 font-bold tracking-wide">
          <RouterLink to="/panduan" class="hover:text-blue-700 transition-colors">FAQS</RouterLink>
          <RouterLink to="/kontak" class="hover:text-blue-700 transition-colors">KONTAK</RouterLink>
        </div>
      </div>
    </div>

    <!-- ═══════════════════════════════════════════════
         ROW 2: MAIN HEADER (Logo & Contact Info)
    ═══════════════════════════════════════════════ -->
    <header class="bg-white py-4 hidden lg:block border-b border-slate-100">
      <div class="max-w-7xl mx-auto px-4 flex justify-between items-center">
        
        <!-- Logo -->
        <RouterLink to="/" class="shrink-0 block">
          <BrandLogo />
        </RouterLink>
        
        <!-- Contact Information Blocks -->
        <div class="flex items-center divide-x divide-slate-200">
          <div class="flex items-center gap-3 px-6">
            <Phone :size="28" stroke-width="1.5" class="text-slate-700" />
            <div>
              <p class="text-[10px] text-slate-500 font-bold tracking-wider">TELP</p>
              <p class="font-bold text-slate-800 text-sm">(0370) 123456</p>
            </div>
          </div>
          <div class="flex items-center gap-3 px-6">
            <Mail :size="28" stroke-width="1.5" class="text-slate-700" />
            <div>
              <p class="text-[10px] text-slate-500 font-bold tracking-wider">EMAIL</p>
              <p class="font-bold text-slate-800 text-sm uppercase">layanan@dishub.lomboktengahkab.go.id</p>
            </div>
          </div>
          <div class="flex items-center gap-3 pl-6">
            <Clock :size="28" stroke-width="1.5" class="text-slate-700" />
            <div>
              <p class="text-[10px] text-slate-500 font-bold tracking-wider">JAM KERJA</p>
              <p class="font-bold text-slate-800 text-sm uppercase">07.30 S/D 16.00 WITA</p>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- ═══════════════════════════════════════════════
         ROW 3: MENU BAR
    ═══════════════════════════════════════════════ -->
    <nav class="bg-white border-b-4 border-blue-900 sticky top-0 z-50 shadow-sm">
      <div class="max-w-7xl mx-auto px-4">
        <div class="flex justify-between items-center min-h-[56px] lg:h-14 py-2 lg:py-0">
          
          <!-- Mobile Brand (Visible only on small screens) -->
          <div class="flex items-center lg:hidden">
            <RouterLink to="/">
              <BrandLogo />
            </RouterLink>
          </div>

          <!-- Desktop Navigation -->
          <div class="hidden lg:flex items-center gap-8 text-sm font-bold tracking-wide text-slate-700">
            <RouterLink
              v-for="link in navLinks"
              :key="link.to"
              :to="link.to"
              class="py-4 hover:text-blue-700 transition-colors border-b-4 border-transparent hover:border-blue-700"
              :class="{'text-blue-800 border-blue-800': isActiveLink(link)}"
            >
              {{ link.label }}
            </RouterLink>
          </div>

          <!-- Authentication Menu -->
          <div class="hidden lg:flex items-center">
            <template v-if="auth.isAuthenticated">
              <RouterLink
                :to="dashboardPath"
                class="flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-blue-700"
              >
                <div class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-blue-800 overflow-hidden shrink-0 border border-slate-300">
                  <img v-if="auth.user?.avatarUrl" :src="auth.user.avatarUrl" alt="Avatar" class="w-full h-full object-cover" />
                  <UserRound v-else :size="16" />
                </div>
                {{ auth.user?.fullName }}
              </RouterLink>
              <button
                @click="logout($event)"
                class="ml-4 p-2 text-slate-400 hover:text-red-600 transition-colors"
                title="Keluar"
              >
                <LogOut :size="20" />
              </button>
            </template>
            <template v-else>
              <RouterLink to="/login" class="text-sm font-bold text-slate-700 hover:text-blue-700 uppercase tracking-wide">
                MASUK / PROFIL
              </RouterLink>
            </template>
          </div>
        </div>
      </div>
    </nav>

    <!-- ═══════════════════════════════════════════════
         MAIN CONTENT
    ═══════════════════════════════════════════════ -->
    <main class="flex-grow pb-20 lg:pb-0 bg-slate-50">
      <RouterView />
    </main>

    <!-- ═══════════════════════════════════════════════
         CLASSIC FOOTER
    ═══════════════════════════════════════════════ -->
    <footer class="bg-slate-900 text-slate-300 hidden lg:block">
      <div class="max-w-7xl mx-auto px-4 py-12">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <BrandLogo inverse class="mb-6 opacity-90" />
            <p class="text-sm leading-relaxed text-slate-400">
              Layanan aduan masyarakat terpadu untuk penanganan infrastruktur, perlengkapan jalan, dan fasilitas publik di bawah naungan Dinas Perhubungan Kabupaten Lombok Tengah.
            </p>
          </div>
          <div>
            <h3 class="text-white font-bold uppercase tracking-wider mb-4 border-b border-slate-700 pb-2">Kontak Kami</h3>
            <ul class="space-y-3 text-sm text-slate-400">
              <li>Dinas Perhubungan Kabupaten Lombok Tengah</li>
              <li>Jl. Raya Praya - Kopang, Lombok Tengah, NTB</li>
              <li>Telepon: (0370) 123456</li>
              <li>Email: layanan@dishub.lomboktengahkab.go.id</li>
            </ul>
          </div>
          <div>
            <h3 class="text-white font-bold uppercase tracking-wider mb-4 border-b border-slate-700 pb-2">Tautan Cepat</h3>
            <ul class="space-y-3 text-sm text-slate-400 flex flex-col">
              <RouterLink to="/reports/new" class="hover:text-white w-fit">Buat Laporan Baru</RouterLink>
              <RouterLink to="/peta-laporan" class="hover:text-white w-fit">Lihat Peta Laporan</RouterLink>
              <RouterLink to="/laporan-publik" class="hover:text-white w-fit">Feed Laporan Publik</RouterLink>
            </ul>
          </div>
        </div>
      </div>
      <div class="bg-black py-4 border-t border-slate-800 text-center text-xs text-slate-500">
        &copy; {{ new Date().getFullYear() }} Pemerintah Kabupaten Lombok Tengah. Hak Cipta Dilindungi Undang-Undang.
      </div>
    </footer>

    <!-- ═══════════════════════════════════════════════
         MOBILE BOTTOM NAV (Utility Focus)
    ═══════════════════════════════════════════════ -->
    <nav class="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-50 px-2 py-2 lg:hidden pb-[env(safe-area-inset-bottom,8px)]">
      <div class="flex items-end justify-around max-w-md mx-auto">
        <template v-for="tab in mobileTabs" :key="tab.icon">
          <!-- Elevated Lapor button -->
          <RouterLink
            v-if="tab.elevated"
            :to="getMobileTabRoute(tab)"
            class="flex flex-col items-center -mt-5"
          >
            <div class="w-14 h-14 rounded-full bg-blue-800 flex items-center justify-center text-white border-4 border-white shadow-md">
              <Plus :size="28" />
            </div>
            <span class="text-[10px] font-bold mt-1 text-slate-700">{{ tab.label }}</span>
          </RouterLink>

          <!-- Normal tabs -->
          <RouterLink
            v-else
            :to="getMobileTabRoute(tab)"
            class="flex flex-col items-center py-1 px-3"
          >
            <Home v-if="tab.icon === 'home'" :size="24" :class="isMobileTabActive(tab) ? 'text-blue-800' : 'text-slate-400'" />
            <FileText v-else-if="tab.icon === 'file'" :size="24" :class="isMobileTabActive(tab) ? 'text-blue-800' : 'text-slate-400'" />
            <MapPinned v-else-if="tab.icon === 'map'" :size="24" :class="isMobileTabActive(tab) ? 'text-blue-800' : 'text-slate-400'" />
            <UserRound v-else-if="tab.icon === 'user'" :size="24" :class="isMobileTabActive(tab) ? 'text-blue-800' : 'text-slate-400'" />
            
            <span class="text-[10px] font-bold mt-1" :class="isMobileTabActive(tab) ? 'text-blue-800' : 'text-slate-500'">
              {{ tab.label }}
            </span>
          </RouterLink>
        </template>
      </div>
    </nav>

  </div>
</template>
