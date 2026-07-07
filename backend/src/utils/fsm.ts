export type ReportStatus =
  | 'menunggu'
  | 'diverifikasi'
  | 'diproses'
  | 'selesai'
  | 'ditolak'

const transitions: Record<ReportStatus, ReportStatus[]> = {
  menunggu: ['diverifikasi', 'ditolak'],
  diverifikasi: ['diproses', 'ditolak'],
  diproses: ['selesai', 'ditolak'],
  selesai: [],
  ditolak: [],
}

export function canTransition(
  from: ReportStatus,
  to: ReportStatus,
  role: 'officer' | 'admin',
): boolean {
  if (role === 'admin' && (from === 'selesai' || from === 'ditolak')) {
    return to === 'diverifikasi'
  }
  return transitions[from].includes(to)
}

