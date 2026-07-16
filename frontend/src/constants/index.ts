export const REPORT_CATEGORIES = [
  { label: 'Semua kategori', value: null },
  { label: 'Traffic Light Rusak', value: 'traffic_light' },
  { label: 'Rambu Lalu Lintas', value: 'rambu' },
  { label: 'Lampu PJU', value: 'lampu_jalan' },
  { label: 'Marka Jalan', value: 'marka_jalan' },
  { label: 'Fasilitas Pejalan Kaki', value: 'fasilitas_pejalan_kaki' },
  { label: 'Halte / Fasilitas Angkutan', value: 'halte' },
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
