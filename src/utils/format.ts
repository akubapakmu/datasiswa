import type { Student } from '../types/student'

export function formatIndonesianDate(isoDate: string): string {
  if (!isoDate) return '—'
  const parsed = new Date(`${isoDate}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return isoDate
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed)
}

export function getFriendlyErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : ''

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email atau kata sandi tidak cocok.'
    case 'auth/email-already-in-use':
      return 'Email ini sudah terdaftar. Silakan masuk dengan akun tersebut.'
    case 'auth/weak-password':
      return 'Kata sandi terlalu lemah. Gunakan minimal 6 karakter.'
    case 'auth/invalid-email':
      return 'Format alamat email tidak valid.'
    case 'auth/popup-closed-by-user':
      return 'Proses masuk dengan Google dibatalkan.'
    case 'auth/operation-not-allowed':
      return 'Metode login ini belum diaktifkan di Firebase Console (Authentication → Sign-in method).'
    case 'auth/unauthorized-domain':
      return 'Domain ini belum didaftarkan di Firebase Console (Authentication → Settings → Authorized domains).'
    case 'permission-denied':
      return 'Akses ditolak oleh Firestore Security Rules. Pastikan Anda sudah login dan rules sudah di-deploy.'
    case 'unavailable':
      return 'Tidak dapat terhubung ke server Firebase. Periksa koneksi internet Anda.'
    default:
      if (error instanceof Error && error.message) {
        return error.message
      }
      return 'Terjadi kesalahan. Silakan coba lagi.'
  }
}

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}

export function exportStudentsToCsv(students: Student[]): void {
  const headers = [
    'NIS',
    'Nama Lengkap',
    'Kelas',
    'Jenis Kelamin',
    'Tanggal Lahir',
    'Nama Wali',
    'Telepon',
    'Alamat',
    'Status',
  ]

  const rows = students.map((student) => [
    student.nis,
    student.nama,
    student.kelas,
    student.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan',
    student.tanggalLahir,
    student.namaWali,
    student.telepon,
    student.alamat,
    student.status,
  ])

  const csvContent = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\r\n')

  const blob = new Blob([`\uFEFF${csvContent}`], {
    type: 'text/csv;charset=utf-8;',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const stamp = new Date().toISOString().slice(0, 10)
  link.href = url
  link.download = `data-siswa-${stamp}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
