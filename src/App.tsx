import { onAuthStateChanged, signOut, type User } from 'firebase/auth'
import { useEffect, useMemo, useState } from 'react'
import { AuthView } from './components/AuthView'
import { DeleteConfirmModal } from './components/DeleteConfirmModal'
import { MuriaLogo } from './components/MuriaLogo'
import { PendingApprovalScreen } from './components/PendingApprovalScreen'
import { PortalHub } from './components/PortalHub'
import { SetupGuideScreen } from './components/SetupGuideScreen'
import { StudentFormModal } from './components/StudentFormModal'
import { AdministrasiModule } from './components/modules/AdministrasiModule'
import { BankSoalModule } from './components/modules/BankSoalModule'
import { KalenderModule } from './components/modules/KalenderModule'
import { KurikulumModule } from './components/modules/KurikulumModule'
import { PanduanModule } from './components/modules/PanduanModule'
import { PemberitahuanModule } from './components/modules/PemberitahuanModule'
import { PengaturanModule } from './components/modules/PengaturanModule'
import { PenilaianModule } from './components/modules/PenilaianModule'
import { RpmModuleView } from './components/modules/RpmModuleView'
import { SuperAdminModule } from './components/modules/SuperAdminModule'
import { Icon, type IconName } from './components/ui/Icon'
import { Button } from './components/ui/primitives'
import { auth, isFirebaseConfigured } from './lib/firebase'
import type { BeforeInstallPromptEvent } from './lib/pwa'
import {
  applyStudentPromotion,
  createClassBookEntry,
  createSchedule,
  deleteClassBookEntry,
  deleteFormativeGrade,
  deleteSchedule,
  saveFormativeGrade,
  subscribeClassBooks,
  subscribeFormativeGrades,
  subscribeSchedules,
} from './services/booksStore'
import {
  claimInitialSuperAdmin,
  createAnnouncement,
  createCustomKaldikEvent,
  createJournal,
  createQuestion,
  createRpmModule,
  deleteAnnouncement,
  deleteCustomKaldikEvent,
  deleteGrade,
  deleteJournal,
  deleteQuestion,
  deleteRpmModule,
  deleteUserProfile,
  saveAttendance,
  saveGrade,
  saveUserProfile,
  submitPublicRegistrationProfile,
  subscribeAllUsers,
  subscribeAnnouncements,
  subscribeAttendance,
  subscribeBootstrapConfig,
  subscribeCustomKaldikEvents,
  subscribeGrades,
  subscribeJournals,
  subscribeQuestions,
  subscribeRpmModules,
  subscribeUserProfile,
  updateUserApprovalAndRole,
} from './services/muriaStore'
import {
  createStudent,
  deleteStudent,
  subscribeStudents,
  updateStudent,
} from './services/students'
import type {
  ClassBookEntry,
  ClassBookEntryInput,
  ClassSchedule,
  ClassScheduleInput,
  FormativeGradeInput,
  FormativeGradeRecord,
} from './types/books'
import type { KurikulumItem } from './types/kurikulum'
import type {
  AnnouncementInput,
  AnnouncementItem,
  ApprovalStatus,
  AttendanceRecord,
  AttendanceStatus,
  BootstrapConfig,
  CustomKaldikEvent,
  CustomKaldikEventInput,
  GradeInput,
  GradeRecord,
  MuriaModule,
  QuestionInput,
  QuestionItem,
  RegistrationPayload,
  RpmModule,
  RpmModuleInput,
  TeachingJournal,
  TeachingJournalInput,
  UserProfile,
  UserRole,
} from './types/muria'
import type { Student, StudentInput, StudentStatus } from './types/student'
import { getFriendlyErrorMessage } from './utils/format'

interface ToastMessage {
  id: number
  text: string
  tone: 'success' | 'error'
}

interface NavGroup {
  heading: string
  items: Array<{
    id: MuriaModule
    label: string
    icon: IconName
    adminOnly?: boolean
  }>
}

