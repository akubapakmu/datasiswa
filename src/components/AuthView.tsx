import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
} from 'firebase/auth'
import { ArrowRight, BookOpen, Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { auth, googleProvider } from '../lib/firebase'
import { getFriendlyErrorMessage } from '../utils/format'
import { MuriaLogo } from './MuriaLogo'

interface AuthViewProps {
  onOpenGuide: () => void
}

export function AuthView({ onOpenGuide }: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleEmailAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!auth) return

    setError(null)
    setSubmitting(true)
    try {
      if (mode === 'login') {
        await signInWithEmailAndPassword(auth, email.trim(), password)
      } else {
        await createUserWithEmailAndPassword(auth, email.trim(), password)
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
    <main className="muria-login-bg relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-10 text-white">
      <div
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-emerald-500/15 blur-[110px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-cyan-500/10 blur-[110px]"
        aria-hidden="true"
      />

      <div className="animate-fade-in relative z-10 w-full max-w-sm">
        <section className="muria-glass-card relative overflow-hidden rounded-3xl p-8">
          <div
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 to-cyan-500"
            aria-hidden="true"
          />

          <div className="mb-7 text-center">
            <MuriaLogo size="lg" />
          </div>

          <div className="mb-5 flex rounded-xl bg-black/30 p-1">
            <button
              id="auth-tab-login"
              type="button"
              onClick={() => {
                setMode('login')
                setError(null)
              }}
              className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition ${
                mode === 'login'
                  ? 'bg-emerald-500/25 text-emerald-200'
                  : 'text-emerald-100/60 hover:text-white'
              }`}
            >
              Masuk Portal
            </button>
            <button
              id="auth-tab-register"
              type="button"
              onClick={() => {
                setMode('register')
                setError(null)
              }}
              className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition ${
                mode === 'register'
                  ? 'bg-emerald-500/25 text-emerald-200'
                  : 'text-emerald-100/60 hover:text-white'
              }`}
            >
              Daftar Akun
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-rose-400/35 bg-rose-950/60 px-3.5 py-2.5 text-xs leading-relaxed text-rose-200"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleEmailAuth} className="space-y-4">
            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-[10px] font-bold tracking-wider text-emerald-400 uppercase"
              >
                EMAIL / USERNAME
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="guru@muriaedu.sch.id"
                className="muria-glass-input w-full rounded-xl px-3.5 py-3 text-sm outline-none transition placeholder:text-emerald-100/30"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="mb-1.5 block text-[10px] font-bold tracking-wider text-emerald-400 uppercase"
              >
                PASSWORD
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
                  className="muria-glass-input w-full rounded-xl py-3 pr-10 pl-3.5 text-sm outline-none transition placeholder:text-emerald-100/30"
                />
                <button
                  id="toggle-password-btn"
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-emerald-400/80 transition hover:text-emerald-300"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              id="auth-submit-btn"
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-600 px-4 py-3 text-sm font-bold text-white shadow-[0_0_20px_rgba(52,211,153,0.28)] transition hover:from-emerald-400 hover:to-cyan-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>
                {submitting
                  ? 'Memproses...'
                  : mode === 'login'
                    ? 'Masuk Portal'
                    : 'Buat Akun MuriaEdu'}
              </span>
              {!submitting && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
            </button>
          </form>

          <div className="my-4 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-[11px] text-emerald-100/50">atau</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <button
            id="auth-google-btn"
            type="button"
            disabled={submitting}
            onClick={handleGoogleAuth}
            className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.3a7.21 7.21 0 0 1 0-4.6V6.6H1.28a12 12 0 0 0 0 10.8l4-3.1z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.6l4 3.1c.95-2.84 3.6-4.95 6.72-4.95z"
              />
            </svg>
            Masuk dengan Google
          </button>

          <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
            <span className="flex items-center gap-1.5 text-emerald-200/65">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              Firebase Cloud
            </span>
            <button
              id="open-public-guide-btn"
              type="button"
              onClick={onOpenGuide}
              className="inline-flex items-center gap-1.5 font-medium text-emerald-300 transition hover:text-emerald-200"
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
