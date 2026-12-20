export type Gender = 'L' | 'P'

export const STUDENT_STATUSES = ['Aktif', 'Cuti', 'Lulus', 'Pindah'] as const
export type StudentStatus = (typeof STUDENT_STATUSES)[number]

export interface StudentInput {
  nis: string
  nama: string
  kelas: string
  jenisKelamin: Gender
  tanggalLahir: string
  namaWali: string
  telepon: string
  alamat: string
  status: StudentStatus
  npsn?: string
  namaSekolah?: string
  photoUrl?: string
  isDummy?: boolean
}

export interface Student extends StudentInput {
  id: string
  createdAt: Date | null
  updatedAt: Date | null
  createdBy?: string
}
