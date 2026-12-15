import { Clock, LogOut, ShieldCheck, XCircle } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import {
  PUBLIC_REGISTRATION_ROLES,
  type BootstrapConfig,
  type PublicRegistrationRole,
  type RegistrationPayload,
  type UserProfile,
} from '../types/muria'
import { KudusSchoolPicker, type KudusSelection } from './KudusSchoolPicker'
import { MuriaLogo } from './MuriaLogo'

interface PendingApprovalScreenProps {
  email: string
  displayName: string
  profile: UserProfile | null
  profileExists: boolean
  bootstrap: BootstrapConfig | null
  bootstrapReady: boolean
  onClaimSuperAdmin: (nama: string) => Promise<void>
  onSubmitProfile: (payload: RegistrationPayload) => Promise<void>
  onSignOut: () => Promise<void>
}

export function PendingApprovalScreen({
  email,
  displayName,
  profile,
  profileExists,
  bootstrap,
  bootstrapReady,
  onClaimSuperAdmin,
  onSubmitProfile,
  onSignOut,
}: PendingApprovalScreenProps) {
  const [adminName, setAdminName] = useState(
    profile?.nama || displayName || email.split('@')[0] || 'Super Admin',
  )
  const [claiming, setClaiming] = useState(false)

  // Form state when signed in (e.g., via Google) without a submitted user profile yet
  const [nama, setNama] = useState(displayName || '')
  const [nip, setNip] = useState('')
  const [role, setRole] = useState<PublicRegistrationRole>('Guru Kelas')
  const [school, setSchool] = useState<KudusSelection>({
    npsn: '',
    namaSekolah: '',
    bentukSekolah: '',
    kecamatan: '',
    desa: '',
    kodePos: '',
    alamatSekolah: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  async function handleClaim() {
    setClaiming(true)
    try {
      await onClaimSuperAdmin(adminName)
    } finally {
      setClaiming(false)
    }
  }

  async function handleCompleteRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!nama.trim()) {
      setFormError('Nama lengkap wajib diisi.')
      return
    }
    if (!school.namaSekolah.trim() || !school.kecamatan.trim()) {
      setFormError('Pilih sekolah (NPSN) atau lengkapi nama sekolah dan kecamatan Kudus.')
      return
    }
    setFormError(null)
    setSubmitting(true)
    try {
      await onSubmitProfile({
        nama,
        nip,
        role,
        npsn: school.npsn,
        namaSekolah: school.namaSekolah,
        bentukSekolah: school.bentukSekolah,
        kecamatan: school.kecamatan,
        desa: school.desa,
        kodePos: school.kodePos,
        alamatSekolah: school.alamatSekolah,
        email,
      })
    } finally {
      setSubmitting(false)
    }
  }

  const canClaimBootstrap = bootstrapReady && bootstrap === null

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--color-canvas)] px-4 py-10 text-[var(--color-ink)]">
      <div className="animate-fade-in w-full max-w-xl space-y-4">
        <div className="flex items-center justify-between">
          <MuriaLogo size="sm" />
          <button
            id="pending-signout-btn"
            type="button"
            onClick={() => void onSignOut()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-surface-muted)]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Keluar
          </button>
        </div>

        {canClaimBootstrap && (
          <section className="rounded-xl border-2 border-[var(--color-ink)] bg-[var(--color-surface)] p-6 shadow-xs">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-brand)] text-[var(--color-brand-ink)]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="flex-1">
                <span className="font-mono-num text-[11px] font-semibold tracking-wider text-[var(--color-ink-subtle)] uppercase">
                  Setup Pertama Kali
                </span>
                <h1 className="mt-0.5 text-base font-bold text-[var(--color-ink)]">
                  Aktifkan Akun Anda sebagai Super Admin Utama
                </h1>
                <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                  Belum ada Super Admin terdaftar pada database MuriaEdu ini. Klaim akses
                  Super Admin untuk akun <strong className="text-[var(--color-ink)]">{email}</strong>.
                  Setelah diklaim, semua pendaftar baru wajib menunggu persetujuan Anda.
                </p>

                <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                  <input
                    id="bootstrap-admin-name"
                    type="text"
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    placeholder="Nama Super Admin"
                    className="flex-1 rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-ink)]"
                  />
                  <button
                    id="claim-superadmin-btn"
                    type="button"
                    disabled={claiming}
                    onClick={() => void handleClaim()}
                    className="btn-primary rounded-lg px-4 py-2 text-xs font-semibold transition disabled:opacity-50"
                  >
                    {claiming ? 'Mengaktifkan...' : 'Aktifkan Super Admin'}
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {!profileExists ? (
          <section className="rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] p-6 shadow-xs">
            <h2 className="text-base font-bold text-[var(--color-ink)]">
              Lengkapi Pendaftaran Akun Sekolah (Kab. Kudus)
            </h2>
            <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
              Data Anda akan masuk ke daftar antrean persetujuan Super Admin sebelum akses
              portal dibuka.
            </p>

            {formError && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-[var(--color-ink)] bg-[var(--color-surface-muted)] px-3 py-2 text-xs font-medium text-[var(--color-ink)]"
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleCompleteRegistration} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    required
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Nama lengkap & gelar"
                    className="w-full rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--color-ink)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">
                    Peran Diajukan *
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as PublicRegistrationRole)}
                    className="w-full rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--color-ink)]"
                  >
                    {PUBLIC_REGISTRATION_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">
                  NIP / NUPTK (Opsional)
                </label>
                <input
                  type="text"
                  value={nip}
                  onChange={(e) => setNip(e.target.value)}
                  placeholder="18 digit NIP atau NUPTK"
                  className="font-mono-num w-full rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--color-ink)]"
                />
              </div>

              <KudusSchoolPicker value={school} onChange={setSchool} />

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50"
              >
                {submitting ? 'Mengirim Pengajuan...' : 'Kirim Pengajuan Pendaftaran'}
              </button>
            </form>
          </section>
        ) : (
          <section className="rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] p-6 shadow-xs">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--color-line)] bg-[var(--color-surface-muted)] text-[var(--color-ink)]">
                {profile?.approvalStatus === 'rejected' ? (
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Clock className="h-4 w-4" aria-hidden="true" />
                )}
              </div>
              <div className="flex-1">
                <span className="inline-flex items-center rounded-md border border-[var(--color-line)] bg-[var(--color-surface-muted)] px-2 py-0.5 text-[11px] font-semibold uppercase">
                  {profile?.approvalStatus === 'rejected'
                    ? 'Pengajuan Ditolak'
                    : 'Menunggu Persetujuan Super Admin'}
                </span>
                <h1 className="mt-2 text-lg font-bold tracking-tight text-[var(--color-ink)]">
                  {profile?.approvalStatus === 'rejected'
                    ? 'Pendaftaran Akun Belum Disetujui'
                    : 'Pendaftaran Anda Sudah Masuk Antrean'}
                </h1>
                <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                  {profile?.approvalStatus === 'rejected'
                    ? profile.approvalNote ||
                      'Hubungi Super Admin MuriaEdu untuk verifikasi ulang data sekolah Anda.'
                    : 'Super Admin MuriaEdu akan meninjau data sekolah (NPSN) dan peran Anda. Halaman ini otomatis terbuka begitu akun Anda disetujui.'}
                </p>
              </div>
            </div>

            {profile && (
              <dl className="mt-5 grid grid-cols-1 gap-3 rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] p-4 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-[var(--color-ink-subtle)]">Nama / Email</dt>
                  <dd className="mt-0.5 font-semibold text-[var(--color-ink)]">
                    {profile.nama} ({profile.email})
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--color-ink-subtle)]">Peran Diajukan</dt>
                  <dd className="mt-0.5 font-semibold text-[var(--color-ink)]">
                    {profile.requestedRole ?? profile.role}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--color-ink-subtle)]">Sekolah &amp; NPSN</dt>
                  <dd className="mt-0.5 font-semibold text-[var(--color-ink)]">
                    {profile.namaSekolah || '—'}{' '}
                    {profile.npsn && (
                      <span className="font-mono-num text-[var(--color-ink-muted)]">
                        ({profile.npsn})
                      </span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--color-ink-subtle)]">Wilayah (Kab. Kudus)</dt>
                  <dd className="mt-0.5 font-semibold text-[var(--color-ink)]">
                    {[profile.desa, profile.kecamatan, profile.kodePos]
                      .filter(Boolean)
                      .join(', ') || '—'}
                  </dd>
                </div>
              </dl>
            )}
          </section>
        )}
      </div>
    </main>
  )
}
