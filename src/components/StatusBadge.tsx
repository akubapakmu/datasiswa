import type { StudentStatus } from '../types/student'

const STATUS_STYLES: Record<StudentStatus, string> = {
  Aktif: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Cuti: 'bg-amber-50 text-amber-800 border-amber-200',
  Lulus: 'bg-sky-50 text-sky-800 border-sky-200',
  Pindah: 'bg-stone-100 text-stone-700 border-stone-200',
}

export function StatusBadge({ status }: { status: StudentStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  )
}
