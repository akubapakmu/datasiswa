import { onAuthStateChanged, signOut, type User } from 'firebase/auth'
import {
  Bell,
  BookMarked,
  BookOpen,
  ClipboardCheck,
  FolderKanban,
  Home,
  Layers,
  LogOut,
  Moon,
  Settings,
  Sparkles,
  Sun,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { AuthView } from './components/AuthView'
import { DeleteConfirmModal } from './components/DeleteConfirmModal'
import { MuriaLogo } from './components/MuriaLogo'
import { PortalHub } from './components/PortalHub'
import { SetupGuideScreen } from './components/SetupGuideScreen'
import { StudentFormModal } from './components/StudentFormModal'
import { AdministrasiModule } from './components/modules/AdministrasiModule'
import { BankSoalModule } from './components/modules/BankSoalModule'
import { KurikulumModule } from './components/modules/KurikulumModule'
import { PanduanModule } from './components/modules/PanduanModule'
import { PemberitahuanModule } from './components/modules/PemberitahuanModule'
import { PengaturanModule } from './components/modules/PengaturanModule'
import { PenilaianModule } from './components/modules/PenilaianModule'
import { RpmModuleView } from './components/modules/RpmModuleView'
import { auth, isFirebaseConfigured } from './lib/firebase'
import {
  createAnnouncement,
  createJournal,
  createQuestion,
  createRpmModule,
  deleteAnnouncement,
  deleteGrade,
  deleteJournal,
  deleteQuestion,
  deleteRpmModule,
  saveAttendance,
  saveGrade,
  saveUserProfile,
  subscribeAnnouncements,
  subscribeAttendance,
  subscribeGrades,
  subscribeJournals,
  subscribeQuestions,
  subscribeRpmModules,
  subscribeUserProfile,
} from './services/muriaStore'
import {
  createStudent,
  deleteStudent,
  subscribeStudents,
  updateStudent,
} from './services/students'
import type { KurikulumItem } from './types/kurikulum'
import type {
  AnnouncementInput,
  AnnouncementItem,
  AttendanceRecord,
  AttendanceStatus,
  GradeInput,
  GradeRecord,
  MuriaModule,
  QuestionInput,
  QuestionItem,
  RpmModule,
  RpmModuleInput,
  TeachingJournal,
  TeachingJournalInput,
  UserProfile,
} from './types/muria'
import type { Student, StudentInput } from './types/student'
import { getFriendlyErrorMessage } from './utils/format'

interface ToastMessage {
  id: number
  text: string
  tone: 'success' | 'error'
}

const NAV_ITEMS: Array<{
  id: MuriaModule
  label: string
  icon: typeof Home
}> = [
  { id: 'beranda', label: 'Beranda', icon: Home },
  { id: 'administrasi', label: 'Administrasi', icon: FolderKanban },
  { id: 'kurikulum', label: 'Kurikulum', icon: Layers },
  { id: 'rpm', label: 'RPM', icon: Sparkles },
  { id: 'bank-soal', label: 'Bank Soal', icon: BookMarked },
  { id: 'penilaian', label: 'Penilaian', icon: ClipboardCheck },
  { id: 'pemberitahuan', label: 'Info', icon: Bell },
  { id: 'pengaturan', label: 'Pengaturan', icon: Settings },
]

function loadInitialTheme(): 'light' | 'dark' {
  try {
    const saved = window.localStorage.getItem('muriaedu_theme')
    if (saved === 'dark' || saved === 'light') return saved
  } catch {
    // Abaikan jika storage tidak tersedia
  }
  return 'light'
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(loadInitialTheme)
  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured)
  const [publicGuideOpen, setPublicGuideOpen] = useState(false)

  const [activeModule, setActiveModule] = useState<MuriaModule>('beranda')

  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [students, setStudents] = useState<Student[]>([])
  const [loadedUid, setLoadedUid] = useState<string | null>(null)
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [journals, setJournals] = useState<TeachingJournal[]>([])
  const [rpmModules, setRpmModules] = useState<RpmModule[]>([])
  const [questions, setQuestions] = useState<QuestionItem[]>([])
  const [grades, setGrades] = useState<GradeRecord[]>([])
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([])

  const [formOpen, setFormOpen] = useState(false)
  const [editingStudent, setEditingStudent] = useState<Student | null>(null)
  const [savingStudent, setSavingStudent] = useState(false)
  const [deletingTarget, setDeletingTarget] = useState<Student | null>(null)
  const [deletingBusy, setDeletingBusy] = useState(false)

  const [rpmDraftSeed, setRpmDraftSeed] = useState<{
    key: number
    draft: Partial<RpmModuleInput>
  } | null>(null)
  const [soalSeed, setSoalSeed] = useState<{
    key: number
    seed: { mapel: string; kelas: string; topik: string }
  } | null>(null)

  const [toast, setToast] = useState<ToastMessage | null>(null)

  const loadingStudents =
    isFirebaseConfigured && Boolean(user) && loadedUid !== user?.uid

  function showToast(text: string, tone: 'success' | 'error' = 'success') {
    setToast({ id: Date.now(), text, tone })
  }

  function handleToggleTheme() {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark'
      try {
        window.localStorage.setItem('muriaedu_theme', next)
      } catch {
        // Abaikan
      }
      return next
    })
  }

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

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
        setProfile(null)
        setStudents([])
        setAttendance([])
        setJournals([])
        setRpmModules([])
        setQuestions([])
        setGrades([])
        setAnnouncements([])
        setLoadedUid(null)
      }
      setAuthReady(true)
    })
  }, [])

  useEffect(() => {
    if (!isFirebaseConfigured || !user) return

    const activeUid = user.uid
    const handleErr = (error: Error) => {
      showToast(getFriendlyErrorMessage(error), 'error')
      setLoadedUid(activeUid)
    }

    const unsubs = [
      subscribeUserProfile(
        activeUid,
        user.email ?? '',
        user.displayName ?? '',
        setProfile,
        handleErr,
      ),
      subscribeStudents(
        (records) => {
          setStudents(records)
          setLoadedUid(activeUid)
        },
        handleErr,
      ),
      subscribeAttendance(setAttendance, handleErr),
      subscribeJournals(setJournals, handleErr),
      subscribeRpmModules(setRpmModules, handleErr),
      subscribeQuestions(setQuestions, handleErr),
      subscribeGrades(setGrades, handleErr),
      subscribeAnnouncements(setAnnouncements, handleErr),
    ]

    return () => {
      for (const unsub of unsubs) unsub()
    }
  }, [user])

  const effectiveProfile: UserProfile = useMemo(
    () =>
      profile ?? {
        uid: user?.uid ?? '',
        nama: user?.displayName || user?.email?.split('@')[0] || 'Guru MuriaEdu',
        nip: '',
        role: 'Guru Kelas',
        namaSekolah: 'Sekolah MuriaEdu',
        kelasAmpuan: '',
        mataPelajaran: '',
        geminiApiKey: '',
        email: user?.email ?? '',
      },
    [profile, user],
  )

  const latestQuote = useMemo(
    () => announcements.find((item) => item.kategori === 'Quote Hari Ini') ?? null,
    [announcements],
  )

  async function handleSaveStudent(input: StudentInput) {
    setSavingStudent(true)
    try {
      if (editingStudent) {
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

  async function handleConfirmDeleteStudent() {
    if (!deletingTarget) return
    setDeletingBusy(true)
    try {
      await deleteStudent(deletingTarget.id)
      showToast(`Data ${deletingTarget.nama} berhasil dihapus.`)
      setDeletingTarget(null)
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    } finally {
      setDeletingBusy(false)
    }
  }

  async function handleSaveAttendance(
    tanggal: string,
    kelas: string,
    entries: Record<string, AttendanceStatus>,
  ) {
    try {
      await saveAttendance(tanggal, kelas, entries, user?.uid)
      showToast(`Absensi kelas ${kelas} tanggal ${tanggal} tersimpan.`)
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    }
  }

  async function handleCreateJournal(input: TeachingJournalInput) {
    try {
      await createJournal(input, user?.uid)
      showToast('Jurnal mengajar berhasil disimpan.')
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    }
  }

  async function handleDeleteJournal(id: string) {
    try {
      await deleteJournal(id)
      showToast('Jurnal mengajar dihapus.')
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    }
  }

  async function handleCreateRpm(input: RpmModuleInput) {
    try {
      await createRpmModule(input, user?.uid)
      showToast('Modul Ajar / RPM berhasil disimpan.')
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    }
  }

  async function handleDeleteRpm(id: string) {
    try {
      await deleteRpmModule(id)
      showToast('Modul Ajar dihapus.')
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    }
  }

  async function handleCreateQuestion(input: QuestionInput) {
    try {
      await createQuestion(input, user?.uid)
      showToast('Butir soal berhasil disimpan ke Bank Soal.')
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    }
  }

  async function handleDeleteQuestion(id: string) {
    try {
      await deleteQuestion(id)
      showToast('Butir soal dihapus.')
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    }
  }

  async function handleSaveGrade(input: GradeInput) {
    try {
      await saveGrade(input, user?.uid)
      showToast(`Nilai ${input.namaSiswa} (${input.mapel}) berhasil disimpan.`)
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    }
  }

  async function handleDeleteGrade(id: string) {
    try {
      await deleteGrade(id)
      showToast('Rekap nilai dihapus.')
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    }
  }

  async function handleCreateAnnouncement(input: AnnouncementInput) {
    try {
      await createAnnouncement(input, user?.uid)
      showToast('Pemberitahuan berhasil dipublikasikan.')
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    }
  }

  async function handleDeleteAnnouncement(id: string) {
    try {
      await deleteAnnouncement(id)
      showToast('Pemberitahuan dihapus.')
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    }
  }

  async function handleSaveProfile(nextProfile: UserProfile) {
    try {
      await saveUserProfile(nextProfile)
      showToast('Pengaturan profil MuriaEdu berhasil disimpan.')
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    }
  }

  async function handleSignOut() {
    if (!auth) return
    try {
      await signOut(auth)
      setActiveModule('beranda')
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    }
  }

  if (!authReady) {
    return (
      <div className="muria-login-bg flex min-h-screen items-center justify-center text-white">
        <div className="flex items-center gap-3 text-sm font-medium text-emerald-100">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-400 border-t-transparent" />
          Memuat Portal MuriaEdu...
        </div>
      </div>
    )
  }

  if (!isFirebaseConfigured) {
    return <SetupGuideScreen />
  }

  if (!user) {
    if (publicGuideOpen) {
      return <PanduanModule standalone onBack={() => setPublicGuideOpen(false)} />
    }
    return <AuthView onOpenGuide={() => setPublicGuideOpen(true)} />
  }

  return (
    <div className="min-h-screen bg-[var(--color-canvas)] text-[var(--color-ink)]">
      <header className="no-print sticky top-0 z-30 border-b border-[var(--color-line)] bg-[var(--color-surface)]/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveModule('beranda')}
            className="text-left"
          >
            <MuriaLogo size="sm" />
          </button>

          <nav
            aria-label="Navigasi modul MuriaEdu"
            className="hidden items-center gap-1 lg:flex"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const active = activeModule === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveModule(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[var(--color-brand-soft)] text-[var(--color-brand)]'
                      : 'text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {item.label}
                </button>
              )
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setActiveModule('panduan')}
              aria-label="Panduan MuriaEdu"
              className="rounded-xl border border-[var(--color-line)] p-2 text-[var(--color-ink-muted)] transition hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-ink)]"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label="Ganti tema terang atau gelap"
              className="rounded-xl border border-[var(--color-line)] p-2 text-[var(--color-ink-muted)] transition hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-ink)]"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <button
              id="signout-btn"
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-line)] px-3 py-1.5 text-xs font-semibold text-[var(--color-ink)] transition hover:bg-[var(--color-surface-muted)]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>

        <div className="flex gap-1 overflow-x-auto border-t border-[var(--color-line)] px-4 py-2 lg:hidden">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = activeModule === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveModule(item.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-[var(--color-brand)] text-white'
                    : 'text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-muted)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {item.label}
              </button>
            )
          })}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {activeModule === 'beranda' && (
          <PortalHub
            profile={effectiveProfile}
            counts={{
              students: students.length,
              activeStudents: students.filter((s) => s.status === 'Aktif').length,
              journals: journals.length,
              rpm: rpmModules.length,
              questions: questions.length,
              grades: grades.length,
              announcements: announcements.length,
            }}
            quote={latestQuote}
            onSelectModule={setActiveModule}
          />
        )}

        {activeModule === 'administrasi' && (
          <AdministrasiModule
            students={students}
            attendance={attendance}
            journals={journals}
            loadingStudents={loadingStudents}
            onAddStudent={() => {
              setEditingStudent(null)
              setFormOpen(true)
            }}
            onEditStudent={(student) => {
              setEditingStudent(student)
              setFormOpen(true)
            }}
            onDeleteStudent={setDeletingTarget}
            onSaveAttendance={handleSaveAttendance}
            onCreateJournal={handleCreateJournal}
            onDeleteJournal={handleDeleteJournal}
          />
        )}

        {activeModule === 'kurikulum' && (
          <KurikulumModule
            onSendToRpm={(item: KurikulumItem) => {
              const tpText = (item.Data_Tujuan?.tujuan_pembelajaran ?? [])
                .map((tp, i) => `${i + 1}. ${tp}`)
                .join('\n')
              const jp = item.Data_ATP?.alokasi_jp
              setRpmDraftSeed({
                key: Date.now(),
                draft: {
                  judul: item['Materi Pokok'],
                  mapel: item['Mata Pelajaran'],
                  fase: `Fase ${item.Fase}`,
                  kelas: String(item.Kelas),
                  alokasiWaktu: jp ? `${jp} JP (35 menit/JP)` : '2 x 35 menit',
                  capaianPembelajaran: item['Capaian Pembelajaran'] ?? '',
                  tujuanPembelajaran: tpText,
                },
              })
              setActiveModule('rpm')
              showToast(`CP & TP "${item['Materi Pokok']}" dimuat ke Generator RPM.`)
            }}
            onSendToBankSoal={(item: KurikulumItem) => {
              setSoalSeed({
                key: Date.now(),
                seed: {
                  mapel: item['Mata Pelajaran'],
                  kelas: `Kelas ${item.Kelas}`,
                  topik: item['Materi Pokok'],
                },
              })
              setActiveModule('bank-soal')
              showToast(`Topik "${item['Materi Pokok']}" dimuat ke Bank Soal.`)
            }}
          />
        )}

        {activeModule === 'rpm' && (
          <RpmModuleView
            key={rpmDraftSeed?.key ?? 0}
            modules={rpmModules}
            geminiApiKey={effectiveProfile.geminiApiKey}
            initialDraft={rpmDraftSeed?.draft ?? null}
            onCreate={handleCreateRpm}
            onDelete={handleDeleteRpm}
            onNotify={showToast}
          />
        )}

        {activeModule === 'bank-soal' && (
          <BankSoalModule
            key={soalSeed?.key ?? 0}
            questions={questions}
            geminiApiKey={effectiveProfile.geminiApiKey}
            initialSeed={soalSeed?.seed ?? null}
            onCreate={handleCreateQuestion}
            onDelete={handleDeleteQuestion}
            onNotify={showToast}
          />
        )}

        {activeModule === 'penilaian' && (
          <PenilaianModule
            students={students}
            grades={grades}
            onSaveGrade={handleSaveGrade}
            onDeleteGrade={handleDeleteGrade}
          />
        )}

        {activeModule === 'pemberitahuan' && (
          <PemberitahuanModule
            announcements={announcements}
            senderName={effectiveProfile.nama}
            onCreate={handleCreateAnnouncement}
            onDelete={handleDeleteAnnouncement}
          />
        )}

        {activeModule === 'pengaturan' && (
          <PengaturanModule
            key={`${effectiveProfile.uid}-${effectiveProfile.nama}-${effectiveProfile.role}-${effectiveProfile.geminiApiKey}`}
            profile={effectiveProfile}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onSaveProfile={handleSaveProfile}
          />
        )}

        {activeModule === 'panduan' && (
          <PanduanModule onBack={() => setActiveModule('beranda')} />
        )}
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
        onConfirm={handleConfirmDeleteStudent}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`no-print animate-fade-in fixed right-4 bottom-4 z-50 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${
            toast.tone === 'error'
              ? 'border-rose-300 bg-rose-50 text-rose-900'
              : 'border-emerald-700 bg-emerald-950 text-emerald-50'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  )
}
