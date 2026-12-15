export interface KurikulumFokusItem {
  kode_fokus?: string
  urutan?: number
  fokus: string
  estimasi_jp?: number
  status_alokasi?: string
}

export interface KurikulumAtpData {
  kode_atp?: string
  urutan_tahunan?: number
  urutan_semester?: number
  alokasi_jp?: number
  jp_per_minggu?: number
  minggu_mulai?: number
  minggu_selesai?: number
  durasi_minggu?: number
}

export interface KurikulumTujuanData {
  topik_materi?: string
  tujuan_pembelajaran?: string[]
}

export interface KurikulumReferensi {
  sumber_cp?: string
  sumber_tp_atp?: string
}

export interface KurikulumItem {
  ID_Kurikulum: string
  Versi_Kurikulum?: string
  Kelas: number
  Fase: string
  Semester: string
  'Mata Pelajaran': string
  Status_Mapel?: string
  Elemen?: string
  'Materi Pokok': string
  'Capaian Pembelajaran'?: string
  Data_Tujuan?: KurikulumTujuanData
  Data_ATP?: KurikulumAtpData
  Fokus_Materi?: string[]
  Data_Fokus?: KurikulumFokusItem[]
  Referensi?: KurikulumReferensi
}

export interface AlokasiSemester {
  minggu_efektif: number
  jp: number
}

export interface AlokasiTopikItem {
  urutan: number
  elemen: string
  materi_pokok: string
  jp: number
}

export interface StrukturAlokasiItem {
  kelas: number
  fase: string
  mata_pelajaran: string
  status: string
  jp_per_minggu: number
  minggu_tahun: number
  jp_per_tahun: number
  semester_1?: AlokasiSemester
  semester_2?: AlokasiSemester
  jenis_pembelajaran?: string
  distribusi_topik?: {
    semester_1?: AlokasiTopikItem[]
    semester_2?: AlokasiTopikItem[]
  }
}

export interface StrukturAlokasiDataset {
  versi: string
  jp_menit: number
  catatan?: string[]
  alokasi: StrukturAlokasiItem[]
}
