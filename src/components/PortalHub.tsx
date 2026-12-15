import {
  ArrowUpRight,
  Bell,
  BookMarked,
  ClipboardCheck,
  FileSpreadsheet,
  FolderKanban,
  Layers,
  Quote,
  Settings,
  Sparkles,
} from 'lucide-react'
import type { AnnouncementItem, MuriaModule, UserProfile } from '../types/muria'

interface PortalHubProps {
  profile: UserProfile
  counts: {
    students: number
    activeStudents: number
    journals: number
    rpm: number
    questions: number
    grades: number
    announcements: number
  }
  quote: AnnouncementItem | null
  onSelectModule: (module: MuriaModule) => void
}

const PORTAL_CARDS: Array<{
  id: MuriaModule
  title: string
  subtitle: string
  accentClass: string
  icon: typeof FolderKanban
}> = [
  {
    id: 'administrasi',
    title: 'Administrasi Kelas',
    subtitle: 'Data induk siswa, absensi harian, dan jurnal mengajar kelas.',
    accentClass: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
    icon: FolderKanban,
  },
  {
    id: 'kurikulum',
    title: 'Kurikulum CP / TP / ATP',
    subtitle: '581 topik CP, TP, ATP, alokasi JP Prota/Promes, & libur nasional.',
    accentClass: 'bg-teal-500/15 text-teal-600 dark:text-teal-400',
    icon: Layers,
  },
  {
    id: 'rpm',
    title: 'Generator RPM',
    subtitle: 'Susun Modul Ajar / Rencana Pembelajaran Mendalam manual atau AI.',
    accentClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
    icon: Sparkles,
  },
  {
    id: 'bank-soal',
    title: 'Bank Soal',
    subtitle: 'Kelola butir soal pilihan ganda & uraian siap cetak dan kuis.',
    accentClass: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400',
    icon: BookMarked,
  },
  {
    id: 'penilaian',
    title: 'Penilaian (SANDI)',
    subtitle: 'Input nilai formatif, sumatif, PTS, PAS, dan ekspor rekap CSV.',
    accentClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
    icon: ClipboardCheck,
  },
  {
    id: 'pemberitahuan',
    title: 'Pemberitahuan',
    subtitle: 'Quote harian, pengumuman sekolah, dan pesan koordinasi admin.',
    accentClass: 'bg-orange-500/15 text-orange-600 dark:text-orange-400',
    icon: Bell,
  },
  {
    id: 'pengaturan',
    title: 'Pengaturan',
    subtitle: 'Profil guru/sekolah, peran akun, Gemini API Key, dan tampilan.',
    accentClass: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
    icon: Settings,
  },
]

export function PortalHub({
  profile,
  counts,
  quote,
  onSelectModule,
}: PortalHubProps) {
  const progressRows = [
    {
      label: 'Data Induk Siswa',
      value: `${counts.activeStudents} aktif / ${counts.students} total`,
      done: counts.students > 0,
      target: 'administrasi' as MuriaModule,
    },
    {
      label: 'Jurnal Mengajar Harian',
      value: `${counts.journals} entri`,
      done: counts.journals > 0,
      target: 'administrasi' as MuriaModule,
    },
    {
      label: 'Modul Ajar / RPM',
      value: `${counts.rpm} modul`,
      done: counts.rpm > 0,
      target: 'rpm' as MuriaModule,
    },
    {
      label: 'Bank Soal Terverifikasi',
      value: `${counts.questions} butir`,
      done: counts.questions > 0,
      target: 'bank-soal' as MuriaModule,
    },
    {
      label: 'Rekap Penilaian (SANDI)',
      value: `${counts.grades} nilai`,
      done: counts.grades > 0,
      target: 'penilaian' as MuriaModule,
    },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      <section className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[var(--color-brand)] uppercase">
              {profile.role} · {profile.namaSekolah}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--color-ink)]">
              Selamat datang, {profile.nama}
            </h1>
            <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
              {profile.kelasAmpuan || profile.mataPelajaran
                ? `Ampuan: ${[profile.kelasAmpuan, profile.mataPelajaran].filter(Boolean).join(' · ')}`
                : 'Lengkapi kelas ampuan dan profil sekolah Anda melalui menu Pengaturan.'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              id="hub-quick-admin-btn"
              type="button"
              onClick={() => onSelectModule('administrasi')}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-brand)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-brand-hover)]"
            >
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              Buka Administrasi
            </button>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] px-4 py-3">
          <Quote
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-brand)]"
            aria-hidden="true"
          />
          <div className="text-sm">
            <span className="font-semibold text-[var(--color-ink)]">
              Quote MuriaEdu hari ini:{' '}
            </span>
            <span className="text-[var(--color-ink-muted)]">
              {quote?.isi ||
                'Administrasi yang rapi memberi lebih banyak ruang bagi guru untuk mendampingi tumbuh kembang siswa.'}
            </span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold tracking-wide text-[var(--color-ink-subtle)] uppercase">
              Modul Portal MuriaEdu
            </h2>
            <span className="font-mono-num text-xs text-[var(--color-ink-subtle)]">
              7 Modul Aktif
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {PORTAL_CARDS.map((card) => {
              const Icon = card.icon
              return (
                <button
                  key={card.id}
                  id={`portal-card-${card.id}`}
                  type="button"
                  onClick={() => onSelectModule(card.id)}
                  className="group flex flex-col justify-between rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-[var(--color-brand)]/50 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.accentClass}`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <ArrowUpRight
                        className="h-4 w-4 text-[var(--color-ink-subtle)] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--color-brand)]"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-[var(--color-ink)]">
                      {card.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                      {card.subtitle}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        <section className="lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold tracking-wide text-[var(--color-ink-subtle)] uppercase">
              Progres Administrasi Cloud
            </h2>
            <span className="text-xs font-medium text-[var(--color-brand)]">
              Real-Time Firestore
            </span>
          </div>
          <div className="overflow-hidden rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] shadow-xs">
            <ul className="divide-y divide-[var(--color-line)]">
              {progressRows.map((row) => (
                <li
                  key={row.label}
                  className="flex items-center justify-between gap-3 px-4 py-3.5"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--color-ink)]">
                      {row.label}
                    </p>
                    <p className="font-mono-num mt-0.5 text-xs text-[var(--color-ink-subtle)]">
                      {row.value}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectModule(row.target)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      row.done
                        ? 'bg-[var(--color-brand-soft)] text-[var(--color-brand)] hover:opacity-85'
                        : 'border border-[var(--color-line)] text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-muted)]'
                    }`}
                  >
                    {row.done ? 'Lihat' : 'Mulai'}
                  </button>
                </li>
              ))}
            </ul>
            <div className="border-t border-[var(--color-line)] bg-[var(--color-canvas)] px-4 py-3 text-xs text-[var(--color-ink-subtle)]">
              Pemberitahuan aktif:{' '}
              <strong className="font-mono-num text-[var(--color-ink)]">
                {counts.announcements}
              </strong>{' '}
              item · Sinkronisasi lintas perangkat aktif.
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
