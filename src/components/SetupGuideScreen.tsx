import { AlertTriangle, Terminal } from 'lucide-react'
import { missingFirebaseEnvKeys } from '../lib/firebase'
import { MuriaLogo } from './MuriaLogo'

export function SetupGuideScreen() {
  return (
    <main className="muria-login-bg flex min-h-screen items-center justify-center px-4 py-10 text-white">
      <div className="muria-glass-card animate-fade-in w-full max-w-2xl rounded-3xl p-6 sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <MuriaLogo size="sm" lightText />
          <span className="rounded-lg border border-amber-400/35 bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-200">
            Konfigurasi Firebase Diperlukan
          </span>
        </div>

        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">
              Secret Firebase Belum Terpasang Saat Build
            </h1>
            <p className="mt-1 text-sm leading-relaxed text-emerald-100/75">
              Portal <strong>MuriaEdu</strong> membutuhkan konfigurasi Firebase di GitHub
              Repository Secrets agar build otomatis Cloudflare Pages langsung terhubung
              ke Cloud Firestore dan Firebase Authentication.
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-white/10 bg-black/30 p-4">
          <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold tracking-wide text-emerald-300 uppercase">
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            Secret yang belum tersedia ({missingFirebaseEnvKeys.length})
          </div>
          <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {missingFirebaseEnvKeys.map((key) => (
              <li
                key={key}
                className="font-mono-num rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-emerald-100"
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
