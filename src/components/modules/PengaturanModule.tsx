import { Eye, EyeOff, KeyRound, Moon, Save, Sun } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { USER_ROLES, type UserProfile, type UserRole } from '../../types/muria'

interface PengaturanModuleProps {
  profile: UserProfile
  theme: 'light' | 'dark'
  onToggleTheme: () => void
  onSaveProfile: (profile: UserProfile) => Promise<void>
}

export function PengaturanModule({
  profile,
  theme,
  onToggleTheme,
  onSaveProfile,
}: PengaturanModuleProps) {
  const [form, setForm] = useState<UserProfile>(profile)
  const [showKey, setShowKey] = useState(false)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    try {
      await onSaveProfile(form)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-ink)]">
            Pengaturan &amp; Profil
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
            Atur identitas guru/instansi, peran akses portal, Gemini API Key, dan tema
            tampilan MuriaEdu.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] px-4 py-2 text-xs font-semibold text-[var(--color-ink)] transition hover:bg-[var(--color-surface-muted)]"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4 text-[var(--color-brand)]" aria-hidden="true" />
          )}
          Mode {theme === 'dark' ? 'Terang' : 'Gelap'}
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="max-w-2xl space-y-4 rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-6 shadow-xs"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-muted)]">
              Nama Lengkap *
            </label>
            <input
              type="text"
              required
              value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
              className="w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-ink)] outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-muted)]">
              NIP / NUPTK
            </label>
            <input
              type="text"
              value={form.nip}
              onChange={(e) => setForm({ ...form, nip: e.target.value })}
              placeholder="Opsional"
              className="font-mono-num w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-ink)] outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-muted)]">
              Peran di Portal
            </label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
              className="w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-ink)] outline-none"
            >
              {USER_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-muted)]">
              Nama Sekolah / Instansi
            </label>
            <input
              type="text"
              value={form.namaSekolah}
              onChange={(e) => setForm({ ...form, namaSekolah: e.target.value })}
              placeholder="SMA / SMP / SD MuriaEdu"
              className="w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-ink)] outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-muted)]">
              Kelas Ampuan
            </label>
            <input
              type="text"
              value={form.kelasAmpuan}
              onChange={(e) => setForm({ ...form, kelasAmpuan: e.target.value })}
              placeholder="Contoh: XII IPA 1"
              className="w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-ink)] outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-muted)]">
              Mata Pelajaran
            </label>
            <input
              type="text"
              value={form.mataPelajaran}
              onChange={(e) => setForm({ ...form, mataPelajaran: e.target.value })}
              placeholder="Contoh: Matematika / Guru Kelas"
              className="w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-ink)] outline-none"
            />
          </div>
        </div>

        <div className="rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] p-4">
          <label
            htmlFor="settings-gemini-key"
            className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--color-ink)]"
          >
            <KeyRound className="h-3.5 w-3.5 text-[var(--color-brand)]" aria-hidden="true" />
            Google Gemini API Key (Opsional — untuk Generator RPM &amp; Bank Soal AI)
          </label>
          <p className="mb-2 text-xs text-[var(--color-ink-subtle)]">
            Disimpan pribadi pada dokumen profil akun Anda di Firestore.
          </p>
          <div className="relative">
            <input
              id="settings-gemini-key"
              type={showKey ? 'text' : 'password'}
              value={form.geminiApiKey}
              onChange={(e) => setForm({ ...form, geminiApiKey: e.target.value })}
              placeholder="AIza..."
              className="font-mono-num w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] py-2 pr-10 pl-3 text-xs text-[var(--color-ink)] outline-none"
            />
            <button
              type="button"
              onClick={() => setShowKey((prev) => !prev)}
              aria-label="Tampilkan atau sembunyikan API key"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--color-ink-subtle)]"
            >
              {showKey ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-brand)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-brand-hover)] disabled:opacity-50"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
        </button>
      </form>
    </div>
  )
}
