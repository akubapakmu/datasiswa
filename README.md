# MuriaEdu — Console Pendidikan (PWA)

Dashboard SaaS monokrom hitam–putih bergaya Google Cloud / Cloudflare Console untuk administrasi sekolah & manajemen data pendidikan Kabupaten Kudus. Berjalan di **Cloudflare Pages + Firebase (Auth & Cloud Firestore)** dan dapat diinstal sebagai **Progressive Web App (PWA)**.

## Fitur & Dataset Terintegrasi

- **Logo Gunung Muria & PWA Penuh**: Favicon SVG + ikon PWA 192×192 / 512×512 (`manifest.json`, `sw.js`, tombol **Install PWA**).
- **Super Admin & Persetujuan Pendaftaran**: Pendaftaran umum memakai data resmi **554 NPSN Sekolah Kabupaten Kudus**, **9 Kecamatan**, **132 Desa/Kelurahan**, dan **Kode Pos** (`public/data_npsn_kudus.json`, `public/data_kudus_wilayah.json`). Pendaftar baru masuk ke antrean `pending` dan baru aktif setelah disetujui **Super Admin** (terkunci langsung di [`firestore.rules`](firestore.rules)).
- **Kurikulum CP / TP / ATP & Alokasi JP**: 581 topik Kurikulum Merdeka SD (`KM-SD-2026-R2`) & 58 struktur alokasi JP Prota/Promes (`public/data_kurikulum_dengan_cp.json`, `public/struktur_alokasi_sd.json`) terhubung 1-klik ke Generator RPM & Bank Soal.
- **Kalender Pendidikan (Kaldik)**: Kalender bulanan interaktif, agenda semester & SKB 3 Menteri 2026–2028 (`public/data_kalender_pendidikan.json`), serta agenda sekolah kustom di Firestore.
- **Administrasi Kelas, Generator RPM (AI/Manual), Bank Soal, Penilaian (SANDI), & Pemberitahuan**.