const NAV_GROUPS: NavGroup[] = [
  {
    heading: 'Overview',
    items: [{ id: 'beranda', label: 'Ringkasan', icon: 'home' }],
  },
  {
    heading: 'Akademik',
    items: [
      { id: 'administrasi', label: 'Administrasi Kelas', icon: 'folder' },
      { id: 'rpm', label: 'Generator RPM', icon: 'sparkles' },
      { id: 'bank-soal', label: 'Bank Soal', icon: 'book' },
      { id: 'penilaian', label: 'Penilaian (SANDI)', icon: 'clipboard' },
    ],
  },
  {
    heading: 'Referensi',
    items: [
      { id: 'kurikulum', label: 'Kurikulum CP/TP/ATP', icon: 'layers' },
      { id: 'kalender', label: 'Kalender Pendidikan', icon: 'calendar' },
      { id: 'pemberitahuan', label: 'Pemberitahuan', icon: 'bell' },
    ],
  },
  {
    heading: 'Sistem',
    items: [
      { id: 'superadmin', label: 'Super Admin', icon: 'shield', adminOnly: true },
      { id: 'pengaturan', label: 'Pengaturan', icon: 'settings' },
      { id: 'panduan', label: 'Panduan', icon: 'file' },
    ],
  },
]

const MODULE_TITLES: Record<MuriaModule, string> = {
  beranda: 'Ringkasan',
  administrasi: 'Administrasi Kelas',
  kurikulum: 'Kurikulum CP / TP / ATP',
  kalender: 'Kalender Pendidikan',
  rpm: 'Generator RPM',
  'bank-soal': 'Bank Soal',
  penilaian: 'Penilaian (SANDI)',
  pemberitahuan: 'Pemberitahuan',
  superadmin: 'Super Admin',
  pengaturan: 'Pengaturan',
  panduan: 'Panduan',
}

function loadInitialTheme(): 'light' | 'dark' {
  try {
    const saved = window.localStorage.getItem('muriaedu_theme')
    if (saved === 'dark' || saved === 'light') return saved
  } catch {
    // Abaikan jika storage tidak tersedia
  }
  return 'light'
}

