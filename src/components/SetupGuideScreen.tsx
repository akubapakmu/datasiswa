import { AlertTriangle, ArrowRight, Database, Terminal } from 'lucide-react'
import { missingFirebaseEnvKeys } from '../lib/firebase'

interface SetupGuideProps {
  onEnterDemo: () => void
}

export function SetupGuideScreen({ onEnterDemo }: SetupGuideProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--color-canvas)] px-4 py-10">
      <div className="w-full max-w-2xl animate-fade-in rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-6 shadow-sm sm:p-8">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[var(--color-ink)]">
              Konfigurasi Firebase Belum Diisi
            </h1>
            <p className="mt-1 text-sm leading-relaxed text-[var(--color-ink-muted)]">
              Aplikasi DataSiswa sudah siap terhubung ke Cloud Firestore dan Firebase
              Authentication. Lengkapi environment variable berikut di file{' '}
              <code className="font-mono-num rounded bg-[var(--color-surface-muted)] px-1.5 py-0.5 text-xs text-[var(--color-ink)]">
                .env
              </code>{' '}
              (lokal) atau GitHub Repository Secrets (untuk deploy otomatis Cloudflare Pages).
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] p-4">
          <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold tracking-wide text-[var(--color-ink-muted)] uppercase">
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            Variabel yang belum tersedia ({missingFirebaseEnvKeys.length})
          </div>
          <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {missingFirebaseEnvKeys.map((key) => (
              <li
                key={key}
                className="font-mono-num rounded-md border border-[var(--color-line)] bg-white px-2.5 py-1.5 text-xs text-[var(--color-ink)]"
              >
                {key}
              </li>
            ))}
          </ul>
        </div>

        <ol className="mt-6 space-y-2.5 text-sm text-[var(--color-ink-muted)]">
          <li className="flex gap-2.5">
            <span className="font-mono-num flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-soft)] text-xs font-semibold text-[var(--color-brand)]">
              1
            </span>
            <span>
              Buat project di Firebase Console, aktifkan <strong>Authentication</strong>{' '}
              (Email/Password atau Google) dan <strong>Cloud Firestore</strong>.
            </span>
          </li>
          <li className="flex gap-2.5">
            <span className="font-mono-num flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-soft)] text-xs font-semibold text-[var(--color-brand)]">
              2
            </span>
            <span>
              Salin <code className="font-mono-num text-xs text-[var(--color-ink)]">.env.example</code> menjadi{' '}
              <code className="font-mono-num text-xs text-[var(--color-ink)]">.env</code> untuk dijalankan lokal, atau tambahkan ke{' '}
              <strong>GitHub Settings → Secrets and variables → Actions</strong>.
            </span>
          </li>
          <li className="flex gap-2.5">
            <span className="font-mono-num flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-soft)] text-xs font-semibold text-[var(--color-brand)]">
              3
            </span>
            <span>
              Deploy aturan keamanan Firestore dengan{' '}
              <code className="font-mono-num text-xs text-[var(--color-ink)]">
                npm run firebase:rules
              </code>{' '}
              dan tambahkan domain <code className="font-mono-num text-xs text-[var(--color-ink)]">*.pages.dev</code> di Authorized Domains Firebase Auth.
            </span>
          </li>
        </ol>

        <div className="mt-7 flex flex-col gap-3 border-t border-[var(--color-line)] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-xs text-[var(--color-ink-subtle)]">
            <Database className="h-3.5 w-3.5" aria-hidden="true" />
            Ingin melihat tampilan &amp; mencoba CRUD lebih dulu?
          </p>
          <button
            id="enter-demo-mode-btn"
            type="button"
            onClick={onEnterDemo}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-brand)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-brand-hover)]"
          >
            Buka Mode Demo Lokal
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </main>
  )
}
