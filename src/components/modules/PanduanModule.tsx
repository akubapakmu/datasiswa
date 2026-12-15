import { useMemo, useState } from 'react'
import { Icon } from '../ui/Icon'
import { Button, Card, CardContent, Input } from '../ui/primitives'

interface PanduanModuleProps {
  onBack?: () => void
  standalone?: boolean
}

const GUIDE_CHAPTERS = [
  {
    id: 'daftar',
    title: 'A. Pendaftaran Umum & Persetujuan Super Admin',
    content:
      'Guru, Kepala Sekolah, dan Pengawas di Kabupaten Kudus dapat mendaftar melalui tab Pendaftaran Umum dengan memilih sekolah (NPSN), kecamatan, desa/kelurahan, dan kode pos. Akun baru otomatis masuk ke daftar Antrean Persetujuan dan langsung aktif begitu disetujui oleh Super Admin MuriaEdu.',
  },
  {
    id: 'profil',
    title: 'B. Melengkapi Profil Sekolah & Kunci AI',
    content:
      'Buka menu Pengaturan untuk melengkapi nama, NIP/NUPTK, data sekolah, kelas ampuan, mata pelajaran, tema Terang/Gelap, serta kunci Google Gemini opsional guna mengaktifkan asisten penyusun otomatis pada Generator RPM dan Bank Soal.',
  },
  {
    id: 'administrasi',
    title: 'C. Administrasi Kelas Lengkap (17 Buku)',
    content:
      'Menu Administrasi Kelas mengelompokkan seluruh administrasi guru dalam 4 bagian: Persiapan (Data Siswa, Jadwal Pelajaran), Harian (Absensi & Rekap Presensi, Jurnal Mengajar, Refleksi, Piket, Keuangan/Tabungan), Perkembangan (Anekdot, Bimbingan BK, Prestasi, Asesmen Awal, Mutasi, Kenaikan & Kelulusan), serta Buku Kelas (Buku Tamu, Humas, Notulen Rapat, Inventaris).',
  },
  {
    id: 'kurikulum',
    title: 'D. Kurikulum CP / TP / ATP, Prota, Promes & Kaldik',
    content:
      'Telusuri 581 topik CP, TP, ATP, Fokus Materi, Struktur Alokasi JP, Prota/Promes, dan Kalender Pendidikan resmi. Klik tombol Pakai ke RPM atau Buat Soal untuk langsung memindahkan CP & TP terpilih ke Generator RPM atau Bank Soal.',
  },
  {
    id: 'rpm-soal',
    title: 'E. Generator RPM & Bank Soal',
    content:
      'Susun Modul Ajar (RPM) secara terstruktur atau berbantuan AI, simpan arsipnya, dan cetak langsung. Pada Bank Soal, kelola soal Pilihan Ganda dan Uraian beserta kunci jawaban serta pembahasan, lalu sembunyikan kunci sebelum mencetak lembar soal siswa.',
  },
  {
    id: 'penilaian',
    title: 'F. Penilaian (Formatif, Sumatif, Remedial, Konversi & e-Rapor)',
    content:
      'Catat nilai Formatif per Target Pembelajaran (TP1–TP8) dengan KKTP otomatis yang mengelompokkan siswa ke daftar Remedial dan Pengayaan. Gunakan tab Sumatif dan Nilai Rapor untuk menghitung nilai akhir, predikat, deskripsi capaian otomatis, dan ekspor CSV e-Rapor.',
  },
  {
    id: 'aplikasi',
    title: 'G. Memasang MuriaEdu sebagai Aplikasi',
    content:
      'MuriaEdu dapat dipasang langsung ke layar utama HP maupun laptop. Klik tombol Pasang Aplikasi di bilah atas atau pilih menu Tambah ke Layar Utama (Add to Home Screen) pada browser Anda agar portal terbuka cepat dalam mode aplikasi penuh.',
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
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="flex flex-col gap-3 border-b border-[var(--color-line)] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[var(--color-ink-subtle)] uppercase">
              <Icon name="book" size={14} />
              Panduan Pengguna MuriaEdu
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--color-ink)]">
              Tutorial Penggunaan Portal MuriaEdu
            </h1>
          </div>

          {onBack && (
            <Button variant="outline" onClick={onBack}>
              <Icon name="arrowLeft" size={14} />
              Kembali
            </Button>
          )}
        </div>

        <div className="relative">
          <Icon
            name="search"
            size={15}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--color-ink-subtle)]"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari topik panduan (misal: Absensi, Keuangan, Kenaikan, Formatif, RPM)..."
            className="pl-9"
          />
        </div>

        <div className="space-y-3">
          {filtered.map((chapter) => (
            <Card key={chapter.id}>
              <CardContent>
                <h2 className="text-sm font-bold text-[var(--color-ink)]">
                  {chapter.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                  {chapter.content}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
