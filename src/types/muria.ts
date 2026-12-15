export type MuriaModule =
  | 'beranda'
  | 'administrasi'
  | 'kurikulum'
  | 'kalender'
  | 'rpm'
  | 'bank-soal'
  | 'penilaian'
  | 'pemberitahuan'
  | 'superadmin'
  | 'pengaturan'
  | 'panduan'

export const USER_ROLES = [
  'Guru Kelas',
  'Guru Mapel',
  'Kepala Sekolah',
  'Pengawas',
  'Super Admin',
] as const
export type UserRole = (typeof USER_ROLES)[number]

export const PUBLIC_REGISTRATION_ROLES = [
  'Guru Kelas',
  'Guru Mapel',
  'Kepala Sekolah',
  'Pengawas',
] as const
export type PublicRegistrationRole = (typeof PUBLIC_REGISTRATION_ROLES)[number]

export type ApprovalStatus = 'pending' | 'approved' | 'rejected'

export interface UserProfile {
  uid: string
  nama: string
  nip: string
  role: UserRole
  requestedRole?: UserRole
  approvalStatus: ApprovalStatus
  approvalNote?: string
  npsn: string
  namaSekolah: string
  bentukSekolah: string
  kecamatan: string
  desa: string
  kodePos: string
  alamatSekolah: string
  kelasAmpuan: string
  mataPelajaran: string
  geminiApiKey: string
  email: string
  createdAt?: Date | null
  approvedAt?: Date | null
  approvedBy?: string
}

export interface RegistrationPayload {
  nama: string
  nip: string
  role: PublicRegistrationRole
  npsn: string
  namaSekolah: string
  bentukSekolah: string
  kecamatan: string
  desa: string
  kodePos: string
  alamatSekolah: string
  email: string
}

export interface BootstrapConfig {
  superAdminUid: string
  superAdminEmail: string
}

export const ATTENDANCE_STATUSES = ['Hadir', 'Sakit', 'Izin', 'Alpa'] as const
export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number]

export interface AttendanceRecord {
  id: string
  tanggal: string
  kelas: string
  entries: Record<string, AttendanceStatus>
  updatedBy?: string
  updatedAt: Date | null
}

export interface TeachingJournalInput {
  tanggal: string
  kelas: string
  mapel: string
  materi: string
  kegiatan: string
  catatan: string
}

export interface TeachingJournal extends TeachingJournalInput {
  id: string
  createdBy?: string
  createdAt: Date | null
}

export interface RpmModuleInput {
  judul: string
  mapel: string
  fase: string
  kelas: string
  alokasiWaktu: string
  capaianPembelajaran: string
  tujuanPembelajaran: string
  langkahKegiatan: string
  asesmen: string
}

export interface RpmModule extends RpmModuleInput {
  id: string
  createdBy?: string
  createdAt: Date | null
}

export const QUESTION_TYPES = ['Pilihan Ganda', 'Uraian'] as const
export type QuestionType = (typeof QUESTION_TYPES)[number]

export const DIFFICULTY_LEVELS = ['Mudah', 'Sedang', 'Sulit'] as const
export type DifficultyLevel = (typeof DIFFICULTY_LEVELS)[number]

export interface QuestionInput {
  mapel: string
  kelas: string
  tipe: QuestionType
  tingkat: DifficultyLevel
  pertanyaan: string
  opsiA: string
  opsiB: string
  opsiC: string
  opsiD: string
  kunci: string
  pembahasan: string
}

export interface QuestionItem extends QuestionInput {
  id: string
  createdBy?: string
  createdAt: Date | null
}

export interface GradeInput {
  studentId: string
  nis: string
  namaSiswa: string
  kelas: string
  mapel: string
  semester: string
  formatif: number
  sumatif: number
  pts: number
  pas: number
}

export interface GradeRecord extends GradeInput {
  id: string
  nilaiAkhir: number
  predikat: string
  updatedBy?: string
  updatedAt: Date | null
}

export const ANNOUNCEMENT_CATEGORIES = ['Quote Hari Ini', 'Pengumuman', 'Pesan Admin'] as const
export type AnnouncementCategory = (typeof ANNOUNCEMENT_CATEGORIES)[number]

export interface AnnouncementInput {
  judul: string
  isi: string
  kategori: AnnouncementCategory
  pengirim: string
}

export interface AnnouncementItem extends AnnouncementInput {
  id: string
  createdBy?: string
  createdAt: Date | null
}

export interface CustomKaldikEventInput {
  awal: string
  akhir: string
  judul: string
  jenis: 'holiday' | 'pts' | 'sas' | 'other'
  catatan: string
}

export interface CustomKaldikEvent extends CustomKaldikEventInput {
  id: string
  createdBy?: string
  createdAt: Date | null
}
