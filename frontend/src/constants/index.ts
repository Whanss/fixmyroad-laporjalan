export const REPORT_CATEGORIES = [
  { label: 'Semua kategori', value: null },
  { label: 'Jalan Rusak', value: 'jalan_rusak' },
  { label: 'Rambu', value: 'rambu' },
  { label: 'Lampu Jalan', value: 'lampu_jalan' },
  { label: 'Marka Jalan', value: 'marka_jalan' },
  { label: 'Drainase', value: 'drainase' },
  { label: 'Trotoar', value: 'trotoar' },
  { label: 'Jembatan', value: 'jembatan' },
] as const

export const REPORT_STATUSES = [
  { label: 'Semua Status', value: '' },
  { label: 'Menunggu', value: 'menunggu' },
  { label: 'Diverifikasi', value: 'diverifikasi' },
  { label: 'Diproses', value: 'diproses' },
  { label: 'Selesai', value: 'selesai' },
  { label: 'Ditolak', value: 'ditolak' },
] as const

export const SEVERITY_LEVELS = [
  { label: 'Semua Tingkat', value: '' },
  { label: 'Ringan', value: 'ringan' },
  { label: 'Sedang', value: 'sedang' },
  { label: 'Berat', value: 'berat' },
] as const
