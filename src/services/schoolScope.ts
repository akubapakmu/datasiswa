import type { KudusSchool } from '../types/kudus'
import type { UserProfile } from '../types/muria'

/**
 * Multi-school isolation per Kabupaten Kudus NPSN:
 * - Super Admin: null (semua sekolah, kecuali sedang memfilter 1 sekolah)
 * - Pengawas: semua NPSN di kecamatannya + binaanNpsn - excludedBinaanNpsn
 * - Kepala Sekolah / Guru Kelas / Guru Mapel: hanya NPSN sekolahnya sendiri
 */
export function resolveAllowedNpsns(
  profile: UserProfile | null,
  kudusSchools: KudusSchool[],
  superAdminFilterNpsn = 'ALL',
): Set<string> | null {
  if (!profile) return new Set()

  if (profile.role === 'Super Admin') {
    if (superAdminFilterNpsn && superAdminFilterNpsn !== 'ALL') {
      return new Set([superAdminFilterNpsn])
    }
    return null
  }

  if (profile.role === 'Pengawas') {
    const allowed = new Set<string>()
    const kec = profile.kecamatan.trim().toLowerCase()
    if (kec) {
      for (const s of kudusSchools) {
        if (s.kecamatan.trim().toLowerCase() === kec) {
          allowed.add(s.npsn)
        }
      }
    }
    for (const extra of profile.binaanNpsn ?? []) {
      if (extra.trim()) allowed.add(extra.trim())
    }
    for (const removed of profile.excludedBinaanNpsn ?? []) {
      allowed.delete(removed.trim())
    }
    if (profile.npsn.trim() && !(profile.excludedBinaanNpsn ?? []).includes(profile.npsn.trim())) {
      allowed.add(profile.npsn.trim())
    }
    return allowed
  }

  // Kepala Sekolah, Guru Kelas, Guru Mapel -> isolated to own school NPSN
  const own = profile.npsn.trim()
  return own ? new Set([own]) : null
}

export function matchesSchoolScope(
  itemNpsn: string | undefined,
  allowed: Set<string> | null,
  fallbackOwnNpsn?: string,
): boolean {
  if (allowed === null) return true
  const code = (itemNpsn ?? '').trim()
  // Legacy records created before multi-school NPSN tagging remain visible to their school
  if (!code) {
    return !fallbackOwnNpsn || allowed.has(fallbackOwnNpsn)
  }
  return allowed.has(code)
}
