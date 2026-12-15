import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type DocumentData,
  type Unsubscribe,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import type {
  AnnouncementCategory,
  AnnouncementInput,
  AnnouncementItem,
  ApprovalStatus,
  AttendanceRecord,
  AttendanceStatus,
  BootstrapConfig,
  CustomKaldikEvent,
  CustomKaldikEventInput,
  DifficultyLevel,
  GradeInput,
  GradeRecord,
  QuestionInput,
  QuestionItem,
  QuestionType,
  RegistrationPayload,
  RpmModule,
  RpmModuleInput,
  TeachingJournal,
  TeachingJournalInput,
  UserProfile,
  UserRole,
} from '../types/muria'

function assertDb() {
  if (!db) {
    throw new Error('Firebase Firestore belum dikonfigurasi.')
  }
  return db
}

function toDate(value: unknown): Date | null {
  if (value instanceof Timestamp) return value.toDate()
  if (value instanceof Date) return value
  return null
}

function mapDocToUserProfile(
  uid: string,
  data: DocumentData | undefined,
  fallbackEmail = '',
  fallbackName = '',
): UserProfile {
  const statusRaw = String(data?.approvalStatus ?? '')
  const approvalStatus: ApprovalStatus =
    statusRaw === 'approved' || statusRaw === 'rejected' || statusRaw === 'pending'
      ? statusRaw
      : 'pending'

  return {
    uid,
    nama: String(data?.nama ?? (fallbackName || fallbackEmail.split('@')[0] || 'Pengguna MuriaEdu')),
    nip: String(data?.nip ?? ''),
    role: (data?.role ?? 'Guru Kelas') as UserRole,
    requestedRole: (data?.requestedRole ?? data?.role ?? 'Guru Kelas') as UserRole,
    approvalStatus,
    approvalNote: typeof data?.approvalNote === 'string' ? data.approvalNote : '',
    npsn: String(data?.npsn ?? ''),
    namaSekolah: String(data?.namaSekolah ?? ''),
    bentukSekolah: String(data?.bentukSekolah ?? ''),
    kecamatan: String(data?.kecamatan ?? ''),
    desa: String(data?.desa ?? ''),
    kodePos: String(data?.kodePos ?? ''),
    alamatSekolah: String(data?.alamatSekolah ?? ''),
    kelasAmpuan: String(data?.kelasAmpuan ?? ''),
    mataPelajaran: String(data?.mataPelajaran ?? ''),
    geminiApiKey: String(data?.geminiApiKey ?? ''),
    email: String(data?.email ?? fallbackEmail),
    createdAt: toDate(data?.createdAt),
    approvedAt: toDate(data?.approvedAt),
    approvedBy: typeof data?.approvedBy === 'string' ? data.approvedBy : undefined,
  }
}

export function computeFinalGrade(
  input: Pick<GradeInput, 'formatif' | 'sumatif' | 'pts' | 'pas'>,
) {
  const avg = Math.round(
    input.formatif * 0.25 + input.sumatif * 0.25 + input.pts * 0.25 + input.pas * 0.25,
  )
  const predikat = avg >= 90 ? 'A' : avg >= 80 ? 'B' : avg >= 70 ? 'C' : 'D'
  return { nilaiAkhir: avg, predikat }
}

// --- Super Admin Bootstrap ---
export function subscribeBootstrapConfig(
  onData: (config: BootstrapConfig | null) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const firestore = assertDb()
  return onSnapshot(
    doc(firestore, 'system_config', 'bootstrap'),
    (snap) => {
      if (!snap.exists()) {
        onData(null)
        return
      }
      const data = snap.data()
      onData({
        superAdminUid: String(data.superAdminUid ?? ''),
        superAdminEmail: String(data.superAdminEmail ?? ''),
      })
    },
    (err) => onError(err),
  )
}

