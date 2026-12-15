import {
  Building2,
  Check,
  Clock,
  Search,
  Shield,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { loadKudusSchools, loadKudusWilayah } from '../../services/kudusData'
import type { KudusSchool, KudusWilayahDataset } from '../../types/kudus'
import {
  USER_ROLES,
  type ApprovalStatus,
  type UserProfile,
  type UserRole,
} from '../../types/muria'

type AdminSubTab = 'pending' | 'users' | 'schools'

interface SuperAdminModuleProps {
  currentUid: string
  users: UserProfile[]
  onUpdateUser: (
    targetUid: string,
    status: ApprovalStatus,
    role: UserRole,
    note?: string,
  ) => Promise<void>
  onDeleteUser: (targetUid: string) => Promise<void>
}

export function SuperAdminModule({
  currentUid,
  users,
  onUpdateUser,
  onDeleteUser,
}: SuperAdminModuleProps) {
  const [tab, setTab] = useState<AdminSubTab>('pending')
  const [roleDrafts, setRoleDrafts] = useState<Record<string, UserRole>>({})
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({})
  const [busyUid, setBusyUid] = useState<string | null>(null)
  const [userSearch, setUserSearch] = useState('')

  // Kudus directory
  const [schools, setSchools] = useState<KudusSchool[]>([])
  const [wilayah, setWilayah] = useState<KudusWilayahDataset | null>(null)
  const [schoolSearch, setSchoolSearch] = useState('')
  const [kecFilter, setKecFilter] = useState('ALL')

  useEffect(() => {
    let active = true
    Promise.all([loadKudusSchools(), loadKudusWilayah()])
      .then(([s, w]) => {
        if (!active) return
        setSchools(s)
        setWilayah(w)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const pendingUsers = useMemo(
    () => users.filter((u) => u.approvalStatus === 'pending'),
    [users],
  )

  const managedUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase()
    return users
      .filter((u) => u.approvalStatus !== 'pending')
      .filter((u) => {
        if (!q) return true
        return (
          u.nama.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.namaSekolah.toLowerCase().includes(q) ||
          u.npsn.toLowerCase().includes(q) ||
          u.kecamatan.toLowerCase().includes(q)
        )
      })
  }, [users, userSearch])

  const filteredSchools = useMemo(() => {
    const q = schoolSearch.trim().toLowerCase()
    return schools
      .filter((s) => kecFilter === 'ALL' || s.kecamatan === kecFilter)
      .filter((s) => {
        if (!q) return true
        return (
          s.npsn.toLowerCase().includes(q) ||
          s.nama.toLowerCase().includes(q) ||
          s.desa.toLowerCase().includes(q) ||
          s.kode_pos.includes(q)
        )
      })
  }, [schools, schoolSearch, kecFilter])

  async function handleAction(
    u: UserProfile,
    nextStatus: ApprovalStatus,
    nextRole?: UserRole,
  ) {
    setBusyUid(u.uid)
    try {
      await onUpdateUser(
        u.uid,
        nextStatus,
        nextRole ?? roleDrafts[u.uid] ?? u.requestedRole ?? u.role,
        noteDrafts[u.uid] ?? '',
      )
    } finally {
      setBusyUid(null)
    }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col gap-3 border-b border-[var(--color-line)] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[var(--color-ink-subtle)] uppercase">
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            Super Admin Control Center
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--color-ink)]">
            Persetujuan Pendaftaran &amp; Pengguna
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
            Verifikasi pendaftaran akun baru, kelola peran pengguna, dan telusuri direktori
            554 NPSN sekolah Kabupaten Kudus.
          </p>
        </div>

        <div className="inline-flex flex-wrap rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] p-1">
          <button
            id="superadmin-tab-pending"
            type="button"
            onClick={() => setTab('pending')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
              tab === 'pending'
                ? 'bg-[var(--color-brand)] text-[var(--color-brand-ink)]'
                : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            Antrean ({pendingUsers.length})
          </button>
          <button
            id="superadmin-tab-users"
            type="button"
            onClick={() => setTab('users')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
              tab === 'users'
                ? 'bg-[var(--color-brand)] text-[var(--color-brand-ink)]'
                : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            Pengguna ({users.length - pendingUsers.length})
          </button>
          <button
            id="superadmin-tab-schools"
            type="button"
            onClick={() => setTab('schools')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
              tab === 'schools'
                ? 'bg-[var(--color-brand)] text-[var(--color-brand-ink)]'
                : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
            Sekolah Kudus ({schools.length})
          </button>
        </div>
      </div>

      {tab === 'pending' && (
        <section className="space-y-3">
          {pendingUsers.length === 0 ? (
            <div className="rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] p-12 text-center">
              <p className="text-sm font-semibold text-[var(--color-ink)]">
                Tidak ada pendaftar yang menunggu persetujuan
              </p>
              <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
                Setiap akun baru yang mendaftar melalui form Pendaftaran Umum akan otomatis
                muncul di antrean ini.
              </p>
            </div>
          ) : (
            pendingUsers.map((u) => {
              const selectedRole = roleDrafts[u.uid] ?? u.requestedRole ?? u.role
              const busy = busyUid === u.uid
              return (
                <article
                  key={u.uid}
                  className="rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] p-5 shadow-xs"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded border border-[var(--color-ink)] px-2 py-0.5 text-[10px] font-bold uppercase">
                          Menunggu Verifikasi
                        </span>
                        <h2 className="text-base font-bold text-[var(--color-ink)]">
                          {u.nama}
                        </h2>
                        <span className="font-mono-num text-xs text-[var(--color-ink-subtle)]">
                          {u.email}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--color-ink-muted)]">
                        <strong>Sekolah:</strong> {u.namaSekolah || '—'}{' '}
                        {u.npsn && (
                          <span className="font-mono-num">(NPSN {u.npsn})</span>
                        )}{' '}
                        {u.bentukSekolah && `· ${u.bentukSekolah}`}
                      </p>
                      <p className="text-xs text-[var(--color-ink-muted)]">
                        <strong>Wilayah Kudus:</strong>{' '}
                        {[u.desa, u.kecamatan && `Kec. ${u.kecamatan}`, u.kodePos]
                          .filter(Boolean)
                          .join(', ') || '—'}
                        {u.nip ? ` · NIP/NUPTK: ${u.nip}` : ''}
                      </p>
                    </div>

                    <div className="flex flex-col gap-2 sm:min-w-[280px]">
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <select
                          aria-label={`Tetapkan peran untuk ${u.nama}`}
                          value={selectedRole}
                          onChange={(e) =>
                            setRoleDrafts((prev) => ({
                              ...prev,
                              [u.uid]: e.target.value as UserRole,
                            }))
                          }
                          className="rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] px-2.5 py-1.5 text-xs font-medium outline-none"
                        >
                          {USER_ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={noteDrafts[u.uid] ?? ''}
                          onChange={(e) =>
                            setNoteDrafts((prev) => ({ ...prev, [u.uid]: e.target.value }))
                          }
                          placeholder="Catatan (opsional)"
                          className="rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] px-2.5 py-1.5 text-xs outline-none"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleAction(u, 'approved', selectedRole)}
                          className="btn-primary inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition disabled:opacity-50"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Setujui
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleAction(u, 'rejected', selectedRole)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] px-3 py-2 text-xs font-semibold text-[var(--color-ink)] transition hover:bg-[var(--color-surface-muted)] disabled:opacity-50"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          Tolak
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })
          )}
        </section>
      )}

      {tab === 'users' && (
        <section className="overflow-hidden rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)]">
          <div className="border-b border-[var(--color-line)] p-4">
            <div className="relative max-w-md">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-ink-subtle)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Cari pengguna, email, NPSN, sekolah, atau kecamatan..."
                className="w-full rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] py-1.5 pr-3 pl-8.5 text-xs outline-none focus:border-[var(--color-ink)]"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--color-line)] bg-[var(--color-canvas)] font-semibold text-[var(--color-ink-subtle)] uppercase">
                  <th className="px-4 py-3">Pengguna</th>
                  <th className="px-4 py-3">Sekolah / NPSN</th>
                  <th className="px-4 py-3">Wilayah Kudus</th>
                  <th className="px-4 py-3">Peran</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-line)]">
                {managedUsers.map((u) => {
                  const isSelf = u.uid === currentUid
                  return (
                    <tr key={u.uid}>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[var(--color-ink)]">{u.nama}</div>
                        <div className="font-mono-num text-[11px] text-[var(--color-ink-subtle)]">
                          {u.email}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{u.namaSekolah || '—'}</div>
                        <div className="font-mono-num text-[11px] text-[var(--color-ink-subtle)]">
                          {u.npsn || '—'}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[var(--color-ink-muted)]">
                        {[u.desa, u.kecamatan, u.kodePos].filter(Boolean).join(', ') || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          disabled={isSelf || busyUid === u.uid}
                          value={u.role}
                          onChange={(e) =>
                            void handleAction(u, u.approvalStatus, e.target.value as UserRole)
                          }
                          className="rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] px-2 py-1 text-xs outline-none disabled:opacity-60"
                        >
                          {USER_ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center rounded border border-[var(--color-line)] bg-[var(--color-surface-muted)] px-2 py-0.5 text-[11px] font-medium">
                          {u.approvalStatus === 'approved' ? 'Disetujui' : 'Ditolak'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {!isSelf && (
                          <div className="inline-flex items-center gap-1.5">
                            {u.approvalStatus !== 'approved' ? (
                              <button
                                type="button"
                                onClick={() => void handleAction(u, 'approved', u.role)}
                                className="btn-primary rounded px-2 py-1 text-[11px] font-semibold"
                              >
                                Aktifkan
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => void handleAction(u, 'rejected', u.role)}
                                className="rounded border border-[var(--color-line)] px-2 py-1 text-[11px] font-medium hover:bg-[var(--color-surface-muted)]"
                              >
                                Tangguhkan
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => void onDeleteUser(u.uid)}
                              aria-label={`Hapus profil ${u.nama}`}
                              className="rounded p-1 text-[var(--color-ink-subtle)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-ink)]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'schools' && (
        <section className="overflow-hidden rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)]">
          <div className="flex flex-col gap-2.5 border-b border-[var(--color-line)] p-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-ink-subtle)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={schoolSearch}
                onChange={(e) => setSchoolSearch(e.target.value)}
                placeholder="Cari NPSN, nama sekolah, desa, atau kode pos Kudus..."
                className="w-full rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] py-1.5 pr-3 pl-8.5 text-xs outline-none focus:border-[var(--color-ink)]"
              />
            </div>
            <select
              aria-label="Filter kecamatan Kudus"
              value={kecFilter}
              onChange={(e) => setKecFilter(e.target.value)}
              className="rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-1.5 text-xs font-semibold outline-none"
            >
              <option value="ALL">Semua Kecamatan (9)</option>
              {(wilayah?.kecamatan ?? []).map((k) => (
                <option key={k} value={k}>
                  Kec. {k}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--color-line)] bg-[var(--color-canvas)] font-semibold text-[var(--color-ink-subtle)] uppercase">
                  <th className="px-4 py-3">NPSN</th>
                  <th className="px-4 py-3">Nama Sekolah</th>
                  <th className="px-4 py-3">Jenjang</th>
                  <th className="px-4 py-3">Kecamatan / Desa</th>
                  <th className="px-4 py-3">Kode Pos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-line)]">
                {filteredSchools.slice(0, 80).map((s) => (
                  <tr key={s.npsn}>
                    <td className="font-mono-num whitespace-nowrap px-4 py-2.5 font-medium">
                      {s.npsn}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="font-semibold text-[var(--color-ink)]">{s.nama}</div>
                      <div className="text-[11px] text-[var(--color-ink-subtle)]">
                        {s.alamat}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5">
                      {s.bentuk} · {s.status}
                    </td>
                    <td className="px-4 py-2.5 text-[var(--color-ink-muted)]">
                      Kec. {s.kecamatan}
                      {s.desa ? `, ${s.desa}` : ''}
                    </td>
                    <td className="font-mono-num whitespace-nowrap px-4 py-2.5">
                      {s.kode_pos || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-[var(--color-line)] px-4 py-2.5 text-[11px] text-[var(--color-ink-subtle)]">
            Menampilkan {Math.min(filteredSchools.length, 80)} dari {filteredSchools.length}{' '}
            sekolah terdaftar di Kabupaten Kudus.
          </div>
        </section>
      )}
    </div>
  )
}
