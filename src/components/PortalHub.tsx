import {
  ArrowUpRight,
  Bell,
  BookMarked,
  Calendar,
  ClipboardCheck,
  FolderKanban,
  Layers,
  Settings,
  Shield,
  Sparkles,
} from 'lucide-react'
import type { AnnouncementItem, MuriaModule, UserProfile } from '../types/muria'

interface PortalHubProps {
  profile: UserProfile
  isSuperAdmin: boolean
  counts: {
    students: number
    activeStudents: number
    journals: number
    rpm: number
    questions: number
    grades: number
    announcements: number
    pendingUsers: number
  }
  quote: AnnouncementItem | null
  onSelectModule: (module: MuriaModule) => void
}

const SERVICES: Array<{
  id: MuriaModule
  title: string
  category: string
  subtitle: string
  icon: typeof FolderKanban
}> = [
  {
    id: 'administrasi',
    title: 'Administrasi Kelas',
    category: 'Operasional',
    subtitle: 'Buku induk siswa, absensi harian, dan jurnal mengajar.',
    icon: FolderKanban,
  },
  {
    id: 'kurikulum',
    title: 'Kurikulum CP / TP / ATP',
    category: 'Referensi',
    subtitle: '581 topik Kurikulum Merdeka SD & struktur alokasi JP.',
    icon: Layers,
  },
  {
    id: 'kalender',
    title: 'Kalender Pendidikan',
    category: 'Referensi',
    subtitle: 'Kaldik 2026–2028, libur SKB 3 Menteri, & agenda sekolah.',
    icon: Calendar,
  },
  {
    id: 'rpm',
    title: 'Generator RPM',
    category: 'Perencanaan',
    subtitle: 'Susun Modul Ajar dari data CP/TP atau Gemini AI + cetak.',
    icon: Sparkles,
  },
  {
    id: 'bank-soal',
    title: 'Bank Soal',
    category: 'Evaluasi',
    subtitle: 'Butir soal pilihan ganda & uraian siap cetak.',
    icon: BookMarked,
  },
  {
    id: 'penilaian',
    title: 'Penilaian (SANDI)',
    category: 'Evaluasi',
    subtitle: 'Formatif, Sumatif, PTS, PAS, predikat otomatis & CSV.',
    icon: ClipboardCheck,
  },
  {
    id: 'pemberitahuan',
    title: 'Pemberitahuan',
    category: 'Komunikasi',
    subtitle: 'Quote harian, pengumuman sekolah, dan pesan admin.',
    icon: Bell,
  },
  {
    id: 'pengaturan',
    title: 'Pengaturan',
    category: 'Akun',
    subtitle: 'Profil guru/sekolah Kudus, Gemini API Key, dan tema.',
    icon: Settings,
  },
]

export function PortalHub({
  profile,
  isSuperAdmin,
  counts,
  quote,
  onSelectModule,
}: PortalHubProps) {
  const kpis = [
    {
      label: 'Siswa Aktif',
      value: String(counts.activeStudents),
      sub: `dari ${counts.students} total`,
      target: 'administrasi' as MuriaModule,
    },
    {
      label: 'Modul Ajar (RPM)',
      value: String(counts.rpm),
      sub: `${counts.journals} jurnal mengajar`,
      target: 'rpm' as MuriaModule,
    },
    {
      label: 'Bank Soal',
      value: String(counts.questions),
      sub: 'butir tersimpan',
      target: 'bank-soal' as MuriaModule,
    },
    {
      label: isSuperAdmin ? 'Antrean Persetujuan' : 'Rekap Penilaian',
      value: String(isSuperAdmin ? counts.pendingUsers : counts.grades),
      sub: isSuperAdmin ? 'pendaftar menunggu' : 'nilai terekap',
      target: (isSuperAdmin ? 'superadmin' : 'penilaian') as MuriaModule,
    },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      <section className="flex flex-col gap-3 border-b border-[var(--color-line)] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-ink-subtle)]">
            <span className="font-medium text-[var(--color-ink)]">{profile.role}</span>
            <span>/</span>
            <span>{profile.namaSekolah || 'Kabupaten Kudus'}</span>
            {profile.npsn && (
              <>
                <span>/</span>
                <span className="font-mono-num">NPSN {profile.npsn}</span>
              </>
            )}
          </div>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[var(--color-ink)]">
            Overview Console
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
            {quote?.isi ||
              `Selamat datang kembali, ${profile.nama}. Kelola seluruh data akademik dan kurikulum dari satu console.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => onSelectModule('superadmin')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] px-3 py-2 text-xs font-semibold text-[var(--color-ink)] transition hover:bg-[var(--color-surface-muted)]"
            >
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              Super Admin
              {counts.pendingUsers > 0 && (
                <span className="font-mono-num rounded bg-[var(--color-brand)] px-1.5 py-0.5 text-[10px] text-[var(--color-brand-ink)]">
                  {counts.pendingUsers}
                </span>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => onSelectModule('administrasi')}
            className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition"
          >
            Buka Administrasi
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>

      <section
        aria-label="Ringkasan metrik console"
        className="grid grid-cols-2 divide-y divide-[var(--color-line)] overflow-hidden rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] sm:grid-cols-4 sm:divide-x sm:divide-y-0"
      >
        {kpis.map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={() => onSelectModule(kpi.target)}
            className="p-4 text-left transition hover:bg-[var(--color-surface-muted)]/60"
          >
            <p className="text-xs font-medium text-[var(--color-ink-subtle)]">{kpi.label}</p>
            <p className="font-mono-num mt-1.5 text-2xl font-bold tracking-tight text-[var(--color-ink)]">
              {kpi.value}
            </p>
            <p className="mt-0.5 text-[11px] text-[var(--color-ink-muted)]">{kpi.sub}</p>
          </button>
        ))}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xs font-semibold tracking-wider text-[var(--color-ink-subtle)] uppercase">
            Layanan MuriaEdu
          </h2>
          <span className="font-mono-num text-xs text-[var(--color-ink-subtle)]">
            {SERVICES.length} modul
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {SERVICES.map((service) => {
            const Icon = service.icon
            return (
              <button
                key={service.id}
                id={`portal-card-${service.id}`}
                type="button"
                onClick={() => onSelectModule(service.id)}
                className="group flex flex-col justify-between rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] p-4 text-left transition hover:border-[var(--color-ink)]/40 hover:bg-[var(--color-surface-muted)]/35"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] text-[var(--color-ink)]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 text-[var(--color-ink-subtle)] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--color-ink)]"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-3 text-[10px] font-semibold tracking-wider text-[var(--color-ink-subtle)] uppercase">
                    {service.category}
                  </p>
                  <h3 className="mt-0.5 text-sm font-semibold text-[var(--color-ink)]">
                    {service.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                    {service.subtitle}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
