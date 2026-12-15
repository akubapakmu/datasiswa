import { ArrowLeft, BookOpen, Search } from 'lucide-react'
import { useMemo, useState } from 'react'

interface PanduanModuleProps {
  onBack?: () => void
  standalone?: boolean
}

const GUIDE_CHAPTERS = [
  {
    id: 'login',
    title: 'A. Masuk Portal & Akun Firebase',
    content:
      'Gunakan Email & Password atau Google Sign-In yang aktif di Firebase Authentication. Jika domain Cloudflare Pages baru dibuat, pastikan domain *.pages.dev sudah ditambahkan pada Firebase Console → Authentication → Settings → Authorized domains.',
  },
  {
    id: 'profil',
    title: 'B. Profil Guru & Gemini API Key',
    content:
      'Buka menu Pengaturan untuk mengisi Nama Lengkap, NIP, Nama Sekolah, Peran (Guru Kelas, Guru Mapel, Kepala Sekolah, Pengawas, atau Super Admin), serta Google Gemini API Key opsional untuk mengaktifkan bantuan AI pada Generator RPM dan Bank Soal.',
  },
  {
    id: 'administrasi',
    title: 'C. Administrasi Kelas (Siswa, Absensi, Jurnal)',
    content:
      'Modul Administrasi Kelas menyediakan 3 tab utama: Data Induk Siswa (CRUD + filter kelas/status + ekspor CSV), Absensi Harian (rekap Hadir/Sakit/Izin/Alpa per tanggal dan kelas), serta Jurnal Mengajar Harian yang seluruhnya tersimpan real-time di Cloud Firestore.',
  },
  {
    id: 'rpm',
    title: 'D. Generator RPM (Modul Ajar)',
    content:
      'Isi Topik, Mata Pelajaran, Fase, Kelas, dan Alokasi Waktu. Anda dapat mengetik manual atau klik tombol Bantu AI (membutuhkan Gemini API Key) untuk menyusun draf CP, TP, Langkah Kegiatan, dan Asesmen, lalu simpan dan cetak langsung.',
  },
  {
    id: 'bank-soal',
    title: 'E. Bank Soal & Cetak Lembar Ujian',
    content:
      'Simpan butir soal Pilihan Ganda maupun Uraian lengkap dengan tingkat kesulitan, kunci jawaban, dan pembahasan. Gunakan tombol Sembunyikan Kunci sebelum mencetak lembar soal untuk siswa.',
  },
  {
    id: 'penilaian',
    title: 'F. Penilaian (SANDI) & Rekap Nilai',
    content:
      'Pilih siswa dari daftar induk, masukkan nilai Formatif, Sumatif, PTS, dan PAS. Nilai Akhir dan Predikat (A/B/C/D) dihitung otomatis, tersimpan di Firestore, dan bisa diekspor ke CSV kapan saja.',
  },
  {
    id: 'deploy',
    title: 'G. Deploy Otomatis GitHub → Cloudflare & Firebase',
    content:
      'Setiap push ke branch main otomatis menjalankan lint, build, dan deploy ke Cloudflare Pages melalui GitHub Actions. Tambahkan secret FIREBASE_SERVICE_ACCOUNT di GitHub bila ingin firestore.rules & firestore.indexes.json ikut ter-deploy otomatis.',
  },
]

export function PanduanModule({ onBack, standalone = false }: PanduanModuleProps) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return GUIDE_CHAPTERS
    return GUIDE_CHAPTERS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) || item.content.toLowerCase().includes(q),
    )
  }, [query])

  return (
    <div
      className={
        standalone
          ? 'min-h-screen bg-[var(--color-canvas)] px-4 py-8 text-[var(--color-ink)] sm:px-6'
          : 'animate-fade-in'
      }
    >
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[var(--color-brand)] uppercase">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Panduan Interaktif MuriaEdu
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--color-ink)]">
              Tutorial Penggunaan Portal MuriaEdu
            </h1>
          </div>

          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Kembali
            </button>
          )}
        </div>

        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-subtle)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari topik panduan (misal: Gemini, Absensi, Firestore, Cloudflare)..."
            className="w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] py-2.5 pr-4 pl-10 text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-brand)]"
          />
        </div>

        <div className="space-y-3">
          {filtered.map((chapter) => (
            <article
              key={chapter.id}
              className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-5 shadow-xs"
            >
              <h2 className="text-base font-bold text-[var(--color-ink)]">
                {chapter.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-ink-muted)]">
                {chapter.content}
              </p>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
