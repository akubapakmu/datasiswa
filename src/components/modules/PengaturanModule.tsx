import { Eye, EyeOff, KeyRound, Moon, Save, Shield, Sun } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import type { UserProfile } from '../../types/muria'
import { KudusSchoolPicker } from '../KudusSchoolPicker'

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
      <div className="flex flex-col gap-3 border-b border-[var(--color-line)] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-ink)]">
            Pengaturan Akun &amp; Sekolah
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
            Kelola identitas guru, data sekolah Kabupaten Kudus, kode akses asisten AI, dan
            tema monokrom Terang/Gelap.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--color-ink)] transition hover:bg-[var(--color-surface-muted)]"
        >
          {theme === 'dark' ? (
            <Sun className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Moon className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          Ganti ke Mode {theme === 'dark' ? 'Terang' : 'Gelap'}
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="max-w-2xl space-y-4 rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] p-6 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] px-3.5 py-2.5 text-xs">
          <div className="flex items-center gap-2">
            <Shield className="h-3.5 w-3.5 text-[var(--color-ink)]" aria-hidden="true" />
            <span className="text-[var(--color-ink-muted)]">Peran Akun:</span>
            <strong className="text-[var(--color-ink)]">{profile.role}</strong>
          </div>
          <span className="text-[11px] text-[var(--color-ink-subtle)]">
            Perubahan peran dikelola oleh Super Admin
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">
              Nama Lengkap *
            </label>
            <input
              type="text"
              required
              value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
              className="w-full rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--color-ink)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">
              NIP / NUPTK
            </label>
            <input
              type="text"
              value={form.nip}
              onChange={(e) => setForm({ ...form, nip: e.target.value })}
              placeholder="Opsional"
              className="font-mono-num w-full rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--color-ink)]"
            />
          </div>
        </div>

        <KudusSchoolPicker
          value={{
            npsn: form.npsn,
            namaSekolah: form.namaSekolah,
            bentukSekolah: form.bentukSekolah,
            kecamatan: form.kecamatan,
            desa: form.desa,
            kodePos: form.kodePos,
            alamatSekolah: form.alamatSekolah,
          }}
          onChange={(next) =>
            setForm((prev) => ({
              ...prev,
              npsn: next.npsn,
              namaSekolah: next.namaSekolah,
              bentukSekolah: next.bentukSekolah,
              kecamatan: next.kecamatan,
              desa: next.desa,
              kodePos: next.kodePos,
              alamatSekolah: next.alamatSekolah,
            }))
          }
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">
              Kelas Ampuan
            </label>
            <input
              type="text"
              value={form.kelasAmpuan}
              onChange={(e) => setForm({ ...form, kelasAmpuan: e.target.value })}
              placeholder="Contoh: Kelas 4 / VI"
              className="w-full rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--color-ink)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">
              Mata Pelajaran
            </label>
            <input
              type="text"
              value={form.mataPelajaran}
              onChange={(e) => setForm({ ...form, mataPelajaran: e.target.value })}
              placeholder="Contoh: Guru Kelas / Matematika"
              className="w-full rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--color-ink)]"
            />
          </div>
        </div>

        <div className="rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] p-4">
          <label
            htmlFor="settings-gemini-key"
            className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--color-ink)]"
          >
            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
            Kode Akses Asisten AI (Opsional — untuk Generator RPM &amp; Bank Soal)
          </label>
          <p className="mb-2 text-xs text-[var(--color-ink-subtle)]">
            Tersimpan pribadi pada profil akun Anda dan hanya dipakai saat fitur bantu AI digunakan.
          </p>
          <div className="relative">
            <input
              id="settings-gemini-key"
              type={showKey ? 'text' : 'password'}
              value={form.geminiApiKey}
              onChange={(e) => setForm({ ...form, geminiApiKey: e.target.value })}
              placeholder="Masukkan kode akses AI (opsional)"
              className="font-mono-num w-full rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] py-2 pr-10 pl-3 text-xs outline-none focus:border-[var(--color-ink)]"
            />
            <button
              type="button"
              onClick={() => setShowKey((prev) => !prev)}
              aria-label="Tampilkan atau sembunyikan kode akses AI"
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
          className="btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
        </button>
      </form>
    </div>
  )
}
