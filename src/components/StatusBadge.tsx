import type { StudentStatus } from '../types/student'

const STATUS_DOT: Record<StudentStatus, string> = {
  Aktif: 'bg-[var(--color-ink)]',
  Cuti: 'bg-[var(--color-ink-subtle)]',
  Lulus: 'bg-zinc-400',
  Pindah: 'border border-[var(--color-ink-subtle)] bg-transparent',
}

export function StatusBadge({ status }: { status: StudentStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--color-line)] bg-[var(--color-surface-muted)] px-2 py-0.5 text-xs font-medium text-[var(--color-ink)]">
      <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[status]}`} aria-hidden="true" />
      {status}
    </span>
  )
}
