import {
  BookText,
  CalendarCheck2,
  Download,
  Pencil,
  Plus,
  Save,
  Search,
  Trash2,
  Users,
} from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import {
  ATTENDANCE_STATUSES,
  type AttendanceRecord,
  type AttendanceStatus,
  type TeachingJournal,
  type TeachingJournalInput,
} from '../../types/muria'
import {
  STUDENT_STATUSES,
  type Student,
  type StudentStatus,
} from '../../types/student'
import { exportStudentsToCsv, formatIndonesianDate } from '../../utils/format'
import { StatusBadge } from '../StatusBadge'

type AdminTab = 'siswa' | 'absensi' | 'jurnal'

interface AdministrasiModuleProps {
  students: Student[]
  attendance: AttendanceRecord[]
  journals: TeachingJournal[]
  loadingStudents: boolean
  onAddStudent: () => void
  onEditStudent: (student: Student) => void
  onDeleteStudent: (student: Student) => void
  onSaveAttendance: (
    tanggal: string,
    kelas: string,
    entries: Record<string, AttendanceStatus>,
  ) => Promise<void>
  onCreateJournal: (input: TeachingJournalInput) => Promise<void>
  onDeleteJournal: (id: string) => Promise<void>
}

export function AdministrasiModule({
  students,
  attendance,
  journals,
  loadingStudents,
  onAddStudent,
  onEditStudent,
  onDeleteStudent,
  onSaveAttendance,
  onCreateJournal,
  onDeleteJournal,
}: AdministrasiModuleProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('siswa')

  // Student filters
  const [searchQuery, setSearchQuery] = useState('')
  const [classFilter, setClassFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState<'ALL' | StudentStatus>('ALL')

  // Attendance state
  const [attDate, setAttDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [attClass, setAttClass] = useState('')
  const [draftEntries, setDraftEntries] = useState<Record<string, AttendanceStatus>>({})
  const [savingAtt, setSavingAtt] = useState(false)

  // Journal form state
  const [journalForm, setJournalForm] = useState<TeachingJournalInput>(() => ({
    tanggal: new Date().toISOString().slice(0, 10),
    kelas: '',
    mapel: '',
    materi: '',
    kegiatan: '',
    catatan: '',
  }))
  const [savingJournal, setSavingJournal] = useState(false)

  const classOptions = useMemo(() => {
    const unique = new Set(students.map((s) => s.kelas).filter(Boolean))
    return Array.from(unique).sort((a, b) => a.localeCompare(b, 'id'))
  }, [students])

  const selectedAttClass = attClass || classOptions[0] || ''

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return students.filter((student) => {
      if (classFilter !== 'ALL' && student.kelas !== classFilter) return false
      if (statusFilter !== 'ALL' && student.status !== statusFilter) return false
      if (!q) return true
      return (
        student.nama.toLowerCase().includes(q) ||
        student.nis.toLowerCase().includes(q) ||
        student.kelas.toLowerCase().includes(q) ||
        student.namaWali.toLowerCase().includes(q)
      )
    })
  }, [students, searchQuery, classFilter, statusFilter])

  const attStudents = useMemo(
    () =>
      students.filter(
        (s) => s.status === 'Aktif' && (!selectedAttClass || s.kelas === selectedAttClass),
      ),
    [students, selectedAttClass],
  )

  const existingAttendance = useMemo(
    () =>
      attendance.find(
        (item) => item.tanggal === attDate && item.kelas === selectedAttClass,
      ),
    [attendance, attDate, selectedAttClass],
  )

  function getStudentStatus(studentId: string): AttendanceStatus {
    return draftEntries[studentId] ?? existingAttendance?.entries[studentId] ?? 'Hadir'
  }

  async function handleSubmitAttendance() {
    if (!selectedAttClass || attStudents.length === 0) return
    setSavingAtt(true)
    try {
      const payload: Record<string, AttendanceStatus> = {}
      for (const s of attStudents) {
        payload[s.id] = getStudentStatus(s.id)
      }
      await onSaveAttendance(attDate, selectedAttClass, payload)
      setDraftEntries({})
    } finally {
      setSavingAtt(false)
    }
  }

  async function handleSubmitJournal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!journalForm.materi.trim()) return
    setSavingJournal(true)
    try {
      await onCreateJournal({
        ...journalForm,
        kelas: journalForm.kelas.trim() || selectedAttClass || 'Umum',
      })
      setJournalForm({
        tanggal: new Date().toISOString().slice(0, 10),
        kelas: journalForm.kelas,
        mapel: journalForm.mapel,
        materi: '',
        kegiatan: '',
        catatan: '',
      })
    } finally {
      setSavingJournal(false)
    }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-ink)]">
            Administrasi Kelas
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
            Kelola Buku Induk Siswa, Absensi Harian, dan Jurnal Mengajar secara real-time.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] p-1">
          <button
            id="admin-tab-siswa"
            type="button"
            onClick={() => setActiveTab('siswa')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              activeTab === 'siswa'
                ? 'bg-[var(--color-brand)] text-[var(--color-brand-ink)]'
                : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            Data Siswa ({students.length})
          </button>
          <button
            id="admin-tab-absensi"
            type="button"
            onClick={() => setActiveTab('absensi')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              activeTab === 'absensi'
                ? 'bg-[var(--color-brand)] text-[var(--color-brand-ink)]'
                : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            <CalendarCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
            Absensi Harian
          </button>
          <button
            id="admin-tab-jurnal"
            type="button"
            onClick={() => setActiveTab('jurnal')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              activeTab === 'jurnal'
                ? 'bg-[var(--color-brand)] text-[var(--color-brand-ink)]'
                : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            <BookText className="h-3.5 w-3.5" aria-hidden="true" />
            Jurnal Mengajar ({journals.length})
          </button>
        </div>
      </div>

      {activeTab === 'siswa' && (
        <section className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] shadow-xs">
          <div className="flex flex-col gap-3 border-b border-[var(--color-line)] p-4 lg:flex-row lg:items-center">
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
                className="w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] py-2 pr-3.5 pl-9 text-sm text-[var(--color-ink)] outline-none transition focus:border-[var(--color-brand)]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                id="filter-kelas-select"
                aria-label="Filter kelas"
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-ink)] outline-none"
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
                onChange={(e) => setStatusFilter(e.target.value as 'ALL' | StudentStatus)}
                className="rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-ink)] outline-none"
              >
                <option value="ALL">Semua Status</option>
                {STUDENT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <button
                id="export-csv-btn"
                type="button"
                disabled={filteredStudents.length === 0}
                onClick={() => exportStudentsToCsv(filteredStudents)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-line)] px-3 py-2 text-xs font-semibold text-[var(--color-ink)] transition hover:bg-[var(--color-surface-muted)] disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                CSV
              </button>

              <button
                id="add-student-btn"
                type="button"
                onClick={onAddStudent}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--color-brand)] px-3.5 py-2 text-xs font-semibold text-[var(--color-brand-ink)] transition hover:bg-[var(--color-brand-hover)]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Tambah Siswa
              </button>
            </div>
          </div>

          {loadingStudents ? (
            <div className="flex items-center justify-center gap-3 py-14 text-sm text-[var(--color-ink-muted)]">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--color-brand)] border-t-transparent" />
              Memuat data siswa dari Firestore...
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="px-4 py-14 text-center">
              <p className="text-sm font-semibold text-[var(--color-ink)]">
                {students.length === 0
                  ? 'Belum ada data siswa di Firestore'
                  : 'Tidak ada data siswa yang cocok'}
              </p>
              <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
                Tambahkan siswa pertama melalui tombol Tambah Siswa.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-line)] bg-[var(--color-canvas)] text-xs font-semibold tracking-wide text-[var(--color-ink-subtle)] uppercase">
                    <th className="px-4 py-3">NIS</th>
                    <th className="px-4 py-3">Nama Siswa</th>
                    <th className="px-4 py-3">Kelas</th>
                    <th className="px-4 py-3">L/P</th>
                    <th className="px-4 py-3">Wali &amp; Kontak</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-line)]">
                  {filteredStudents.map((student) => (
                    <tr
                      key={student.id}
                      className="transition-colors hover:bg-[var(--color-canvas)]/60"
                    >
                      <td className="font-mono-num whitespace-nowrap px-4 py-3 text-xs text-[var(--color-ink-muted)]">
                        {student.nis}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[var(--color-ink)]">
                          {student.nama}
                        </div>
                        <div className="text-xs text-[var(--color-ink-subtle)]">
                          Lahir: {formatIndonesianDate(student.tanggalLahir)}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-medium">
                        {student.kelas}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-[var(--color-ink-muted)]">
                        {student.jenisKelamin}
                      </td>
                      <td className="px-4 py-3">
                        <div>{student.namaWali || '—'}</div>
                        <div className="font-mono-num text-xs text-[var(--color-ink-subtle)]">
                          {student.telepon || '—'}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <StatusBadge status={student.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEditStudent(student)}
                            aria-label={`Edit ${student.nama}`}
                            className="rounded-lg p-1.5 text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-brand)]"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteStudent(student)}
                            aria-label={`Hapus ${student.nama}`}
                            className="rounded-lg p-1.5 text-[var(--color-ink-muted)] hover:bg-rose-500/10 hover:text-rose-600"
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
          )}
        </section>
      )}

      {activeTab === 'absensi' && (
        <section className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-5 shadow-xs">
          <div className="flex flex-col gap-3 border-b border-[var(--color-line)] pb-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-wrap gap-3">
              <div>
                <label
                  htmlFor="att-date"
                  className="mb-1 block text-xs font-semibold text-[var(--color-ink-muted)]"
                >
                  Tanggal Absensi
                </label>
                <input
                  id="att-date"
                  type="date"
                  value={attDate}
                  onChange={(e) => {
                    setAttDate(e.target.value)
                    setDraftEntries({})
                  }}
                  className="rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-ink)] outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="att-class"
                  className="mb-1 block text-xs font-semibold text-[var(--color-ink-muted)]"
                >
                  Kelas
                </label>
                <select
                  id="att-class"
                  value={selectedAttClass}
                  onChange={(e) => {
                    setAttClass(e.target.value)
                    setDraftEntries({})
                  }}
                  className="rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-ink)] outline-none"
                >
                  {classOptions.length === 0 && <option value="">Belum ada kelas</option>}
                  {classOptions.map((kelas) => (
                    <option key={kelas} value={kelas}>
                      {kelas}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              id="save-attendance-btn"
              type="button"
              disabled={savingAtt || attStudents.length === 0}
              onClick={handleSubmitAttendance}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-brand)] px-4 py-2 text-sm font-semibold text-[var(--color-brand-ink)] transition hover:bg-[var(--color-brand-hover)] disabled:opacity-50"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              {savingAtt ? 'Menyimpan...' : 'Simpan Absensi'}
            </button>
          </div>

          {attStudents.length === 0 ? (
            <p className="py-10 text-center text-sm text-[var(--color-ink-muted)]">
              Tambahkan siswa berstatus Aktif di tab Data Siswa untuk mengisi absensi
              harian.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[var(--color-line)]">
              {attStudents.map((student) => {
                const current = getStudentStatus(student.id)
                return (
                  <li
                    key={student.id}
                    className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[var(--color-ink)]">
                        {student.nama}
                      </p>
                      <p className="font-mono-num text-xs text-[var(--color-ink-subtle)]">
                        NIS {student.nis} · {student.kelas}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {ATTENDANCE_STATUSES.map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() =>
                            setDraftEntries((prev) => ({ ...prev, [student.id]: status }))
                          }
                          className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                            current === status
                              ? 'bg-[var(--color-brand)] text-[var(--color-brand-ink)]'
                              : 'border border-[var(--color-line)] text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-muted)]'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      )}

      {activeTab === 'jurnal' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <form
            onSubmit={handleSubmitJournal}
            className="space-y-3.5 rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-5 shadow-xs lg:col-span-5"
          >
            <h2 className="text-base font-bold text-[var(--color-ink)]">
              Catat Jurnal Mengajar
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-muted)]">
                  Tanggal
                </label>
                <input
                  type="date"
                  required
                  value={journalForm.tanggal}
                  onChange={(e) =>
                    setJournalForm({ ...journalForm, tanggal: e.target.value })
                  }
                  className="w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-ink)] outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-muted)]">
                  Kelas
                </label>
                <input
                  type="text"
                  required
                  value={journalForm.kelas}
                  onChange={(e) =>
                    setJournalForm({ ...journalForm, kelas: e.target.value })
                  }
                  placeholder="Contoh: XII IPA 1"
                  className="w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-ink)] outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-muted)]">
                Mata Pelajaran
              </label>
              <input
                type="text"
                required
                value={journalForm.mapel}
                onChange={(e) =>
                  setJournalForm({ ...journalForm, mapel: e.target.value })
                }
                placeholder="Contoh: Matematika"
                className="w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-ink)] outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-muted)]">
                Materi Pokok
              </label>
              <input
                type="text"
                required
                value={journalForm.materi}
                onChange={(e) =>
                  setJournalForm({ ...journalForm, materi: e.target.value })
                }
                placeholder="Topik yang diajarkan"
                className="w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-ink)] outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-muted)]">
                Ringkasan Kegiatan &amp; Catatan
              </label>
              <textarea
                rows={3}
                value={journalForm.kegiatan}
                onChange={(e) =>
                  setJournalForm({ ...journalForm, kegiatan: e.target.value })
                }
                placeholder="Aktivitas belajar, kendala, atau tindak lanjut..."
                className="w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-ink)] outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={savingJournal}
              className="w-full rounded-xl bg-[var(--color-brand)] px-4 py-2.5 text-sm font-semibold text-[var(--color-brand-ink)] transition hover:bg-[var(--color-brand-hover)] disabled:opacity-50"
            >
              {savingJournal ? 'Menyimpan...' : 'Simpan Jurnal ke Firestore'}
            </button>
          </form>

          <section className="space-y-3 lg:col-span-7">
            {journals.length === 0 ? (
              <div className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-10 text-center text-sm text-[var(--color-ink-muted)]">
                Belum ada catatan jurnal mengajar tersimpan.
              </div>
            ) : (
              journals.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-4 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono-num text-xs text-[var(--color-brand)]">
                        {formatIndonesianDate(item.tanggal)} · {item.kelas} · {item.mapel}
                      </p>
                      <h3 className="mt-1 text-base font-bold text-[var(--color-ink)]">
                        {item.materi}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteJournal(item.id)}
                      aria-label={`Hapus jurnal ${item.materi}`}
                      className="rounded-lg p-1.5 text-[var(--color-ink-subtle)] hover:bg-rose-500/10 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  {item.kegiatan && (
                    <p className="mt-2 whitespace-pre-line text-sm text-[var(--color-ink-muted)]">
                      {item.kegiatan}
                    </p>
                  )}
                </article>
              ))
            )}
          </section>
        </div>
      )}
    </div>
  )
}
