import type { Student, StudentInput } from '../types/student'

const STORAGE_KEY = 'datasiswa_demo_records_v1'

const SEED_STUDENTS: Student[] = [
  {
    id: 'demo-1',
    nis: '20260101',
    nama: 'Nadia Putri Rahmawati',
    kelas: 'XII IPA 1',
    jenisKelamin: 'P',
    tanggalLahir: '2009-04-12',
    namaWali: 'Budi Rahmawan',
    telepon: '0812-3456-7801',
    alamat: 'Jl. Merdeka No. 18, Bandung',
    status: 'Aktif',
    createdAt: new Date('2026-07-15T08:00:00Z'),
    updatedAt: new Date('2026-07-15T08:00:00Z'),
  },
  {
    id: 'demo-2',
    nis: '20260102',
    nama: 'Raka Pratama Wijaya',
    kelas: 'XII IPA 1',
    jenisKelamin: 'L',
    tanggalLahir: '2009-02-24',
    namaWali: 'Hendra Wijaya',
    telepon: '0813-9821-4402',
    alamat: 'Jl. Diponegoro No. 7, Bandung',
    status: 'Aktif',
    createdAt: new Date('2026-07-15T08:05:00Z'),
    updatedAt: new Date('2026-07-15T08:05:00Z'),
  },
  {
    id: 'demo-3',
    nis: '20260205',
    nama: 'Aulia Azzahra Kusuma',
    kelas: 'XI IPS 2',
    jenisKelamin: 'P',
    tanggalLahir: '2010-08-03',
    namaWali: 'Siti Kusuma',
    telepon: '0857-2210-9913',
    alamat: 'Komplek Griya Asri Blok B4, Cimahi',
    status: 'Aktif',
    createdAt: new Date('2026-07-16T09:10:00Z'),
    updatedAt: new Date('2026-07-16T09:10:00Z'),
  },
  {
    id: 'demo-4',
    nis: '20260311',
    nama: 'Dimas Arya Saputra',
    kelas: 'X-3',
    jenisKelamin: 'L',
    tanggalLahir: '2011-01-19',
    namaWali: 'Agus Saputra',
    telepon: '0821-7765-3120',
    alamat: 'Jl. Cihampelas No. 92, Bandung',
    status: 'Cuti',
    createdAt: new Date('2026-07-18T10:30:00Z'),
    updatedAt: new Date('2026-07-18T10:30:00Z'),
  },
]

interface SerializedStudent extends Omit<Student, 'createdAt' | 'updatedAt'> {
  createdAt: string | null
  updatedAt: string | null
}

export function loadDemoStudents(): Student[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      saveDemoStudents(SEED_STUDENTS)
      return SEED_STUDENTS
    }
    const parsed = JSON.parse(raw) as SerializedStudent[]
    return parsed.map((item) => ({
      ...item,
      createdAt: item.createdAt ? new Date(item.createdAt) : null,
      updatedAt: item.updatedAt ? new Date(item.updatedAt) : null,
    }))
  } catch {
    return SEED_STUDENTS
  }
}

export function saveDemoStudents(students: Student[]): void {
  try {
    const serialized: SerializedStudent[] = students.map((item) => ({
      ...item,
      createdAt: item.createdAt ? item.createdAt.toISOString() : null,
      updatedAt: item.updatedAt ? item.updatedAt.toISOString() : null,
    }))
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serialized))
  } catch {
    // Abaikan jika storage tidak tersedia
  }
}

export function createDemoStudent(existing: Student[], input: StudentInput): Student[] {
  const now = new Date()
  const created: Student = {
    id: `demo-${crypto.randomUUID().slice(0, 8)}`,
    nis: input.nis.trim(),
    nama: input.nama.trim(),
    kelas: input.kelas.trim(),
    jenisKelamin: input.jenisKelamin,
    tanggalLahir: input.tanggalLahir.trim(),
    namaWali: input.namaWali.trim(),
    telepon: input.telepon.trim(),
    alamat: input.alamat.trim(),
    status: input.status,
    createdAt: now,
    updatedAt: now,
  }
  const next = [created, ...existing]
  saveDemoStudents(next)
  return next
}

export function updateDemoStudent(
  existing: Student[],
  id: string,
  input: StudentInput,
): Student[] {
  const now = new Date()
  const next = existing.map((student) =>
    student.id === id
      ? {
          ...student,
          nis: input.nis.trim(),
          nama: input.nama.trim(),
          kelas: input.kelas.trim(),
          jenisKelamin: input.jenisKelamin,
          tanggalLahir: input.tanggalLahir.trim(),
          namaWali: input.namaWali.trim(),
          telepon: input.telepon.trim(),
          alamat: input.alamat.trim(),
          status: input.status,
          updatedAt: now,
        }
      : student,
  )
  saveDemoStudents(next)
  return next
}

export function deleteDemoStudent(existing: Student[], id: string): Student[] {
  const next = existing.filter((student) => student.id !== id)
  saveDemoStudents(next)
  return next
}
