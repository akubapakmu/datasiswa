import { onAuthStateChanged, signOut, type User } from 'firebase/auth'
import {
  Download,
  GraduationCap,
  LogOut,
  Pencil,
  Plus,
  Search,
  Settings,
  Trash2,
  Users,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { AuthView } from './components/AuthView'
import { DeleteConfirmModal } from './components/DeleteConfirmModal'
import { SetupGuideScreen } from './components/SetupGuideScreen'
import { StatusBadge } from './components/StatusBadge'
import { StudentFormModal } from './components/StudentFormModal'
import { auth, isFirebaseConfigured } from './lib/firebase'
import {
  createDemoStudent,
  deleteDemoStudent,
  loadDemoStudents,
  updateDemoStudent,
} from './services/demoStudents'
import {
  createStudent,
  deleteStudent,
  subscribeStudents,
  updateStudent,
} from './services/students'
import {
  STUDENT_STATUSES,
  type Student,
  type StudentInput,
  type StudentStatus,
} from './types/student'
import {
  exportStudentsToCsv,
  formatIndonesianDate,
  getFriendlyErrorMessage,
} from './utils/format'

interface ToastMessage {
  id: number
  text: string
  tone: 'success' | 'error'
}

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured)
  const [demoMode, setDemoMode] = useState(false)

  const [students, setStudents] = useState<Student[]>([])
  const [loadedUid, setLoadedUid] = useState<string | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [searchQuery, setSearchQuery] = useState('')
  const [classFilter, setClassFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState<'ALL' | StudentStatus>('ALL')

  const [formOpen, setFormOpen] = useState(false)
  const [editingStudent, setEditingStudent] = useState<Student | null>(null)
  const [savingStudent, setSavingStudent] = useState(false)

  const [deletingTarget, setDeletingTarget] = useState<Student | null>(null)
  const [deletingBusy, setDeletingBusy] = useState(false)

  const [toast, setToast] = useState<ToastMessage | null>(null)

  const loadingStudents =
    isFirebaseConfigured && Boolean(user) && loadedUid !== user?.uid && !loadError

  function showToast(text: string, tone: 'success' | 'error' = 'success') {
    setToast({ id: Date.now(), text, tone })
  }

  function handleEnterDemo() {
    setStudents(loadDemoStudents())
    setLoadError(null)
    setDemoMode(true)
  }

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 3500)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return
    return onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      if (!currentUser) {
        setStudents([])
        setLoadedUid(null)
        setLoadError(null)
      }
      setAuthReady(true)
    })
  }, [])

  useEffect(() => {
    if (!isFirebaseConfigured || !user) return

    const activeUid = user.uid
    const unsubscribe = subscribeStudents(
      (records) => {
        setStudents(records)
        setLoadError(null)
        setLoadedUid(activeUid)
      },
      (error) => {
        setLoadError(getFriendlyErrorMessage(error))
        setLoadedUid(activeUid)
      },
    )

    return () => unsubscribe()
  }, [user])

  const classOptions = useMemo(() => {
    const unique = new Set(students.map((s) => s.kelas).filter(Boolean))
    return Array.from(unique).sort((a, b) => a.localeCompare(b, 'id'))
  }, [students])

  const filteredStudents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return students.filter((student) => {
      if (classFilter !== 'ALL' && student.kelas !== classFilter) return false
      if (statusFilter !== 'ALL' && student.status !== statusFilter) return false
      if (!query) return true
      return (
        student.nama.toLowerCase().includes(query) ||
        student.nis.toLowerCase().includes(query) ||
        student.kelas.toLowerCase().includes(query) ||
        student.namaWali.toLowerCase().includes(query)
      )
    })
  }, [students, searchQuery, classFilter, statusFilter])

  const metrics = useMemo(() => {
    const total = students.length
    const active = students.filter((s) => s.status === 'Aktif').length
    const male = students.filter((s) => s.jenisKelamin === 'L').length
    const female = students.filter((s) => s.jenisKelamin === 'P').length
    return { total, active, male, female, classCount: classOptions.length }
  }, [students, classOptions.length])

  async function handleSaveStudent(input: StudentInput) {
    setSavingStudent(true)
    try {
      if (demoMode && !isFirebaseConfigured) {
        if (editingStudent) {
          setStudents((prev) => updateDemoStudent(prev, editingStudent.id, input))
          showToast(`Data ${input.nama} berhasil diperbarui (Mode Demo).`)
        } else {
          setStudents((prev) => createDemoStudent(prev, input))
          showToast(`Data ${input.nama} berhasil ditambahkan (Mode Demo).`)
        }
      } else if (editingStudent) {
        await updateStudent(editingStudent.id, input)
        showToast(`Data ${input.nama} berhasil diperbarui.`)
      } else {
        await createStudent(input, user?.uid)
        showToast(`Data ${input.nama} berhasil disimpan ke Firestore.`)
      }
      setFormOpen(false)
      setEditingStudent(null)
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    } finally {
      setSavingStudent(false)
    }
  }

  async function handleConfirmDelete() {
    if (!deletingTarget) return
    setDeletingBusy(true)
    try {
      if (demoMode && !isFirebaseConfigured) {
        setStudents((prev) => deleteDemoStudent(prev, deletingTarget.id))
        showToast(`Data ${deletingTarget.nama} dihapus (Mode Demo).`)
      } else {
        await deleteStudent(deletingTarget.id)
        showToast(`Data ${deletingTarget.nama} berhasil dihapus.`)
      }
      setDeletingTarget(null)
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    } finally {
      setDeletingBusy(false)
    }
  }

  async function handleSignOut() {
    if (!auth) return
    try {
      await signOut(auth)
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    }
  }

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--color-canvas)]">
        <div className="flex items-center gap-3 text-sm font-medium text-[var(--color-ink-muted)]">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--color-brand)] border-t-transparent" />
          Memuat sesi Firebase...
        </div>
      </div>
    )
  }

  if (!isFirebaseConfigured && !demoMode) {
    return <SetupGuideScreen onEnterDemo={handleEnterDemo} />
  }

  if (isFirebaseConfigured && !user) {
    return <AuthView />
  }

  return (
    <div className="min-h-screen bg-[var(--color-canvas)] text-[var(--color-ink)]">
      <header className="sticky top-0 z-30 border-b border-[var(--color-line)] bg-[var(--color-surface)]/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-brand)] text-white">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight">DataSiswa</span>
                {demoMode && !isFirebaseConfigured ? (
                  <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                    Mode Demo Lokal
                  </span>
                ) : (
                  <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
                    Firestore Live
                  </span>
                )}
              </div>
              <p className="hidden text-xs text-[var(--color-ink-subtle)] sm:block">
                Sistem Induk &amp; Administrasi Siswa
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {demoMode && !isFirebaseConfigured ? (
              <button
                id="back-to-setup-btn"
                type="button"
                onClick={() => setDemoMode(false)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-line)] bg-white px-3 py-1.5 text-xs font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-surface-muted)]"
              >
                <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                Panduan Setup Firebase
              </button>
            ) : (
              <>
                <span className="hidden text-xs text-[var(--color-ink-muted)] sm:inline">
                  {user?.email ?? user?.displayName ?? 'Petugas'}
                </span>
                <button
                  id="signout-btn"
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-line)] bg-white px-3 py-1.5 text-xs font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-surface-muted)]"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Keluar
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--color-ink)]">
              Daftar Induk Siswa
            </h1>
            <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
              Kelola data siswa secara real-time dengan sinkronisasi otomatis ke Cloud
              Firestore.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              id="export-csv-btn"
              type="button"
              disabled={filteredStudents.length === 0}
              onClick={() => exportStudentsToCsv(filteredStudents)}
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-line)] bg-white px-3.5 py-2 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-surface-muted)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Ekspor CSV
            </button>
            <button
              id="add-student-btn"
              type="button"
              onClick={() => {
                setEditingStudent(null)
                setFormOpen(true)
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-brand)] px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[var(--color-brand-hover)]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Tambah Siswa
            </button>
          </div>
        </div>

        <section
          aria-label="Ringkasan data siswa"
          className="mt-6 grid grid-cols-2 divide-y divide-[var(--color-line)] overflow-hidden rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] sm:grid-cols-4 sm:divide-x sm:divide-y-0"
        >
          <div className="px-4 py-3.5">
            <p className="text-xs font-medium text-[var(--color-ink-subtle)]">
              Total Siswa
            </p>
            <p className="font-mono-num mt-1 text-2xl font-semibold text-[var(--color-ink)]">
              {metrics.total}
            </p>
          </div>
          <div className="px-4 py-3.5">
            <p className="text-xs font-medium text-[var(--color-ink-subtle)]">
              Status Aktif
            </p>
            <p className="font-mono-num mt-1 text-2xl font-semibold text-emerald-700">
              {metrics.active}
            </p>
          </div>
          <div className="px-4 py-3.5">
            <p className="text-xs font-medium text-[var(--color-ink-subtle)]">
              Laki-laki / Perempuan
            </p>
            <p className="font-mono-num mt-1 text-2xl font-semibold text-[var(--color-ink)]">
              {metrics.male}{' '}
              <span className="text-base font-normal text-[var(--color-ink-subtle)]">/</span>{' '}
              {metrics.female}
            </p>
          </div>
          <div className="px-4 py-3.5">
            <p className="text-xs font-medium text-[var(--color-ink-subtle)]">
              Jumlah Kelas
            </p>
            <p className="font-mono-num mt-1 text-2xl font-semibold text-[var(--color-ink)]">
              {metrics.classCount}
            </p>
          </div>
        </section>

        <section className="mt-6 rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] shadow-xs">
          <div className="flex flex-col gap-3 border-b border-[var(--color-line)] p-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-subtle)]"
                aria-hidden="true"
              />
              <input
                id="search-student-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari berdasarkan nama, NIS, kelas, atau wali..."
                className="w-full rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]/50 py-2 pr-3.5 pl-9 text-sm text-[var(--color-ink)] outline-none transition focus:border-[var(--color-brand)] focus:bg-white focus:ring-2 focus:ring-[var(--color-brand)]/15"
              />
            </div>

            <div className="flex flex-wrap gap-2.5">
              <select
                id="filter-kelas-select"
                aria-label="Filter kelas"
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="rounded-lg border border-[var(--color-line)] bg-white px-3 py-2 text-sm text-[var(--color-ink)] outline-none transition focus:border-[var(--color-brand)]"
              >
                <option value="ALL">Semua Kelas</option>
                {classOptions.map((kelas) => (
                  <option key={kelas} value={kelas}>
                    {kelas}
                  </option>
                ))}
              </select>

              <select
                id="filter-status-select"
                aria-label="Filter status"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'ALL' | StudentStatus)
                }
                className="rounded-lg border border-[var(--color-line)] bg-white px-3 py-2 text-sm text-[var(--color-ink)] outline-none transition focus:border-[var(--color-brand)]"
              >
                <option value="ALL">Semua Status</option>
                {STUDENT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loadError && (
            <div
              role="alert"
              className="m-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
            >
              {loadError}
            </div>
          )}

          {loadingStudents ? (
            <div className="flex items-center justify-center gap-3 py-16 text-sm text-[var(--color-ink-muted)]">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--color-brand)] border-t-transparent" />
              Mengambil data siswa dari Firestore...
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-surface-muted)] text-[var(--color-ink-subtle)]">
                <Users className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-base font-semibold text-[var(--color-ink)]">
                {students.length === 0
                  ? 'Belum ada data siswa'
                  : 'Tidak ada data yang cocok'}
              </h2>
              <p className="mt-1 max-w-sm text-sm text-[var(--color-ink-muted)]">
                {students.length === 0
                  ? 'Mulai tambahkan data siswa pertama Anda menggunakan tombol Tambah Siswa.'
                  : 'Coba ubah kata kunci pencarian atau filter kelas dan status.'}
              </p>
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--color-line)] bg-[var(--color-canvas)]/60 text-xs font-semibold tracking-wide text-[var(--color-ink-subtle)] uppercase">
                      <th className="px-4 py-3">NIS</th>
                      <th className="px-4 py-3">Nama Siswa</th>
                      <th className="px-4 py-3">Kelas</th>
                      <th className="px-4 py-3">L/P</th>
                      <th className="px-4 py-3">Orang Tua / Kontak</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-line)]">
                    {filteredStudents.map((student) => (
                      <tr
                        key={student.id}
                        className="transition-colors hover:bg-[var(--color-canvas)]/50"
                      >
                        <td className="font-mono-num whitespace-nowrap px-4 py-3.5 text-xs font-medium text-[var(--color-ink-muted)]">
                          {student.nis}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-semibold text-[var(--color-ink)]">
                            {student.nama}
                          </div>
                          <div className="mt-0.5 text-xs text-[var(--color-ink-subtle)]">
                            Lahir: {formatIndonesianDate(student.tanggalLahir)}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 font-medium text-[var(--color-ink)]">
                          {student.kelas}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-[var(--color-ink-muted)]">
                          {student.jenisKelamin}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="text-[var(--color-ink)]">
                            {student.namaWali || '—'}
                          </div>
                          <div className="font-mono-num mt-0.5 text-xs text-[var(--color-ink-subtle)]">
                            {student.telepon || '—'}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <StatusBadge status={student.status} />
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingStudent(student)
                                setFormOpen(true)
                              }}
                              aria-label={`Edit ${student.nama}`}
                              className="rounded-lg p-1.5 text-[var(--color-ink-muted)] transition hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-brand)]"
                            >
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingTarget(student)}
                              aria-label={`Hapus ${student.nama}`}
                              className="rounded-lg p-1.5 text-[var(--color-ink-muted)] transition hover:bg-rose-50 hover:text-rose-700"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="divide-y divide-[var(--color-line)] md:hidden">
                {filteredStudents.map((student) => (
                  <article key={student.id} className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-mono-num text-xs text-[var(--color-ink-subtle)]">
                          NIS {student.nis} · {student.kelas} · {student.jenisKelamin}
                        </p>
                        <h3 className="mt-0.5 font-semibold text-[var(--color-ink)]">
                          {student.nama}
                        </h3>
                      </div>
                      <StatusBadge status={student.status} />
                    </div>
                    <div className="mt-2.5 space-y-0.5 text-xs text-[var(--color-ink-muted)]">
                      <p>Wali: {student.namaWali || '—'}</p>
                      <p className="font-mono-num">Telp: {student.telepon || '—'}</p>
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingStudent(student)
                          setFormOpen(true)
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-line)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink)]"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingTarget(student)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Hapus
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}

          <div className="flex items-center justify-between border-t border-[var(--color-line)] px-4 py-3 text-xs text-[var(--color-ink-subtle)]">
            <span>
              Menampilkan{' '}
              <strong className="font-mono-num text-[var(--color-ink)]">
                {filteredStudents.length}
              </strong>{' '}
              dari{' '}
              <strong className="font-mono-num text-[var(--color-ink)]">
                {students.length}
              </strong>{' '}
              siswa
            </span>
            <span>Cloudflare Pages + Firebase</span>
          </div>
        </section>
      </main>

      {formOpen && (
        <StudentFormModal
          key={editingStudent?.id ?? 'new'}
          open={formOpen}
          initialStudent={editingStudent}
          saving={savingStudent}
          onClose={() => {
            setFormOpen(false)
            setEditingStudent(null)
          }}
          onSubmit={handleSaveStudent}
        />
      )}

      <DeleteConfirmModal
        student={deletingTarget}
        deleting={deletingBusy}
        onCancel={() => setDeletingTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`animate-fade-in fixed right-4 bottom-4 z-50 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${
            toast.tone === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-900'
              : 'border-emerald-200 bg-emerald-900 text-white'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  )
}
