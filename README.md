# DataSiswa

Aplikasi manajemen data siswa berbasis **React + Vite + TypeScript + Tailwind CSS**, menggunakan **Firebase (Cloud Firestore + Authentication)** sebagai backend/database, dan **Cloudflare Pages + GitHub Actions** untuk deploy otomatis setiap kali ada `push` ke branch `main`.

## Fitur Utama

- **Autentikasi Firebase**: Login & pendaftaran dengan Email/Password serta Google Sign-In.
- **CRUD Data Siswa Real-Time**: Tambah, ubah, hapus, dan sinkronisasi otomatis ke koleksi `students` di Cloud Firestore.
- **Pencarian, Filter & Ekspor CSV**: Filter berdasarkan kelas, status (`Aktif`, `Cuti`, `Lulus`, `Pindah`), pencarian cepat, dan ekspor data ke file `.csv`.
- **Mode Demo Lokal**: Jika environment variable Firebase belum diisi, aplikasi menampilkan panduan setup sekaligus tombol **Mode Demo Lokal** untuk mencoba UI langsung.
- **Auto-Deploy Cloudflare Pages**: Build, lint, dan deploy otomatis lewat GitHub Actions (Production di `main`, Preview di Pull Request).

---

## 1. Setup Firebase (Database & Auth)

1. Buka [Firebase Console](https://console.firebase.google.com/) dan buat project baru (atau pilih project yang sudah ada).
2. Daftarkan aplikasi Web (**Project Settings → General → Your apps → Add app → Web**) dan salin nilai `firebaseConfig`.
3. Aktifkan **Authentication**:
   - Buka **Build → Authentication → Sign-in method**.
   - Aktifkan **Email/Password** (dan **Google** jika ingin login dengan akun Google).
   - Setelah deploy ke Cloudflare Pages, tambahkan domain `*.pages.dev` (atau custom domain Anda) di **Authentication → Settings → Authorized domains**.
4. Aktifkan **Cloud Firestore**:
   - Buka **Build → Firestore Database → Create database** (pilih region terdekat seperti `asia-southeast2` Jakarta).
5. Deploy Security Rules & Index dari repo ini (opsional via Firebase CLI, atau salin isi `firestore.rules` ke tab Rules di Firebase Console):
   ```bash
   npx firebase-tools login
   npx firebase-tools use --add
   npm run firebase:rules
   ```

---

## 2. Setup Auto-Deploy Cloudflare Pages (GitHub Actions)

Workflow sudah tersedia di `.github/workflows/deploy-cloudflare.yml`. Agar setiap push ke `main` langsung ter-deploy ke Cloudflare Pages, tambahkan secrets berikut di GitHub:

Buka repository GitHub Anda → **Settings → Secrets and variables → Actions → New repository secret**:

### Secrets Cloudflare (Wajib)

| Nama Secret | Cara Mendapatkan |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | Cloudflare Dashboard → **My Profile → API Tokens → Create Token** → pilih template **Edit Cloudflare Workers** atau custom token dengan permission **Account → Cloudflare Pages: Edit**. |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare Dashboard → pilih domain atau **Workers & Pages** → salin **Account ID** di sidebar kanan. |

### Secrets Firebase (Wajib untuk Production)

| Nama Secret | Sumber di `firebaseConfig` |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | `apiKey` |
| `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` |
| `VITE_FIREBASE_PROJECT_ID` | `projectId` |
| `VITE_FIREBASE_STORAGE_BUCKET` | `storageBucket` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` |
| `VITE_FIREBASE_APP_ID` | `appId` |
| `VITE_FIREBASE_MEASUREMENT_ID` | *(Opsional)* `measurementId` |

### Repository Variable (Opsional)

Di tab **Variables** (**Settings → Secrets and variables → Actions → Variables**):
- `CLOUDFLARE_PAGES_PROJECT`: nama project Cloudflare Pages (default: `datasiswa`).

Workflow otomatis membuat project Cloudflare Pages jika belum ada, lalu men-deploy isi folder `dist/`.

---

## 3. Menjalankan Secara Lokal

```bash
# 1. Install dependencies
npm install

# 2. Salin contoh environment variable dan isi kredensial Firebase
cp .env.example .env

# 3. Jalankan dev server
npm run dev
```

### Script Tersedia

- `npm run dev` — Menjalankan server pengembangan Vite
- `npm run lint` — Menjalankan pemeriksaan Oxlint
- `npm run build` — Type-check TypeScript (`tsc -b`) dan build produksi ke `dist/`
- `npm run cf:dev` — Preview hasil build menggunakan runtime Cloudflare Pages lokal (`wrangler pages dev dist`)
- `npm run cf:deploy` — Deploy manual langsung dari mesin lokal ke Cloudflare Pages
- `npm run firebase:rules` — Deploy `firestore.rules` dan `firestore.indexes.json` ke Firebase
