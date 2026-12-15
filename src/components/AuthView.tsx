import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
} from 'firebase/auth'
import { AnimatePresence, motion } from 'framer-motion'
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
import { Icon } from './ui/Icon'
import { NanoVisualStage } from './ui/MotionPrimitives'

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

const HIGHLIGHTS = [
  { metric: '17 Buku', label: 'Administrasi Kelas Lengkap' },
  { metric: '581 Topik', label: 'Kurikulum CP / TP / ATP' },
  { metric: '554 Sekolah', label: 'Data NPSN Kab. Kudus' },
]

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
    <main className="grid min-h-screen grid-cols-1 bg-[var(--color-canvas)] text-[var(--color-ink)] lg:grid-cols-12">
      {/* Left Architectural Showcase — Vercel Monochrome + Nano Banana Visual */}
      <section
        aria-label="Ringkasan MuriaEdu"
        className={`relative hidden flex-col justify-between overflow-hidden bg-[#000000] p-8 text-white lg:flex xl:p-12 ${
          mode === 'register' ? 'lg:col-span-5' : 'lg:col-span-7'
        }`}
      >
        <div className="absolute inset-0">
          <NanoVisualStage
            src="/visuals/hero-muria.jpg"
            alt="Siluet arsitektural Gunung Muria monokrom"
            intensity="hero"
            className="h-full w-full rounded-none border-0"
            imgClassName="opacity-75"
            overlay={
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/30"
              />
            }
          />
        </div>

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/favicon.svg"
              alt="Logo Gunung MuriaEdu"
              className="h-9 w-9 rounded-lg border border-white/15 bg-black/50 p-0.5"
            />
            <div>
              <p className="text-sm font-bold tracking-tight text-white">MuriaEdu</p>
              <p className="text-[11px] text-neutral-300">Portal Pendidikan Kabupaten Kudus</p>
            </div>
          </div>
          <span className="font-mono-num rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] text-neutral-200 backdrop-blur-xs">
            TA 2026 / 2027
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 max-w-xl space-y-6"
        >
          <div className="space-y-3">
            <h1 className="text-3xl font-bold tracking-tight text-white xl:text-4xl xl:leading-[1.12]">
              Ruang kerja pendidikan terpadu untuk guru dan sekolah di Kabupaten Kudus.
            </h1>
            <p className="text-sm leading-relaxed text-neutral-300">
              Kelola 17 buku administrasi kelas, kurikulum CP/TP/ATP, kalender pendidikan,
              modul ajar, bank soal, dan penilaian formatif hingga e-Rapor dalam satu
              tampilan monokrom modern lengkap dengan ekspor Excel dan PDF resmi.
            </p>
          </div>

          <div className="grid grid-cols-3 divide-x divide-white/15 overflow-hidden rounded-xl border border-white/15 bg-black/55 backdrop-blur-md">
            {HIGHLIGHTS.map((item) => (
              <div key={item.label} className="p-3.5">
                <p className="font-mono-num text-base font-bold text-white">{item.metric}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-neutral-300">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Right Authentication Panel */}
      <section
        className={`flex flex-col items-center justify-center px-4 py-8 sm:px-8 ${
          mode === 'register' ? 'lg:col-span-7' : 'lg:col-span-5'
        }`}
      >
        <motion.div
          layout
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className={`w-full ${mode === 'register' ? 'max-w-xl' : 'max-w-md'}`}
        >
          <div className="mb-6 flex flex-col items-center text-center lg:items-start lg:text-left">
            <MuriaLogo size="md" subtitle="Portal Pendidikan Kabupaten Kudus" />
            <h2 className="mt-4 text-xl font-bold tracking-tight text-[var(--color-ink)]">
              {mode === 'login' ? 'Masuk ke MuriaEdu' : 'Pendaftaran Umum Sekolah'}
            </h2>
            <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
              {mode === 'login'
                ? 'Gunakan akun terdaftar untuk mengakses ruang kerja sekolah Anda.'
                : 'Pilih satuan pendidikan Kabupaten Kudus dan ajukan verifikasi Super Admin.'}
            </p>
          </div>

          {/* Mobile compact Nano Banana visual banner */}
          <div className="mb-5 lg:hidden">
            <NanoVisualStage
              src="/visuals/banner-muria.jpg"
              alt="Siluet Gunung Muria"
              className="h-24 w-full"
              imgClassName="opacity-90"
            />
          </div>

          <div className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-6 shadow-xs sm:p-7">
            {/* Animated Vercel sliding mode switcher */}
            <div className="relative mb-5 grid grid-cols-2 rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] p-1">
              {(['login', 'register'] as const).map((tab) => {
                const active = mode === tab
                return (
                  <button
                    key={tab}
                    id={tab === 'login' ? 'auth-tab-login' : 'auth-tab-register'}
                    type="button"
                    onClick={() => {
                      setMode(tab)
                      setError(null)
                    }}
                    className={`relative z-10 rounded-lg py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'text-[var(--color-brand-ink)]'
                        : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="auth-mode-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                        className="absolute inset-0 -z-10 rounded-lg bg-[var(--color-brand)]"
                      />
                    )}
                    {tab === 'login' ? 'Masuk' : 'Pendaftaran Umum'}
                  </button>
                )
              })}
            </div>

            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  key="auth-error"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  role="alert"
                  className="mb-4 rounded-xl border border-[var(--color-ink)] bg-[var(--color-surface-muted)] px-3.5 py-2.5 text-xs font-medium text-[var(--color-ink)]"
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'register' && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-3.5"
                >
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
                </motion.div>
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
                      aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[var(--color-ink-subtle)] hover:text-[var(--color-ink)]"
                    >
                      <Icon name={showPassword ? 'eyeOff' : 'eye'} size={15} />
                    </button>
                  </div>
                </div>
              </div>

              {mode === 'register' && (
                <p className="rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2.5 text-[11px] leading-relaxed text-[var(--color-ink-muted)]">
                  Pendaftaran umum masuk ke daftar <strong>Menunggu Persetujuan</strong>{' '}
                  dan baru aktif setelah diverifikasi oleh Super Admin MuriaEdu.
                </p>
              )}

              <button
                id="auth-submit-btn"
                type="submit"
                disabled={submitting}
                className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>
                  {submitting
                    ? 'Memproses...'
                    : mode === 'login'
                      ? 'Masuk'
                      : 'Ajukan Pendaftaran'}
                </span>
                {!submitting && <Icon name="arrowRight" size={15} />}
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
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--color-ink)] transition hover:bg-[var(--color-surface-muted)] disabled:opacity-60"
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
                <Icon name="shield" size={14} className="text-[var(--color-ink)]" />
                MuriaEdu · Kab. Kudus
              </span>
              <button
                id="open-public-guide-btn"
                type="button"
                onClick={onOpenGuide}
                className="inline-flex items-center gap-1.5 font-medium text-[var(--color-ink)] underline-offset-4 hover:underline"
              >
                <Icon name="book" size={14} />
                Panduan
              </button>
            </div>
          </div>
        </motion.div>
      </section>
    </main>
  )
}
