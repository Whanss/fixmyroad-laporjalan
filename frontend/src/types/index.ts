export type UserRole = 'reporter' | 'officer' | 'admin'
export type ReportStatus = 'menunggu' | 'diverifikasi' | 'diproses' | 'selesai' | 'ditolak'
export type ReportCategory =
  | 'jalan_rusak'
  | 'rambu'
  | 'lampu_jalan'
  | 'marka_jalan'
  | 'drainase'
  | 'trotoar'
  | 'jembatan'
  | 'traffic_light'
  | 'fasilitas_pejalan_kaki'
  | 'halte'
  | 'lainnya'
  | string

export interface User {
  id: string
  fullName: string
  email: string
  role: UserRole
  regionId: string | null
  avatarUrl?: string | null
}

export interface Region {
  id: string
  name: string
  province: string
  code: string
}

export interface Report {
  id: string
  reporterId: string
  title: string
  description: string | null
  category: ReportCategory
  severity: 'ringan' | 'sedang' | 'berat' | string
  severityLevel?: 'ringan' | 'sedang' | 'berat' | string
  status: ReportStatus
  lat: number
  lng: number
  address: string | null
  locationDesc?: string | null
  regionName: string | null
  coverUrl: string | null
  upvoteCount: number
  isUpvoted?: boolean
  createdAt: string
  rejectReason?: string | null
  reporter?: {
    id?: string
    name?: string
    fullName?: string
    avatarUrl?: string | null
  }
  photos?: Array<{ id: string; url: string; type: 'before' | 'after'; isCover: boolean }>
  history?: Array<{
    oldStatus: ReportStatus | null
    newStatus: ReportStatus
    note: string | null
    createdAt: string
  }>
}

export interface Notification {
  id: string | number
  title: string
  message: string
  isRead?: boolean
  read?: boolean
  reportId?: string | number
  createdAt: string
}

export interface ReportComment {
  id: number
  content: string
  createdAt: string
  userName: string
  userRole: UserRole
  userAvatar: string | null
}

export interface AdminUser extends User {
  phone: string | null
  regionName: string | null
  isSuspended: boolean | number
  createdAt: string
}

export interface AdminRegion extends Region {
  officerCount: number
  reportCount: number
  createdAt: string
}

export interface AuditLog {
  id: number
  action: string
  entityType: string
  entityId: string | null
  details: Record<string, unknown> | string | null
  actorName: string | null
  createdAt: string
}

export interface AnalyticsFilter {
  regionId?: string
  dateFrom?: string
  dateTo?: string
  category?: ReportCategory | ''
  severity?: Report['severity'] | ''
  status?: ReportStatus | ''
}

export interface AnalyticsSummary {
  overview: {
    total: number
    waiting: number
    verified: number
    inProgress: number
    completed: number
    rejected: number
    completionRate: number
  }
  averageVerificationHours: number
  byCategory: Array<{ label: string; total: number }>
  bySeverity: Array<{ label: string; total: number }>
  byStatus: Array<{ label: string; total: number }>
  byRegion: Array<{ label: string; total: number; completed: number }>
}

export interface RoleNavigationItem {
  label: string
  to: string
  icon: string
  roles: UserRole[]
}
