export type AdminBookKey =
  | 'siswa'
  | 'jadwal'
  | 'absensi'
  | 'jurnal'
  | 'refleksi'
  | 'piket'
  | 'keuangan'
  | 'anekdot'
  | 'bimbingan'
  | 'prestasi'
  | 'asesmen_awal'
  | 'mutasi'
  | 'kenaikan'
  | 'buku_tamu'
  | 'humas'
  | 'notulen'
  | 'inventaris'

export type StoredBookType = Exclude<AdminBookKey, 'siswa' | 'jadwal' | 'absensi' | 'jurnal'>

export interface ClassScheduleInput {
  hari: 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu'
  jamKe: string
  waktu: string
  kelas: string
  mapel: string
  guru: string
  ruang: string
  npsn?: string
  isDummy?: boolean
}

export interface ClassSchedule extends ClassScheduleInput {
  id: string
  createdBy?: string
  createdAt: Date | null
}

export interface ClassBookEntryInput {
  bookType: StoredBookType
  tanggal: string
  kelas: string
  judul: string
  subjek: string
  kategori: string
  status: string
  nominal?: number
  jumlah?: number
  detail: string
  tindakLanjut: string
  metadata?: Record<string, string>
  npsn?: string
  isDummy?: boolean
}

export interface ClassBookEntry extends ClassBookEntryInput {
  id: string
  createdBy?: string
  createdAt: Date | null
}

export interface FormativeGradeInput {
  studentId: string
  nis: string
  namaSiswa: string
  kelas: string
  mapel: string
  semester: string
  targetKode: string // TP1..TP8
  materi: string
  nilai: number
  kktp: number
  catatan: string
  remedialNilai?: number
  pengayaanCatatan?: string
  npsn?: string
  isDummy?: boolean
}

export interface FormativeGradeRecord extends FormativeGradeInput {
  id: string
  tuntas: boolean
  updatedBy?: string
  updatedAt: Date | null
}