export async function claimInitialSuperAdmin(
  uid: string,
  email: string,
  nama: string,
): Promise<void> {
  const firestore = assertDb()
  await setDoc(doc(firestore, 'system_config', 'bootstrap'), {
    superAdminUid: uid,
    superAdminEmail: email,
    initializedAt: serverTimestamp(),
  })
  await setDoc(
    doc(firestore, 'users', uid),
    {
      nama: nama.trim() || email.split('@')[0] || 'Super Admin',
      email: email.trim(),
      role: 'Super Admin',
      requestedRole: 'Super Admin',
      approvalStatus: 'approved',
      approvalNote: 'Super Admin Utama (Bootstrap)',
      approvedBy: email,
      approvedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )
}

// --- User Profile & Public Registration ---
export async function submitPublicRegistrationProfile(
  uid: string,
  payload: RegistrationPayload,
): Promise<void> {
  const firestore = assertDb()
  await setDoc(doc(firestore, 'users', uid), {
    nama: payload.nama.trim(),
    nip: payload.nip.trim(),
    role: payload.role,
    requestedRole: payload.role,
    approvalStatus: 'pending',
    approvalNote: '',
    npsn: payload.npsn.trim(),
    namaSekolah: payload.namaSekolah.trim(),
    bentukSekolah: payload.bentukSekolah.trim(),
    kecamatan: payload.kecamatan.trim(),
    desa: payload.desa.trim(),
    kodePos: payload.kodePos.trim(),
    alamatSekolah: payload.alamatSekolah.trim(),
    kelasAmpuan: '',
    mataPelajaran: '',
    geminiApiKey: '',
    email: payload.email.trim(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export function subscribeUserProfile(
  uid: string,
  fallbackEmail: string,
  fallbackName: string,
  onData: (profile: UserProfile | null, exists: boolean) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const firestore = assertDb()
  const ref = doc(firestore, 'users', uid)
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(null, false)
        return
      }
      onData(mapDocToUserProfile(uid, snap.data(), fallbackEmail, fallbackName), true)
    },
    (err) => onError(err),
  )
}

export function subscribeAllUsers(
  onData: (users: UserProfile[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const firestore = assertDb()
  const q = query(collection(firestore, 'users'), orderBy('updatedAt', 'desc'))
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((item) => mapDocToUserProfile(item.id, item.data())))
    },
    (err) => onError(err),
  )
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  const firestore = assertDb()
  await updateDoc(doc(firestore, 'users', profile.uid), {
    nama: profile.nama.trim(),
    nip: profile.nip.trim(),
    npsn: profile.npsn.trim(),
    namaSekolah: profile.namaSekolah.trim(),
    bentukSekolah: profile.bentukSekolah.trim(),
    kecamatan: profile.kecamatan.trim(),
    desa: profile.desa.trim(),
    kodePos: profile.kodePos.trim(),
    alamatSekolah: profile.alamatSekolah.trim(),
    kelasAmpuan: profile.kelasAmpuan.trim(),
    mataPelajaran: profile.mataPelajaran.trim(),
    geminiApiKey: profile.geminiApiKey.trim(),
    updatedAt: serverTimestamp(),
  })
}

export async function updateUserApprovalAndRole(
  targetUid: string,
  approvalStatus: ApprovalStatus,
  role: UserRole,
  approverEmail: string,
  approvalNote = '',
): Promise<void> {
  const firestore = assertDb()
  await updateDoc(doc(firestore, 'users', targetUid), {
    approvalStatus,
    role,
    approvalNote: approvalNote.trim(),
    approvedBy: approverEmail,
    approvedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function deleteUserProfile(targetUid: string): Promise<void> {
  const firestore = assertDb()
  await deleteDoc(doc(firestore, 'users', targetUid))
}

// --- Attendance ---
export function subscribeAttendance(
  onData: (items: AttendanceRecord[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const firestore = assertDb()
  const q = query(collection(firestore, 'attendance'), orderBy('tanggal', 'desc'))
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((item) => {
          const data = item.data()
          return {
            id: item.id,
            tanggal: String(data.tanggal ?? ''),
            kelas: String(data.kelas ?? ''),
            entries: (data.entries ?? {}) as Record<string, AttendanceStatus>,
            updatedBy: typeof data.updatedBy === 'string' ? data.updatedBy : undefined,
            updatedAt: toDate(data.updatedAt),
          }
        }),
      )
    },
    (err) => onError(err),
  )
}

export async function saveAttendance(
  tanggal: string,
  kelas: string,
  entries: Record<string, AttendanceStatus>,
  uid?: string,
): Promise<void> {
  const firestore = assertDb()
  const safeKelas = kelas.trim().replace(/[^a-zA-Z0-9_-]/g, '_')
  const docId = `${tanggal}__${safeKelas}`
  await setDoc(doc(firestore, 'attendance', docId), {
    tanggal,
    kelas: kelas.trim(),
    entries,
    updatedBy: uid ?? '',
    updatedAt: serverTimestamp(),
  })
}

// --- Teaching Journals ---
export function subscribeJournals(
  onData: (items: TeachingJournal[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const firestore = assertDb()
  const q = query(collection(firestore, 'journals'), orderBy('createdAt', 'desc'))
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((item) => {
          const data = item.data()
          return {
            id: item.id,
            tanggal: String(data.tanggal ?? ''),
            kelas: String(data.kelas ?? ''),
            mapel: String(data.mapel ?? ''),
            materi: String(data.materi ?? ''),
            kegiatan: String(data.kegiatan ?? ''),
            catatan: String(data.catatan ?? ''),
            createdBy: typeof data.createdBy === 'string' ? data.createdBy : undefined,
            createdAt: toDate(data.createdAt),
          }
        }),
      )
    },
    (err) => onError(err),
  )
}

export async function createJournal(input: TeachingJournalInput, uid?: string): Promise<void> {
  const firestore = assertDb()
  await addDoc(collection(firestore, 'journals'), {
    ...input,
    createdBy: uid ?? '',
    createdAt: serverTimestamp(),
  })
}

export async function deleteJournal(id: string): Promise<void> {
  const firestore = assertDb()
  await deleteDoc(doc(firestore, 'journals', id))
}

// --- RPM Modules ---
export function subscribeRpmModules(
  onData: (items: RpmModule[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const firestore = assertDb()
  const q = query(collection(firestore, 'rpm_modules'), orderBy('createdAt', 'desc'))
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((item) => {
          const data = item.data()
          return {
            id: item.id,
            judul: String(data.judul ?? ''),
            mapel: String(data.mapel ?? ''),
            fase: String(data.fase ?? ''),
            kelas: String(data.kelas ?? ''),
            alokasiWaktu: String(data.alokasiWaktu ?? ''),
            capaianPembelajaran: String(data.capaianPembelajaran ?? ''),
            tujuanPembelajaran: String(data.tujuanPembelajaran ?? ''),
            langkahKegiatan: String(data.langkahKegiatan ?? ''),
            asesmen: String(data.asesmen ?? ''),
            createdBy: typeof data.createdBy === 'string' ? data.createdBy : undefined,
            createdAt: toDate(data.createdAt),
          }
        }),
      )
    },
    (err) => onError(err),
  )
}

export async function createRpmModule(input: RpmModuleInput, uid?: string): Promise<void> {
  const firestore = assertDb()
  await addDoc(collection(firestore, 'rpm_modules'), {
    ...input,
    createdBy: uid ?? '',
    createdAt: serverTimestamp(),
  })
}

export async function deleteRpmModule(id: string): Promise<void> {
  const firestore = assertDb()
  await deleteDoc(doc(firestore, 'rpm_modules', id))
}

// --- Question Bank ---
export function subscribeQuestions(
  onData: (items: QuestionItem[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const firestore = assertDb()
  const q = query(collection(firestore, 'question_bank'), orderBy('createdAt', 'desc'))
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((item) => {
          const data = item.data()
          return {
            id: item.id,
            mapel: String(data.mapel ?? ''),
            kelas: String(data.kelas ?? ''),
            tipe: (data.tipe === 'Uraian' ? 'Uraian' : 'Pilihan Ganda') as QuestionType,
            tingkat: (['Mudah', 'Sedang', 'Sulit'].includes(String(data.tingkat))
              ? data.tingkat
              : 'Sedang') as DifficultyLevel,
            pertanyaan: String(data.pertanyaan ?? ''),
            opsiA: String(data.opsiA ?? ''),
            opsiB: String(data.opsiB ?? ''),
            opsiC: String(data.opsiC ?? ''),
            opsiD: String(data.opsiD ?? ''),
            kunci: String(data.kunci ?? ''),
            pembahasan: String(data.pembahasan ?? ''),
            createdBy: typeof data.createdBy === 'string' ? data.createdBy : undefined,
            createdAt: toDate(data.createdAt),
          }
        }),
      )
    },
    (err) => onError(err),
  )
}

