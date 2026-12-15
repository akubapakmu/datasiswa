import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  type DocumentData,
  type Unsubscribe,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import type { Gender, Student, StudentInput, StudentStatus } from '../types/student'

const STUDENTS_COLLECTION = 'students'

function assertDb() {
  if (!db) {
    throw new Error('Firebase Firestore belum dikonfigurasi.')
  }
  return db
}

function toDate(value: unknown): Date | null {
  if (value instanceof Timestamp) {
    return value.toDate()
  }
  if (value instanceof Date) {
    return value
  }
  return null
}

function mapDocToStudent(id: string, data: DocumentData): Student {
  return {
    id,
    nis: String(data.nis ?? ''),
    nama: String(data.nama ?? ''),
    kelas: String(data.kelas ?? ''),
    jenisKelamin: (data.jenisKelamin === 'P' ? 'P' : 'L') as Gender,
    tanggalLahir: String(data.tanggalLahir ?? ''),
    namaWali: String(data.namaWali ?? ''),
    telepon: String(data.telepon ?? ''),
    alamat: String(data.alamat ?? ''),
    status: (['Aktif', 'Cuti', 'Lulus', 'Pindah'].includes(String(data.status))
      ? data.status
      : 'Aktif') as StudentStatus,
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
    createdBy: typeof data.createdBy === 'string' ? data.createdBy : undefined,
  }
}

export function subscribeStudents(
  onData: (students: Student[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const firestore = assertDb()
  const studentsRef = collection(firestore, STUDENTS_COLLECTION)
  const q = query(studentsRef, orderBy('createdAt', 'desc'))

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((item) => mapDocToStudent(item.id, item.data()))
      onData(items)
    },
    (error) => {
      onError(error)
    },
  )
}

export async function createStudent(input: StudentInput, userUid?: string): Promise<string> {
  const firestore = assertDb()
  const docRef = await addDoc(collection(firestore, STUDENTS_COLLECTION), {
    nis: input.nis.trim(),
    nama: input.nama.trim(),
    kelas: input.kelas.trim(),
    jenisKelamin: input.jenisKelamin,
    tanggalLahir: input.tanggalLahir.trim(),
    namaWali: input.namaWali.trim(),
    telepon: input.telepon.trim(),
    alamat: input.alamat.trim(),
    status: input.status,
    createdBy: userUid ?? '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return docRef.id
}

export async function updateStudent(id: string, input: StudentInput): Promise<void> {
  const firestore = assertDb()
  const docRef = doc(firestore, STUDENTS_COLLECTION, id)
  await updateDoc(docRef, {
    nis: input.nis.trim(),
    nama: input.nama.trim(),
    kelas: input.kelas.trim(),
    jenisKelamin: input.jenisKelamin,
    tanggalLahir: input.tanggalLahir.trim(),
    namaWali: input.namaWali.trim(),
    telepon: input.telepon.trim(),
    alamat: input.alamat.trim(),
    status: input.status,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteStudent(id: string): Promise<void> {
  const firestore = assertDb()
  await deleteDoc(doc(firestore, STUDENTS_COLLECTION, id))
}
