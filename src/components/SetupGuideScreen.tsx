import { AlertTriangle, Terminal } from 'lucide-react'
import { missingFirebaseEnvKeys } from '../lib/firebase'

export function SetupGuideScreen() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--color-canvas)] px-4 py-10">
      <div className="w-full max-w-2xl animate-fade-in rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-6 shadow-sm sm:p-8">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[var(--color-ink)]">
              Secret Firebase Belum Dikonfigurasi di GitHub
            </h1>
            <p className="mt-1 text-sm leading-relaxed text-[var(--color-ink-muted)]">
              Tambahkan secret Firebase di <strong>GitHub Repository Secrets</strong> agar
              build otomatis ke Cloudflare Pages langsung terhubung ke Cloud Firestore dan
              Firebase Authentication.
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] p-4">
          <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold tracking-wide text-[var(--color-ink-muted)] uppercase">
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            GitHub Secrets yang belum tersedia ({missingFirebaseEnvKeys.length})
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
              Buka <strong>Firebase Console</strong>, aktifkan{' '}
              <strong>Authentication</strong> (Email/Password atau Google) dan{' '}
              <strong>Cloud Firestore</strong>.
            </span>
          </li>
          <li className="flex gap-2.5">
            <span className="font-mono-num flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-soft)] text-xs font-semibold text-[var(--color-brand)]">
              2
            </span>
            <span>
              Masukkan seluruh secret di atas pada GitHub{' '}
              <strong>Settings → Secrets and variables → Actions</strong>.
            </span>
          </li>
          <li className="flex gap-2.5">
            <span className="font-mono-num flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-soft)] text-xs font-semibold text-[var(--color-brand)]">
              3
            </span>
            <span>
              Jalankan ulang workflow <strong>Deploy ke Cloudflare &amp; Firebase</strong>{' '}
              di tab GitHub Actions, lalu tambahkan domain{' '}
              <code className="font-mono-num text-xs text-[var(--color-ink)]">
                *.pages.dev
              </code>{' '}
              di Authorized Domains Firebase Authentication.
            </span>
          </li>
        </ol>
      </div>
    </main>
  )
}
