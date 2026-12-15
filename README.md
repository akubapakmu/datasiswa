# DataSiswa

Aplikasi manajemen data siswa berbasis **React + Vite + TypeScript + Tailwind CSS** yang berjalan sepenuhnya di cloud dengan alur **GitHub → Cloudflare Pages & Firebase** (Cloud Firestore + Firebase Authentication).

## Arsitektur Deploy Otomatis

Setiap kali ada `push` ke branch `main`, workflow [`.github/workflows/deploy-cloudflare.yml`](.github/workflows/deploy-cloudflare.yml) berjalan otomatis di GitHub Actions:

1. **Cloudflare Pages** — Lint, build produksi (`dist/`) dengan konfigurasi Firebase dari GitHub Secrets, membuat project Pages jika belum ada, lalu deploy langsung ke Cloudflare Pages.
2. **Firebase Firestore** — Otomatis men-deploy [`firestore.rules`](firestore.rules) dan [`firestore.indexes.json`](firestore.indexes.json) ke project Firebase Anda (jika secret `FIREBASE_SERVICE_ACCOUNT` diisi).

---

## Konfigurasi GitHub Secrets

Buka repository GitHub Anda → **Settings → Secrets and variables → Actions → Repository secrets**:

### 1. Cloudflare Pages (Wajib)

| Nama Secret | Cara Mendapatkan |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | Cloudflare Dashboard → **My Profile → API Tokens → Create Token** dengan permission **Account → Cloudflare Pages: Edit**. |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare Dashboard → **Workers & Pages** → salin **Account ID** di sidebar kanan. |

*(Opsional)* Di tab **Variables**, tambahkan `CLOUDFLARE_PAGES_PROJECT` jika ingin memakai nama project selain `datasiswa`.

### 2. Firebase Web App (Wajib)

Ambil dari **Firebase Console → Project Settings → General → Your apps → Web**:

| Nama Secret | Sumber di `firebaseConfig` |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | `apiKey` |
| `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` |
| `VITE_FIREBASE_PROJECT_ID` | `projectId` |
| `VITE_FIREBASE_STORAGE_BUCKET` | `storageBucket` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` |
| `VITE_FIREBASE_APP_ID` | `appId` |
| `VITE_FIREBASE_MEASUREMENT_ID` | *(Opsional)* `measurementId` |

### 3. Auto-Deploy Firestore Rules & Indexes (Opsional, Disarankan)

| Nama Secret | Cara Mendapatkan |
| --- | --- |
| `FIREBASE_SERVICE_ACCOUNT` | Firebase Console → **Project Settings → Service accounts → Generate new private key** → salin seluruh isi file JSON ke secret ini. |

---

## Aktivasi di Firebase Console

1. Aktifkan **Authentication** (**Build → Authentication → Sign-in method**): pilih **Email/Password** dan/atau **Google**.
2. Aktifkan **Cloud Firestore** (**Build → Firestore Database → Create database**, disarankan region `asia-southeast2` Jakarta).
3. Setelah deploy pertama ke Cloudflare Pages berhasil, tambahkan domain `*.pages.dev` (atau custom domain Anda) di **Authentication → Settings → Authorized domains**.