export async function createQuestion(input: QuestionInput, uid?: string): Promise<void> {
  const firestore = assertDb()
  await addDoc(collection(firestore, 'question_bank'), {
    ...input,
    createdBy: uid ?? '',
    createdAt: serverTimestamp(),
  })
}

export async function deleteQuestion(id: string): Promise<void> {
  const firestore = assertDb()
  await deleteDoc(doc(firestore, 'question_bank', id))
}

// --- Grades (Penilaian / SANDI) ---
export function subscribeGrades(
  onData: (items: GradeRecord[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const firestore = assertDb()
  const q = query(collection(firestore, 'grades'), orderBy('updatedAt', 'desc'))
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((item) => {
          const data = item.data()
          const formatif = Number(data.formatif ?? 0)
          const sumatif = Number(data.sumatif ?? 0)
          const pts = Number(data.pts ?? 0)
          const pas = Number(data.pas ?? 0)
          const computed = computeFinalGrade({ formatif, sumatif, pts, pas })
          return {
            id: item.id,
            studentId: String(data.studentId ?? ''),
            nis: String(data.nis ?? ''),
            namaSiswa: String(data.namaSiswa ?? ''),
            kelas: String(data.kelas ?? ''),
            mapel: String(data.mapel ?? ''),
            semester: String(data.semester ?? 'Ganjil'),
            formatif,
            sumatif,
            pts,
            pas,
            nilaiAkhir: Number(data.nilaiAkhir ?? computed.nilaiAkhir),
            predikat: String(data.predikat ?? computed.predikat),
            updatedBy: typeof data.updatedBy === 'string' ? data.updatedBy : undefined,
            updatedAt: toDate(data.updatedAt),
          }
        }),
      )
    },
    (err) => onError(err),
  )
}

