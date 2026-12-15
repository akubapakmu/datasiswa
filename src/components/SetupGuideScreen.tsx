import { AlertTriangle, Terminal } from 'lucide-react'
import { missingFirebaseEnvKeys } from '../lib/firebase'
import { MuriaLogo } from './MuriaLogo'

export function SetupGuideScreen() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--color-canvas)] px-4 py-10 text-[var(--color-ink)]">
      <div className="animate-fade-in w-full max-w-2xl rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] p-6 shadow-xs sm:p-8">
        <div className="mb-6 flex items-center justify-between border-b border-[var(--color-line)] pb-4">
          <MuriaLogo size="sm" />
          <span className="rounded-md border border-[var(--color-line)] bg-[var(--color-surface-muted)] px-2.5 py-1 text-xs font-medium text-[var(--color-ink-muted)]">
            Konfigurasi Diperlukan
          </span>
        </div>

        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--color-line)] bg-[var(--color-surface-muted)] text-[var(--color-ink)]">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">
              Secret Firebase Belum Terpasang Saat Build
            </h1>
            <p className="mt-1 text-sm leading-relaxed text-[var(--color-ink-muted)]">
              Lengkapi secret Firebase pada <strong>GitHub Repository Secrets</strong> agar
              build Cloudflare Pages langsung terhubung ke Firebase Authentication dan Cloud
              Firestore.
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] p-4">
          <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold tracking-wide text-[var(--color-ink-subtle)] uppercase">
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            Secret yang belum tersedia ({missingFirebaseEnvKeys.length})
          </div>
          <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {missingFirebaseEnvKeys.map((key) => (
              <li
                key={key}
                className="font-mono-num rounded-md border border-[var(--color-line)] bg-[var(--color-surface)] px-2.5 py-1.5 text-xs"
              >
                {key}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  )
}
