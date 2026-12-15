import type { AnnouncementItem, MuriaModule, UserProfile } from '../types/muria'
import { Icon, type IconName } from './ui/Icon'
import { Button } from './ui/primitives'

interface PortalHubProps {
  profile: UserProfile
  isSuperAdmin: boolean
  counts: {
    students: number
    activeStudents: number
    journals: number
    bookEntries: number
    rpm: number
    questions: number
    grades: number
    formativeGrades: number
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
  icon: IconName
}> = [
  {
    id: 'administrasi',
    title: 'Administrasi Kelas',
    category: '17 Buku Kelas',
    subtitle:
      'Siswa, Jadwal, Absensi, Jurnal, Refleksi, Piket, Keuangan, Anekdot, BK, Prestasi, Asesmen Awal, Mutasi, Kenaikan, Tamu, Humas, Notulen, Inventaris.',
    icon: 'folder',
  },
  {
    id: 'kurikulum',
    title: 'Kurikulum CP / TP / ATP',
    category: 'Referensi',
    subtitle: '581 topik Kurikulum Merdeka SD, struktur alokasi JP, Prota & Promes.',
    icon: 'layers',
  },
  {
    id: 'kalender',
    title: 'Kalender Pendidikan',
    category: 'Referensi',
    subtitle: 'Kaldik 2026–2028, libur nasional SKB 3 Menteri, & agenda sekolah.',
    icon: 'calendar',
  },
  {
    id: 'rpm',
    title: 'Generator RPM',
    category: 'Perencanaan',
    subtitle: 'Susun Modul Ajar dari data CP/TP atau bantuan AI siap cetak.',
    icon: 'sparkles',
  },
  {
    id: 'bank-soal',
    title: 'Bank Soal',
    category: 'Evaluasi',
    subtitle: 'Butir soal pilihan ganda & uraian lengkap kunci jawaban & cetak.',
    icon: 'book',
  },
  {
    id: 'penilaian',
    title: 'Penilaian (SANDI)',
    category: 'Evaluasi',
    subtitle: 'Formatif TP1–TP8, Sumatif, Remedial/Pengayaan, Konversi, & e-Rapor.',
    icon: 'clipboard',
  },
  {
    id: 'pemberitahuan',
    title: 'Pemberitahuan',
    category: 'Komunikasi',
    subtitle: 'Quote harian, pengumuman sekolah, dan pesan koordinasi admin.',
    icon: 'bell',
  },
  {
    id: 'pengaturan',
    title: 'Pengaturan',
    category: 'Akun',
    subtitle: 'Profil guru & sekolah Kudus, kunci AI opsional, dan tema tampilan.',
    icon: 'settings',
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
      sub: `dari ${counts.students} total siswa`,
      target: 'administrasi' as MuriaModule,
    },
    {
      label: 'Catatan Administrasi',
      value: String(counts.journals + counts.bookEntries),
      sub: `${counts.journals} jurnal · ${counts.bookEntries} buku kelas`,
      target: 'administrasi' as MuriaModule,
    },
    {
      label: 'Modul RPM & Soal',
      value: String(counts.rpm + counts.questions),
      sub: `${counts.rpm} RPM · ${counts.questions} soal`,
      target: 'rpm' as MuriaModule,
    },
    {
      label: isSuperAdmin ? 'Antrean Pendaftaran' : 'Rekap Penilaian',
      value: String(
        isSuperAdmin ? counts.pendingUsers : counts.grades + counts.formativeGrades,
      ),
      sub: isSuperAdmin
        ? 'menunggu persetujuan'
        : `${counts.formativeGrades} formatif · ${counts.grades} sumatif`,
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
            Ringkasan Portal
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
            {quote?.isi ||
              `Selamat datang, ${profile.nama}. Seluruh administrasi kelas, kurikulum, dan penilaian siap dikelola.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isSuperAdmin && (
            <Button variant="outline" onClick={() => onSelectModule('superadmin')}>
              <Icon name="shield" size={14} />
              Super Admin
              {counts.pendingUsers > 0 && (
                <span className="font-mono-num rounded bg-[var(--color-brand)] px-1.5 py-0.5 text-[10px] text-[var(--color-brand-ink)]">
                  {counts.pendingUsers}
                </span>
              )}
            </Button>
          )}
          <Button onClick={() => onSelectModule('administrasi')}>
            Buka Administrasi
            <Icon name="arrowUpRight" size={14} />
          </Button>
        </div>
      </section>

      <section
        aria-label="Ringkasan statistik portal"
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
            {SERVICES.length} modul utama
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {SERVICES.map((service) => (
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
                    <Icon name={service.icon} size={16} />
                  </div>
                  <Icon
                    name="arrowUpRight"
                    size={14}
                    className="text-[var(--color-ink-subtle)] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--color-ink)]"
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
          ))}
        </div>
      </section>
    </div>
  )
}
