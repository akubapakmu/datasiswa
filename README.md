# MuriaEdu — Future Of Learning

Portal administrasi guru dan manajemen sekolah **MuriaEdu**, dibangun dengan **React + Vite + TypeScript + Tailwind CSS**, database **Firebase (Cloud Firestore + Authentication)**, dan auto-deploy langsung dari **GitHub → Cloudflare Pages & Firebase**.

## Modul Utama MuriaEdu

1. **Beranda Portal** — Quote harian, ringkasan progres administrasi real-time, dan akses cepat 6 modul.
2. **Administrasi Kelas** — Buku Induk Siswa (CRUD, filter kelas/status, ekspor CSV), Absensi Harian, dan Jurnal Mengajar.
3. **Generator RPM (Modul Ajar)** — Penyusun Rencana Pembelajaran Mendalam manual atau berbantuan **Google Gemini AI** + cetak rapi.
4. **Bank Soal** — Koleksi soal Pilihan Ganda & Uraian dengan opsi bantuan AI, toggle kunci jawaban, dan cetak lembar soal.
5. **Penilaian (SANDI)** — Input nilai Formatif, Sumatif, PTS, PAS dengan perhitungan nilai akhir & predikat otomatis + ekspor CSV.
6. **Pemberitahuan & Pengaturan** — Broadcast pengumuman/quote, profil guru & sekolah, peran pengguna, Gemini API Key, tema Terang/Gelap, serta **Panduan Interaktif**.

---

## Alur Auto-Deploy (GitHub → Cloudflare Pages & Firebase)

Workflow [`.github/workflows/deploy-cloudflare.yml`](.github/workflows/deploy-cloudflare.yml) berjalan otomatis pada setiap `push` ke branch `main`:

- **Cloudflare Pages**: membaca `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_PAGES_PROJECT` (mendukung Secret maupun Variable), dan seluruh `VITE_FIREBASE_*` Secrets.
- **Firebase Firestore**: jika `FIREBASE_SERVICE_ACCOUNT` diisi di GitHub Secrets, workflow juga otomatis men-deploy [`firestore.rules`](firestore.rules) dan [`firestore.indexes.json`](firestore.indexes.json).
