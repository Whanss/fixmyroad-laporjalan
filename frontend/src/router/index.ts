import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import PublicLayout from '../layouts/PublicLayout.vue'
import WorkspaceLayout from '../layouts/WorkspaceLayout.vue'
import type { UserRole } from '../types'

const HomePage = () => import('../pages/HomePage.vue')
const LoginPage = () => import('../pages/LoginPage.vue')
const RegisterPage = () => import('../pages/RegisterPage.vue')
const ForgotPasswordPage = () => import('../pages/ForgotPasswordPage.vue')
const ResetPasswordPage = () => import('../pages/ResetPasswordPage.vue')
const NewReportPage = () => import('../pages/NewReportPage.vue')
const EditReportPage = () => import('../pages/EditReportPage.vue')
const ReporterDashboard = () => import('../pages/ReporterDashboard.vue')
const OfficerDashboard = () => import('../pages/OfficerDashboard.vue')
const ReportDetailPage = () => import('../pages/ReportDetailPage.vue')
const AnalyticsPage = () => import('../pages/AnalyticsPage.vue')
const AdminDashboard = () => import('../pages/AdminDashboard.vue')
const AdminUsersPage = () => import('../pages/AdminUsersPage.vue')
const AdminRegionsPage = () => import('../pages/AdminRegionsPage.vue')
const AdminAuditPage = () => import('../pages/AdminAuditPage.vue')
const NotFoundPage = () => import('../pages/NotFoundPage.vue')
const ProfilePage = () => import('../pages/ProfilePage.vue')
const MapPage = () => import('../pages/MapPage.vue')
const PublicReportsPage = () => import('../pages/PublicReportsPage.vue')
const HelpPage = () => import('../pages/HelpPage.vue')
const ContactPage = () => import('../pages/ContactPage.vue')

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition

    if (to.hash) return new Promise((resolve) => {
      setTimeout(() => resolve({ el: to.hash, top: 132, behavior: 'smooth' }), 250)
    })

    return { top: 0 }
  },
  routes: [
    {
      path: '/',
      component: PublicLayout,
      children: [
        { path: '', component: HomePage },
        { path: 'laporan-publik', component: PublicReportsPage },
        { path: 'peta-laporan', component: MapPage },
        { path: 'panduan', component: HelpPage },
        { path: 'kontak', component: ContactPage },
        { path: 'reports/:id', component: ReportDetailPage },
      ],
    },
    { path: '/login', component: LoginPage, meta: { guest: true } },
    { path: '/register', component: RegisterPage, meta: { guest: true } },
    { path: '/forgot-password', component: ForgotPasswordPage, meta: { guest: true } },
    { path: '/reset-password', component: ResetPasswordPage, meta: { guest: true } },
    {
      path: '/',
      component: WorkspaceLayout,
      meta: { auth: true },
      children: [
        { path: 'profile', component: ProfilePage, meta: { title: 'Profil Saya' } },
        { path: 'reports/new', component: NewReportPage, meta: { roles: ['reporter', 'admin'], title: 'Buat Laporan' } },
        { path: 'reports/:id/edit', component: EditReportPage, meta: { roles: ['reporter', 'admin'], title: 'Edit Laporan' } },
        { path: 'dashboard', component: ReporterDashboard, meta: { roles: ['reporter'], title: 'Dashboard Laporan' } },
        { path: 'officer', component: OfficerDashboard, meta: { roles: ['officer', 'admin'], title: 'Antrean Laporan' } },
        { path: 'analytics', component: AnalyticsPage, meta: { roles: ['officer', 'admin'], title: 'Analitik Laporan' } },
        { path: 'admin', component: AdminDashboard, meta: { roles: ['admin'], title: 'Ringkasan Sistem' } },
        { path: 'admin/users', component: AdminUsersPage, meta: { roles: ['admin'], title: 'Manajemen Pengguna' } },
        { path: 'admin/regions', component: AdminRegionsPage, meta: { roles: ['admin'], title: 'Manajemen Wilayah' } },
        { path: 'admin/audit', component: AdminAuditPage, meta: { roles: ['admin'], title: 'Audit Aktivitas' } },
      ],
    },
    { path: '/:pathMatch(.*)*', component: NotFoundPage }
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.auth && !auth.isAuthenticated) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
  const roles = to.meta.roles as UserRole[] | undefined
  if (roles && (!auth.user || !roles.includes(auth.user.role))) {
    if (auth.user?.role === 'admin') return '/admin'
    if (auth.user?.role === 'officer') return '/officer'
    if (auth.user?.role === 'reporter') return '/dashboard'
    return '/'
  }
  if (to.meta.guest && auth.isAuthenticated) return '/'
})

export default router
