import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
} from 'firebase/auth'
import { ArrowRight, BookOpen, Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { auth, googleProvider } from '../lib/firebase'
import { submitPublicRegistrationProfile } from '../services/muriaStore'
import {
  PUBLIC_REGISTRATION_ROLES,
  type PublicRegistrationRole,
} from '../types/muria'
import { getFriendlyErrorMessage } from '../utils/format'
import { KudusSchoolPicker, type KudusSelection } from './KudusSchoolPicker'
import { MuriaLogo } from './MuriaLogo'

interface AuthViewProps {
  onOpenGuide: () => void
}

const EMPTY_SCHOOL: KudusSelection = {
  npsn: '',
  namaSekolah: '',
  bentukSekolah: '',
  kecamatan: '',
  desa: '',
  kodePos: '',
  alamatSekolah: '',
}

export function AuthView({ onOpenGuide }: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  // Public registration fields
  const [nama, setNama] = useState('')
  const [nip, setNip] = useState('')
  const [role, setRole] = useState<PublicRegistrationRole>('Guru Kelas')
  const [school, setSchool] = useState<KudusSelection>(EMPTY_SCHOOL)

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!auth) return

    setError(null)
    if (mode === 'register') {
      if (!nama.trim()) {
        setError('Nama lengkap wajib diisi.')
        return
      }
      if (!school.namaSekolah.trim() || !school.kecamatan.trim()) {
        setError('Pilih sekolah (NPSN) atau isi nama sekolah serta kecamatan di Kabupaten Kudus.')
        return
      }
    }

    setSubmitting(true)
    try {
      if (mode === 'login') {
        await signInWithEmailAndPassword(auth, email.trim(), password)
      } else {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password)
        await submitPublicRegistrationProfile(cred.user.uid, {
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
          email: email.trim(),
        })
      }
    } catch (err) {
      setError(getFriendlyErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleGoogleAuth() {
    if (!auth || !googleProvider) return
    setError(null)
    setSubmitting(true)
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (err) {
      setError(getFriendlyErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--color-canvas)] px-4 py-10 text-[var(--color-ink)]">
      <div
        className={`animate-fade-in w-full transition-all ${
          mode === 'register' ? 'max-w-xl' : 'max-w-sm'
        }`}
      >
        <div className="mb-6 text-center">
          <MuriaLogo size="lg" subtitle="Portal Pendidikan Kabupaten Kudus" />
        </div>

        <section className="rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] p-6 shadow-xs sm:p-7">
          <div className="mb-5 grid grid-cols-2 rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] p-1">
            <button
              id="auth-tab-login"
              type="button"
              onClick={() => {
                setMode('login')
                setError(null)
              }}
              className={`rounded-md py-1.5 text-xs font-semibold transition ${
                mode === 'login'
                  ? 'bg-[var(--color-brand)] text-[var(--color-brand-ink)]'
                  : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              Masuk Console
            </button>
            <button
              id="auth-tab-register"
              type="button"
              onClick={() => {
                setMode('register')
                setError(null)
              }}
              className={`rounded-md py-1.5 text-xs font-semibold transition ${
                mode === 'register'
                  ? 'bg-[var(--color-brand)] text-[var(--color-brand-ink)]'
                  : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              Pendaftaran Umum
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-[var(--color-ink)] bg-[var(--color-surface-muted)] px-3.5 py-2.5 text-xs font-medium text-[var(--color-ink)]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="reg-nama"
                      className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]"
                    >
                      Nama Lengkap *
                    </label>
                    <input
                      id="reg-nama"
                      type="text"
                      required
                      value={nama}
                      onChange={(e) => setNama(e.target.value)}
                      placeholder="Nama lengkap & gelar"
                      className="w-full rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--color-ink)]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="reg-role"
                      className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]"
                    >
                      Peran Diajukan *
                    </label>
                    <select
                      id="reg-role"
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
                  <label
                    htmlFor="reg-nip"
                    className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]"
                  >
                    NIP / NUPTK (Opsional)
                  </label>
                  <input
                    id="reg-nip"
                    type="text"
                    value={nip}
                    onChange={(e) => setNip(e.target.value)}
                    placeholder="Nomor induk pegawai / NUPTK"
                    className="font-mono-num w-full rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--color-ink)]"
                  />
                </div>

                <KudusSchoolPicker value={school} onChange={setSchool} />
              </>
            )}

            <div className={mode === 'register' ? 'grid grid-cols-1 gap-3 sm:grid-cols-2' : 'space-y-3.5'}>
              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]"
                >
                  Email *
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@sekolah.sch.id"
                  className="w-full rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--color-ink)]"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]"
                >
                  Password *
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] py-2 pr-9 pl-3 text-sm outline-none focus:border-[var(--color-ink)]"
                  />
                  <button
                    id="toggle-password-btn"
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[var(--color-ink-subtle)] hover:text-[var(--color-ink)]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {mode === 'register' && (
              <p className="rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-[11px] leading-relaxed text-[var(--color-ink-muted)]">
                Pendaftaran umum masuk ke daftar <strong>Menunggu Persetujuan</strong>{' '}
                dan baru aktif setelah diverifikasi oleh Super Admin MuriaEdu.
              </p>
            )}

            <button
              id="auth-submit-btn"
              type="submit"
              disabled={submitting}
              className="btn-primary flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>
                {submitting
                  ? 'Memproses...'
                  : mode === 'login'
                    ? 'Masuk Console'
                    : 'Ajukan Pendaftaran'}
              </span>
              {!submitting && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
            </button>
          </form>

          {mode === 'login' && (
            <>
              <div className="my-4 flex items-center gap-3">
                <div className="h-px flex-1 bg-[var(--color-line)]" />
                <span className="text-[11px] text-[var(--color-ink-subtle)]">atau</span>
                <div className="h-px flex-1 bg-[var(--color-line)]" />
              </div>

              <button
                id="auth-google-btn"
                type="button"
                disabled={submitting}
                onClick={handleGoogleAuth}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] px-4 py-2 text-xs font-semibold text-[var(--color-ink)] transition hover:bg-[var(--color-surface-muted)] disabled:opacity-60"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M12.24 10.285V14.4h6.806c-.275 1.765-2.056 5.174-6.806 5.174-4.095 0-7.439-3.389-7.439-7.574s3.345-7.574 7.439-7.574c2.33 0 3.891.989 4.785 1.849l3.254-3.138C18.189 1.186 15.479 0 12.24 0c-6.635 0-12 5.365-12 12s5.365 12 12 12c6.926 0 11.52-4.869 11.52-11.726 0-.788-.085-1.39-.189-1.989H12.24z"
                  />
                </svg>
                Lanjutkan dengan Google
              </button>
            </>
          )}

          <div className="mt-5 flex items-center justify-between border-t border-[var(--color-line)] pt-4 text-xs">
            <span className="flex items-center gap-1.5 text-[var(--color-ink-subtle)]">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-ink)]" aria-hidden="true" />
              MuriaEdu · Kab. Kudus
            </span>
            <button
              id="open-public-guide-btn"
              type="button"
              onClick={onOpenGuide}
              className="inline-flex items-center gap-1.5 font-medium text-[var(--color-ink)] underline-offset-4 hover:underline"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Panduan
            </button>
          </div>
        </section>
      </div>
    </main>
  )
}
