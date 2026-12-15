import { Download, Save, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { computeFinalGrade } from '../../services/muriaStore'
import type { GradeInput, GradeRecord } from '../../types/muria'
import type { Student } from '../../types/student'

interface PenilaianModuleProps {
  students: Student[]
  grades: GradeRecord[]
  onSaveGrade: (input: GradeInput) => Promise<void>
  onDeleteGrade: (id: string) => Promise<void>
}

export function PenilaianModule({
  students,
  grades,
  onSaveGrade,
  onDeleteGrade,
}: PenilaianModuleProps) {
  const [studentId, setStudentId] = useState('')
  const [mapel, setMapel] = useState('')
  const [semester, setSemester] = useState('Ganjil')
  const [formatif, setFormatif] = useState(85)
  const [sumatif, setSumatif] = useState(85)
  const [pts, setPts] = useState(80)
  const [pas, setPas] = useState(85)
  const [saving, setSaving] = useState(false)

  const selectedStudent = students.find((s) => s.id === studentId) ?? students[0]
  const preview = computeFinalGrade({ formatif, sumatif, pts, pas })

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedStudent || !mapel.trim()) return
    setSaving(true)
    try {
      await onSaveGrade({
        studentId: selectedStudent.id,
        nis: selectedStudent.nis,
        namaSiswa: selectedStudent.nama,
        kelas: selectedStudent.kelas,
        mapel: mapel.trim(),
        semester,
        formatif,
        sumatif,
        pts,
        pas,
      })
    } finally {
      setSaving(false)
    }
  }

  function exportGradesCsv() {
    const headers = [
      'NIS',
      'Nama Siswa',
      'Kelas',
      'Mata Pelajaran',
      'Semester',
      'Formatif',
      'Sumatif',
      'PTS',
      'PAS',
      'Nilai Akhir',
      'Predikat',
    ]
    const rows = grades.map((g) => [
      g.nis,
      g.namaSiswa,
      g.kelas,
      g.mapel,
      g.semester,
      String(g.formatif),
      String(g.sumatif),
      String(g.pts),
      String(g.pas),
      String(g.nilaiAkhir),
      g.predikat,
    ])
    const csv = [headers.join(','), ...rows.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(','))].join('\r\n')
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `rekap-nilai-muriaedu-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-ink)]">
            Penilaian (SANDI)
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
            Input nilai Formatif, Sumatif, PTS, dan PAS dengan perhitungan nilai akhir
            serta predikat otomatis.
          </p>
        </div>
        <button
          type="button"
          disabled={grades.length === 0}
          onClick={exportGradesCsv}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--color-ink)] disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Ekspor Rekap CSV
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-3.5 rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-5 shadow-xs lg:col-span-4"
        >
          <h2 className="text-base font-bold text-[var(--color-ink)]">
            Input Nilai Siswa
          </h2>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-muted)]">
              Pilih Siswa
            </label>
            <select
              value={selectedStudent?.id ?? ''}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-ink)] outline-none"
            >
              {students.length === 0 && <option value="">Belum ada data siswa</option>}
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nama} ({s.kelas} · {s.nis})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-muted)]">
                Mata Pelajaran *
              </label>
              <input
                type="text"
                required
                value={mapel}
                onChange={(e) => setMapel(e.target.value)}
                placeholder="Matematika"
                className="w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-ink)] outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-muted)]">
                Semester
              </label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-ink)] outline-none"
              >
                <option value="Ganjil">Ganjil</option>
                <option value="Genap">Genap</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Formatif', value: formatif, set: setFormatif },
              { label: 'Sumatif', value: sumatif, set: setSumatif },
              { label: 'PTS', value: pts, set: setPts },
              { label: 'PAS', value: pas, set: setPas },
            ].map((item) => (
              <div key={item.label}>
                <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-muted)]">
                  {item.label}
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={item.value}
                  onChange={(e) => item.set(Number(e.target.value))}
                  className="font-mono-num w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-ink)] outline-none"
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] px-3.5 py-2.5 text-sm">
            <span className="text-[var(--color-ink-muted)]">Nilai Akhir</span>
            <span className="font-mono-num font-bold text-[var(--color-brand)]">
              {preview.nilaiAkhir} ({preview.predikat})
            </span>
          </div>

          <button
            type="submit"
            disabled={saving || !selectedStudent}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-brand)] px-4 py-2.5 text-sm font-semibold text-[var(--color-brand-ink)] transition hover:bg-[var(--color-brand-hover)] disabled:opacity-50"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {saving ? 'Menyimpan...' : 'Simpan Nilai'}
          </button>
        </form>

        <section className="overflow-hidden rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] shadow-xs lg:col-span-8">
          {grades.length === 0 ? (
            <div className="p-10 text-center text-sm text-[var(--color-ink-muted)]">
              Belum ada rekap nilai tersimpan di Firestore.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-line)] bg-[var(--color-canvas)] text-xs font-semibold text-[var(--color-ink-subtle)] uppercase">
                    <th className="px-4 py-3">Siswa</th>
                    <th className="px-4 py-3">Mapel</th>
                    <th className="px-4 py-3 text-center">F / S / PTS / PAS</th>
                    <th className="px-4 py-3 text-center">Akhir</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-line)]">
                  {grades.map((g) => (
                    <tr key={g.id}>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[var(--color-ink)]">
                          {g.namaSiswa}
                        </div>
                        <div className="font-mono-num text-xs text-[var(--color-ink-subtle)]">
                          {g.nis} · {g.kelas}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{g.mapel}</div>
                        <div className="text-xs text-[var(--color-ink-subtle)]">
                          Sem. {g.semester}
                        </div>
                      </td>
                      <td className="font-mono-num px-4 py-3 text-center text-xs text-[var(--color-ink-muted)]">
                        {g.formatif} / {g.sumatif} / {g.pts} / {g.pas}
                      </td>
                      <td className="font-mono-num px-4 py-3 text-center font-bold text-[var(--color-brand)]">
                        {g.nilaiAkhir} ({g.predikat})
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => void onDeleteGrade(g.id)}
                          aria-label={`Hapus nilai ${g.namaSiswa}`}
                          className="rounded-lg p-1.5 text-[var(--color-ink-subtle)] hover:bg-rose-500/10 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