function loadInitialModule(): MuriaModule {
  try {
    const param = new URLSearchParams(window.location.search).get('modul')
    if (
      param === 'administrasi' ||
      param === 'kurikulum' ||
      param === 'kalender' ||
      param === 'rpm' ||
      param === 'bank-soal' ||
      param === 'penilaian'
    ) {
      return param
    }
  } catch {
    // Abaikan
  }
  return 'beranda'
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(loadInitialTheme)
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(
    null,
  )
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured)
  const [publicGuideOpen, setPublicGuideOpen] = useState(false)

  const [bootstrap, setBootstrap] = useState<BootstrapConfig | null>(null)
  const [bootstrapReady, setBootstrapReady] = useState(false)

  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [profileExists, setProfileExists] = useState(false)
  const [profileReady, setProfileReady] = useState(false)

  const [activeModule, setActiveModule] = useState<MuriaModule>(loadInitialModule)

  const [allUsers, setAllUsers] = useState<UserProfile[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [schedules, setSchedules] = useState<ClassSchedule[]>([])
  const [bookEntries, setBookEntries] = useState<ClassBookEntry[]>([])
  const [loadedUid, setLoadedUid] = useState<string | null>(null)
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [journals, setJournals] = useState<TeachingJournal[]>([])
  const [rpmModules, setRpmModules] = useState<RpmModule[]>([])
  const [questions, setQuestions] = useState<QuestionItem[]>([])
  const [grades, setGrades] = useState<GradeRecord[]>([])
  const [formativeGrades, setFormativeGrades] = useState<FormativeGradeRecord[]>([])
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([])
  const [customKaldik, setCustomKaldik] = useState<CustomKaldikEvent[]>([])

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

  const isBootstrapAdmin = Boolean(
    user && bootstrap && bootstrap.superAdminUid === user.uid,
  )
  const isSuperAdmin = Boolean(
    isBootstrapAdmin ||
      (profile?.role === 'Super Admin' && profile?.approvalStatus === 'approved'),
  )
  const isApproved = Boolean(
    isSuperAdmin || profile?.approvalStatus === 'approved',
  )

  const loadingStudents =
    isFirebaseConfigured && Boolean(user) && isApproved && loadedUid !== user?.uid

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

  async function handleInstallApp() {
    if (!installPrompt) return
    await installPrompt.prompt()
    const choice = await installPrompt.userChoice
    if (choice.outcome === 'accepted') {
      showToast('MuriaEdu berhasil dipasang sebagai aplikasi.')
    }
    setInstallPrompt(null)
  }

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    function onBeforeInstallPrompt(event: Event) {
      event.preventDefault()
      setInstallPrompt(event as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt)
    return () =>
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt)
  }, [])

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
        setBootstrap(null)
        setBootstrapReady(false)
        setProfile(null)
        setProfileExists(false)
        setProfileReady(false)
        setAllUsers([])
        setStudents([])
        setSchedules([])
        setBookEntries([])
        setAttendance([])
        setJournals([])
        setRpmModules([])
        setQuestions([])
        setGrades([])
        setFormativeGrades([])
        setAnnouncements([])
        setCustomKaldik([])
        setLoadedUid(null)
      }
      setAuthReady(true)
    })
  }, [])

  useEffect(() => {
    if (!isFirebaseConfigured || !user) return

    const unsubBootstrap = subscribeBootstrapConfig(
      (cfg) => {
        setBootstrap(cfg)
        setBootstrapReady(true)
      },
      () => {
        setBootstrapReady(true)
      },
    )

    const unsubProfile = subscribeUserProfile(
      user.uid,
      user.email ?? '',
      user.displayName ?? '',
      (nextProfile, exists) => {
        setProfile(nextProfile)
        setProfileExists(exists)
        setProfileReady(true)
      },
      (error) => {
        showToast(getFriendlyErrorMessage(error), 'error')
        setProfileReady(true)
      },
    )

    return () => {
      unsubBootstrap()
      unsubProfile()
    }
  }, [user])

  useEffect(() => {
    if (!isFirebaseConfigured || !user || !isApproved) return

    const activeUid = user.uid
    const handleErr = (error: Error) => {
      showToast(getFriendlyErrorMessage(error), 'error')
      setLoadedUid(activeUid)
    }

    const unsubs = [
      subscribeStudents(
        (records) => {
          setStudents(records)
          setLoadedUid(activeUid)
        },
        handleErr,
      ),
      subscribeSchedules(setSchedules, handleErr),
      subscribeClassBooks(setBookEntries, handleErr),
      subscribeAttendance(setAttendance, handleErr),
      subscribeJournals(setJournals, handleErr),
      subscribeRpmModules(setRpmModules, handleErr),
      subscribeQuestions(setQuestions, handleErr),
      subscribeGrades(setGrades, handleErr),
      subscribeFormativeGrades(setFormativeGrades, handleErr),
      subscribeAnnouncements(setAnnouncements, handleErr),
      subscribeCustomKaldikEvents(setCustomKaldik, handleErr),
    ]

    if (isSuperAdmin) {
      unsubs.push(subscribeAllUsers(setAllUsers, handleErr))
    }

    return () => {
      for (const unsub of unsubs) unsub()
    }
  }, [user, isApproved, isSuperAdmin])

  const effectiveProfile: UserProfile = useMemo(
    () =>
      profile ?? {
        uid: user?.uid ?? '',
        nama: user?.displayName || user?.email?.split('@')[0] || 'Pengguna MuriaEdu',
        nip: '',
        role: isBootstrapAdmin ? 'Super Admin' : 'Guru Kelas',
        approvalStatus: isBootstrapAdmin ? 'approved' : 'pending',
        npsn: '',
        namaSekolah: 'Kabupaten Kudus',
        bentukSekolah: '',
        kecamatan: '',
        desa: '',
        kodePos: '',
        alamatSekolah: '',
        kelasAmpuan: '',
        mataPelajaran: '',
        geminiApiKey: '',
        email: user?.email ?? '',
      },
    [profile, user, isBootstrapAdmin],
  )

  const pendingUsersCount = useMemo(
    () => allUsers.filter((u) => u.approvalStatus === 'pending').length,
    [allUsers],
  )

  const latestQuote = useMemo(
    () => announcements.find((item) => item.kategori === 'Quote Hari Ini') ?? null,
    [announcements],
  )

  async function handleClaimSuperAdmin(nama: string) {
    if (!user) return
    try {
      await claimInitialSuperAdmin(user.uid, user.email ?? '', nama)
      showToast('Akun Anda resmi aktif sebagai Super Admin Utama MuriaEdu.')
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    }
  }

  async function handleSubmitPendingProfile(payload: RegistrationPayload) {
    if (!user) return
    try {
      await submitPublicRegistrationProfile(user.uid, payload)
      showToast('Pengajuan pendaftaran terkirim. Menunggu persetujuan Super Admin.')
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    }
  }

  async function handleUpdateUserApproval(
    targetUid: string,
    status: ApprovalStatus,
    role: UserRole,
    note?: string,
  ) {
    try {
      await updateUserApprovalAndRole(
        targetUid,
        status,
        role,
        user?.email ?? 'Super Admin',
        note ?? '',
      )
      showToast(
        status === 'approved'
          ? `Akun disetujui dengan peran ${role}.`
          : 'Status pengguna berhasil diperbarui.',
      )
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    }
  }

  async function handleDeleteUser(targetUid: string) {
    try {
      await deleteUserProfile(targetUid)
      showToast('Profil pengguna dihapus dari daftar.')
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    }
  }

  async function handleSaveStudent(input: StudentInput) {
    setSavingStudent(true)
    try {
      if (editingStudent) {
        await updateStudent(editingStudent.id, input)
        showToast(`Data ${input.nama} berhasil diperbarui.`)
      } else {
        await createStudent(input, user?.uid)
        showToast(`Data ${input.nama} berhasil disimpan.`)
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

  async function handleCreateSchedule(input: ClassScheduleInput) {
    try {
      await createSchedule(input, user?.uid)
      showToast(`Jadwal ${input.mapel} (${input.hari}) disimpan.`)
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    }
  }

  async function handleDeleteSchedule(id: string) {
    try {
      await deleteSchedule(id)
      showToast('Jadwal dihapus.')
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    }
  }

  async function handleSaveAttendance(
    tanggal: string,
    kelas: string,
    entries: Record<string, AttendanceStatus>,
  ) {
    try {
      await saveAttendance(tanggal, kelas, entries, user?.uid)
      showToast(`Daftar hadir kelas ${kelas} tanggal ${tanggal} tersimpan.`)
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

  async function handleCreateBookEntry(input: ClassBookEntryInput) {
    try {
      await createClassBookEntry(input, user?.uid)
      showToast(`Catatan "${input.judul}" berhasil disimpan.`)
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    }
  }

  async function handleDeleteBookEntry(id: string) {
    try {
      await deleteClassBookEntry(id)
      showToast('Catatan berhasil dihapus.')
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    }
  }

  async function handlePromoteStudent(
    studentId: string,
    nextKelas: string,
    nextStatus: StudentStatus,
    logEntry: ClassBookEntryInput,
  ) {
    try {
      await applyStudentPromotion(studentId, nextKelas, nextStatus, logEntry, user?.uid)
      showToast('Kenaikan / kelulusan siswa berhasil ditetapkan.')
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
      showToast(`Nilai sumatif ${input.namaSiswa} (${input.mapel}) disimpan.`)
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    }
  }

  async function handleDeleteGrade(id: string) {
    try {
      await deleteGrade(id)
      showToast('Nilai sumatif dihapus.')
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    }
  }

  async function handleSaveFormative(input: FormativeGradeInput) {
    try {
      await saveFormativeGrade(input, user?.uid)
      showToast(`Nilai formatif ${input.targetKode} (${input.namaSiswa}) disimpan.`)
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    }
  }

  async function handleDeleteFormative(id: string) {
    try {
      await deleteFormativeGrade(id)
      showToast('Nilai formatif dihapus.')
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

  async function handleCreateKaldikEvent(input: CustomKaldikEventInput) {
    try {
      await createCustomKaldikEvent(input, user?.uid)
      showToast('Agenda Kaldik sekolah berhasil ditambahkan.')
    } catch (error) {
      showToast(getFriendlyErrorMessage(error), 'error')
    }
  }

  async function handleDeleteKaldikEvent(id: string) {
    try {
      await deleteCustomKaldikEvent(id)
      showToast('Agenda Kaldik dihapus.')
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

  if (!authReady || (user && (!profileReady || !bootstrapReady))) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--color-canvas)] text-[var(--color-ink)]">
        <div className="flex items-center gap-3 text-xs font-medium text-[var(--color-ink-muted)]">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--color-ink)] border-t-transparent" />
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

  if (!isApproved) {
    return (
      <PendingApprovalScreen
        email={user.email ?? ''}
        displayName={user.displayName ?? ''}
        profile={profile}
        profileExists={profileExists}
        bootstrap={bootstrap}
        bootstrapReady={bootstrapReady}
        onClaimSuperAdmin={handleClaimSuperAdmin}
        onSubmitProfile={handleSubmitPendingProfile}
        onSignOut={handleSignOut}
      />
    )
  }

  function selectModule(mod: MuriaModule) {
    setActiveModule(mod)
    setMobileNavOpen(false)
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[var(--color-surface)]">
      <div className="flex h-14 items-center justify-between border-b border-[var(--color-line)] px-4">
        <button type="button" onClick={() => selectModule('beranda')} className="text-left">
          <MuriaLogo size="sm" subtitle="Kabupaten Kudus" />
        </button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Tutup navigasi"
          className="lg:hidden"
        >
          <Icon name="close" size={16} />
        </Button>
      </div>

      <nav aria-label="Navigasi Portal MuriaEdu" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter(
            (item) => !item.adminOnly || isSuperAdmin,
          )
          if (visibleItems.length === 0) return null
          return (
            <div key={group.heading}>
              <p className="mb-1.5 px-2.5 text-[10px] font-semibold tracking-wider text-[var(--color-ink-subtle)] uppercase">
                {group.heading}
              </p>
              <div className="space-y-0.5">
                {visibleItems.map((item) => {
                  const active = activeModule === item.id
                  return (
                    <button
                      key={item.id}
                      id={`nav-${item.id}`}
                      type="button"
                      onClick={() => selectModule(item.id)}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition ${
                        active
                          ? 'bg-[var(--color-brand)] text-[var(--color-brand-ink)]'
                          : 'text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-ink)]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon name={item.icon} size={15} />
                        {item.label}
                      </span>
                      {item.id === 'superadmin' && pendingUsersCount > 0 && (
                        <span
                          className={`font-mono-num rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            active
                              ? 'bg-[var(--color-brand-ink)] text-[var(--color-brand)]'
                              : 'bg-[var(--color-brand)] text-[var(--color-brand-ink)]'
                          }`}
                        >
                          {pendingUsersCount}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </nav>

      <div className="border-t border-[var(--color-line)] p-3">
        <div className="rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2">
          <p className="truncate text-xs font-semibold text-[var(--color-ink)]">
            {effectiveProfile.nama}
          </p>
          <p className="truncate text-[11px] text-[var(--color-ink-subtle)]">
            {effectiveProfile.role}
            {effectiveProfile.namaSekolah ? ` · ${effectiveProfile.namaSekolah}` : ''}
          </p>
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-[var(--color-canvas)] text-[var(--color-ink)]">
      <aside className="no-print hidden w-60 shrink-0 border-r border-[var(--color-line)] lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {mobileNavOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex bg-black/45 lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileNavOpen(false)
          }}
        >
          <div className="h-full w-64 border-r border-[var(--color-line)] shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[var(--color-line)] bg-[var(--color-surface)]/95 px-4 backdrop-blur-xs sm:px-6">
          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden"
            >
              <Icon name="menu" size={16} />
            </Button>
            <div className="flex items-center gap-1.5 text-xs">
              <span className="hidden font-semibold text-[var(--color-ink-subtle)] sm:inline">
                MuriaEdu
              </span>
              <span className="hidden text-[var(--color-ink-subtle)] sm:inline">/</span>
              <span className="font-semibold text-[var(--color-ink)]">
                {MODULE_TITLES[activeModule]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {installPrompt && (
              <Button id="install-app-btn" size="sm" onClick={() => void handleInstallApp()}>
                <Icon name="download" size={14} />
                <span className="hidden sm:inline">Pasang Aplikasi</span>
              </Button>
            )}
            <Button
              variant="outline"
              size="icon"
              onClick={handleToggleTheme}
              aria-label="Ganti tema terang atau gelap"
            >
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={15} />
            </Button>
            <Button
              id="signout-btn"
              variant="outline"
              size="sm"
              onClick={() => void handleSignOut()}
            >
              <Icon name="logout" size={14} />
              <span className="hidden sm:inline">Keluar</span>
            </Button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-7">
          {activeModule === 'beranda' && (
            <PortalHub
              profile={effectiveProfile}
              isSuperAdmin={isSuperAdmin}
              counts={{
                students: students.length,
                activeStudents: students.filter((s) => s.status === 'Aktif').length,
                journals: journals.length,
                bookEntries: bookEntries.length,
                rpm: rpmModules.length,
                questions: questions.length,
                grades: grades.length,
                formativeGrades: formativeGrades.length,
                announcements: announcements.length,
                pendingUsers: pendingUsersCount,
              }}
              quote={latestQuote}
              onSelectModule={selectModule}
            />
          )}

          {activeModule === 'administrasi' && (
            <AdministrasiModule
              students={students}
              schedules={schedules}
              attendance={attendance}
              journals={journals}
              bookEntries={bookEntries}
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
              onCreateSchedule={handleCreateSchedule}
              onDeleteSchedule={handleDeleteSchedule}
              onSaveAttendance={handleSaveAttendance}
              onCreateJournal={handleCreateJournal}
              onDeleteJournal={handleDeleteJournal}
              onCreateBookEntry={handleCreateBookEntry}
              onDeleteBookEntry={handleDeleteBookEntry}
              onPromoteStudent={handlePromoteStudent}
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
                selectModule('rpm')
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
                selectModule('bank-soal')
                showToast(`Topik "${item['Materi Pokok']}" dimuat ke Bank Soal.`)
              }}
            />
          )}

          {activeModule === 'kalender' && (
            <KalenderModule
              customEvents={customKaldik}
              onCreateEvent={handleCreateKaldikEvent}
              onDeleteEvent={handleDeleteKaldikEvent}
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
              formativeGrades={formativeGrades}
              onSaveGrade={handleSaveGrade}
              onDeleteGrade={handleDeleteGrade}
              onSaveFormative={handleSaveFormative}
              onDeleteFormative={handleDeleteFormative}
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

          {activeModule === 'superadmin' && isSuperAdmin && (
            <SuperAdminModule
              currentUid={user.uid}
              users={allUsers}
              onUpdateUser={handleUpdateUserApproval}
              onDeleteUser={handleDeleteUser}
            />
          )}

          {activeModule === 'pengaturan' && (
            <PengaturanModule
              key={`${effectiveProfile.uid}-${effectiveProfile.nama}-${effectiveProfile.npsn}-${effectiveProfile.geminiApiKey}`}
              profile={effectiveProfile}
              theme={theme}
              onToggleTheme={handleToggleTheme}
              onSaveProfile={handleSaveProfile}
            />
          )}

          {activeModule === 'panduan' && (
            <PanduanModule onBack={() => selectModule('beranda')} />
          )}
        </main>
      </div>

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
          className={`no-print animate-fade-in fixed right-4 bottom-4 z-50 rounded-lg border px-4 py-2.5 text-xs font-semibold shadow-lg ${
            toast.tone === 'error'
              ? 'border-[var(--color-ink)] bg-[var(--color-surface)] text-[var(--color-ink)]'
              : 'border-[var(--color-line)] bg-[var(--color-brand)] text-[var(--color-brand-ink)]'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  )
}
