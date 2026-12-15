import type { KurikulumItem, StrukturAlokasiDataset } from '../types/kurikulum'

let kurikulumCache: KurikulumItem[] | null = null
let alokasiCache: StrukturAlokasiDataset | null = null

export async function loadKurikulumDataset(): Promise<KurikulumItem[]> {
  if (kurikulumCache) return kurikulumCache
  const res = await fetch('/data_kurikulum_dengan_cp.json')
  if (!res.ok) {
    throw new Error(`Gagal memuat data kurikulum (${res.status}).`)
  }
  const data = (await res.json()) as KurikulumItem[]
  kurikulumCache = data
  return data
}

export async function loadStrukturAlokasi(): Promise<StrukturAlokasiDataset> {
  if (alokasiCache) return alokasiCache
  const res = await fetch('/struktur_alokasi_sd.json')
  if (!res.ok) {
    throw new Error(`Gagal memuat struktur alokasi JP (${res.status}).`)
  }
  const data = (await res.json()) as StrukturAlokasiDataset
  alokasiCache = data
  return data
}
