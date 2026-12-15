import { Building2, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { loadKudusSchools, loadKudusWilayah } from '../services/kudusData'
import type { KudusSchool, KudusWilayahDataset } from '../types/kudus'

export interface KudusSelection {
  npsn: string
  namaSekolah: string
  bentukSekolah: string
  kecamatan: string
  desa: string
  kodePos: string
  alamatSekolah: string
}

interface KudusSchoolPickerProps {
  value: KudusSelection
  onChange: (next: KudusSelection) => void
}

export function KudusSchoolPicker({ value, onChange }: KudusSchoolPickerProps) {
  const [wilayah, setWilayah] = useState<KudusWilayahDataset | null>(null)
  const [schools, setSchools] = useState<KudusSchool[]>([])
  const [query, setQuery] = useState('')
  const [openList, setOpenList] = useState(false)

  useEffect(() => {
    let active = true
    Promise.all([loadKudusWilayah(), loadKudusSchools()])
      .then(([w, s]) => {
        if (!active) return
        setWilayah(w)
        setSchools(s)
      })
      .catch(() => {
        // Fallback manual tetap berfungsi jika dataset gagal dimuat
      })
    return () => {
      active = false
    }
  }, [])

  const matchedSchools = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return schools.slice(0, 12)
    return schools
      .filter(
        (s) =>
          s.npsn.toLowerCase().includes(q) ||
          s.nama.toLowerCase().includes(q) ||
          s.kecamatan.toLowerCase().includes(q) ||
          s.desa.toLowerCase().includes(q),
      )
      .slice(0, 20)
  }, [schools, query])

  const desaOptions = useMemo(() => {
    if (!wilayah) return []
    if (!value.kecamatan) return wilayah.desa
    return wilayah.desa.filter(
      (d) => d.kecamatan.toLowerCase() === value.kecamatan.toLowerCase(),
    )
  }, [wilayah, value.kecamatan])

  function handleSelectSchool(school: KudusSchool) {
    onChange({
      npsn: school.npsn,
      namaSekolah: school.nama,
      bentukSekolah: school.bentuk,
      kecamatan: school.kecamatan,
      desa: school.desa,
      kodePos: school.kode_pos,
      alamatSekolah: school.alamat,
    })
    setQuery(`${school.npsn} — ${school.nama}`)
    setOpenList(false)
  }

  return (
    <div className="space-y-3 rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)] p-3.5">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-ink)]">
          <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
          Data Sekolah &amp; Wilayah (Kab. Kudus)
        </span>
        <span className="font-mono-num text-[10px] text-[var(--color-ink-subtle)]">
          {schools.length} NPSN · {wilayah?.desa.length ?? 132} Desa
        </span>
      </div>

      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-ink-subtle)]"
          aria-hidden="true"
        />
        <input
          id="kudus-school-search"
          type="text"
          value={query}
          onFocus={() => setOpenList(true)}
          onChange={(e) => {
            setQuery(e.target.value)
            setOpenList(true)
          }}
          placeholder="Cari NPSN atau nama sekolah Kudus (mis. 20318004 / SD 1 Bacin)..."
          className="w-full rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] py-2 pr-3 pl-8.5 text-xs text-[var(--color-ink)] outline-none focus:border-[var(--color-ink)]"
        />

        {openList && matchedSchools.length > 0 && (
          <div className="absolute z-30 mt-1 max-h-52 w-full overflow-y-auto rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] shadow-lg">
            {matchedSchools.map((s) => (
              <button
                key={s.npsn}
                type="button"
                onClick={() => handleSelectSchool(s)}
                className="flex w-full items-start justify-between gap-2 border-b border-[var(--color-line)] px-3 py-2 text-left text-xs transition last:border-b-0 hover:bg-[var(--color-surface-muted)]"
              >
                <div>
                  <p className="font-semibold text-[var(--color-ink)]">{s.nama}</p>
                  <p className="text-[11px] text-[var(--color-ink-subtle)]">
                    Kec. {s.kecamatan}
                    {s.desa ? `, ${s.desa}` : ''} {s.kode_pos ? `(${s.kode_pos})` : ''}
                  </p>
                </div>
                <span className="font-mono-num shrink-0 rounded border border-[var(--color-line)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--color-ink-muted)]">
                  {s.npsn}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-[11px] font-medium text-[var(--color-ink-muted)]">
            NPSN
          </label>
          <input
            type="text"
            value={value.npsn}
            onChange={(e) => onChange({ ...value, npsn: e.target.value })}
            placeholder="8 digit NPSN"
            className="font-mono-num w-full rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] px-2.5 py-1.5 text-xs outline-none focus:border-[var(--color-ink)]"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-[11px] font-medium text-[var(--color-ink-muted)]">
            Nama Sekolah *
          </label>
          <input
            type="text"
            required
            value={value.namaSekolah}
            onChange={(e) => onChange({ ...value, namaSekolah: e.target.value })}
            placeholder="Nama satuan pendidikan"
            className="w-full rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] px-2.5 py-1.5 text-xs outline-none focus:border-[var(--color-ink)]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-[11px] font-medium text-[var(--color-ink-muted)]">
            Kecamatan *
          </label>
          <select
            required
            value={value.kecamatan}
            onChange={(e) =>
              onChange({ ...value, kecamatan: e.target.value, desa: '', kodePos: '' })
            }
            className="w-full rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] px-2.5 py-1.5 text-xs outline-none focus:border-[var(--color-ink)]"
          >
            <option value="">Pilih Kecamatan</option>
            {(wilayah?.kecamatan ?? [
              'Bae',
              'Dawe',
              'Gebog',
              'Jati',
              'Jekulo',
              'Kaliwungu',
              'Kota Kudus',
              'Mejobo',
              'Undaan',
            ]).map((kec) => (
              <option key={kec} value={kec}>
                {kec}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-[var(--color-ink-muted)]">
            Desa / Kelurahan
          </label>
          <select
            value={value.desa}
            onChange={(e) => {
              const selectedDesa = desaOptions.find((d) => d.desa === e.target.value)
              onChange({
                ...value,
                desa: e.target.value,
                kodePos: selectedDesa?.kode_pos ?? value.kodePos,
              })
            }}
            className="w-full rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] px-2.5 py-1.5 text-xs outline-none focus:border-[var(--color-ink)]"
          >
            <option value="">Pilih Desa/Kelurahan</option>
            {desaOptions.map((d) => (
              <option key={d.kode} value={d.desa}>
                {d.desa}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-[var(--color-ink-muted)]">
            Kode Pos
          </label>
          <input
            type="text"
            value={value.kodePos}
            onChange={(e) => onChange({ ...value, kodePos: e.target.value })}
            placeholder="593xx"
            className="font-mono-num w-full rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] px-2.5 py-1.5 text-xs outline-none focus:border-[var(--color-ink)]"
          />
        </div>
      </div>
    </div>
  )
}