export async function saveGrade(input: GradeInput, uid?: string): Promise<void> {
  const firestore = assertDb()
  const { nilaiAkhir, predikat } = computeFinalGrade(input)
  const safeMapel = input.mapel.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '_')
  const docId = `${input.studentId}__${safeMapel}__${input.semester.toLowerCase()}`
  await setDoc(doc(firestore, 'grades', docId), {
    ...input,
    mapel: input.mapel.trim(),
    nilaiAkhir,
    predikat,
    updatedBy: uid ?? '',
    updatedAt: serverTimestamp(),
  })
}

export async function deleteGrade(id: string): Promise<void> {
  const firestore = assertDb()
  await deleteDoc(doc(firestore, 'grades', id))
}

// --- Announcements / Pemberitahuan ---
export function subscribeAnnouncements(
  onData: (items: AnnouncementItem[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const firestore = assertDb()
  const q = query(collection(firestore, 'announcements'), orderBy('createdAt', 'desc'))
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((item) => {
          const data = item.data()
          return {
            id: item.id,
            judul: String(data.judul ?? ''),
            isi: String(data.isi ?? ''),
            kategori: (['Quote Hari Ini', 'Pengumuman', 'Pesan Admin'].includes(
              String(data.kategori),
            )
              ? data.kategori
              : 'Pengumuman') as AnnouncementCategory,
            pengirim: String(data.pengirim ?? 'Admin MuriaEdu'),
            createdBy: typeof data.createdBy === 'string' ? data.createdBy : undefined,
            createdAt: toDate(data.createdAt),
          }
        }),
      )
    },
    (err) => onError(err),
  )
}

export async function createAnnouncement(
  input: AnnouncementInput,
  uid?: string,
): Promise<void> {
  const firestore = assertDb()
  await addDoc(collection(firestore, 'announcements'), {
    ...input,
    createdBy: uid ?? '',
    createdAt: serverTimestamp(),
  })
}

export async function deleteAnnouncement(id: string): Promise<void> {
  const firestore = assertDb()
  await deleteDoc(doc(firestore, 'announcements', id))
}

// --- Custom School Kaldik Events ---
export function subscribeCustomKaldikEvents(
  onData: (items: CustomKaldikEvent[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const firestore = assertDb()
  const q = query(collection(firestore, 'kaldik_events'), orderBy('awal', 'asc'))
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((item) => {
          const data = item.data()
          const jenisRaw = String(data.jenis ?? 'other')
          return {
            id: item.id,
            awal: String(data.awal ?? ''),
            akhir: String(data.akhir ?? data.awal ?? ''),
            judul: String(data.judul ?? ''),
            jenis: (['holiday', 'pts', 'sas', 'other'].includes(jenisRaw)
              ? jenisRaw
              : 'other') as CustomKaldikEvent['jenis'],
            catatan: String(data.catatan ?? ''),
            createdBy: typeof data.createdBy === 'string' ? data.createdBy : undefined,
            createdAt: toDate(data.createdAt),
          }
        }),
      )
    },
    (err) => onError(err),
  )
}

export async function createCustomKaldikEvent(
  input: CustomKaldikEventInput,
  uid?: string,
): Promise<void> {
  const firestore = assertDb()
  await addDoc(collection(firestore, 'kaldik_events'), {
    ...input,
    akhir: input.akhir || input.awal,
    createdBy: uid ?? '',
    createdAt: serverTimestamp(),
  })
}

export async function deleteCustomKaldikEvent(id: string): Promise<void> {
  const firestore = assertDb()
  await deleteDoc(doc(firestore, 'kaldik_events', id))
}
