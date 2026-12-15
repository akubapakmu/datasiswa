import type { QuestionInput, RpmModuleInput } from '../types/muria'

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>
    }
  }>
  error?: { message?: string }
}

async function callGeminiJson(apiKey: string, prompt: string): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey.trim())}`
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.5,
      },
    }),
  })
  const payload = (await res.json()) as GeminiResponse
  if (!res.ok) {
    throw new Error(payload.error?.message || `Permintaan Gemini gagal (${res.status}).`)
  }
  const text = payload.candidates?.[0]?.content?.parts?.[0]?.text
  if (!text) {
    throw new Error('Respons Gemini kosong. Coba ulangi lagi.')
  }
  return text
}

export async function generateRpmWithGemini(
  apiKey: string,
  seed: Pick<RpmModuleInput, 'judul' | 'mapel' | 'fase' | 'kelas' | 'alokasiWaktu'>,
): Promise<Pick<RpmModuleInput, 'capaianPembelajaran' | 'tujuanPembelajaran' | 'langkahKegiatan' | 'asesmen'>> {
  const prompt = `Anda adalah asisten penyusun Rencana Pembelajaran Mendalam (RPM) Kurikulum Merdeka Indonesia.
Buatkan draf RPM yang ringkas, terstruktur, dan siap dipakai guru untuk:
- Topik/Judul: ${seed.judul}
- Mata Pelajaran: ${seed.mapel}
- Fase: ${seed.fase}
- Kelas: ${seed.kelas}
- Alokasi Waktu: ${seed.alokasiWaktu}

Kembalikan JSON dengan tepat 4 field string berbahasa Indonesia:
{
  "capaianPembelajaran": "...",
  "tujuanPembelajaran": "1. ...\n2. ...",
  "langkahKegiatan": "Pendahuluan:\n- ...\n\nInti:\n- ...\n\nPenutup:\n- ...",
  "asesmen": "Asesmen Formatif: ...\nAsesmen Sumatif: ..."
}`

  const raw = await callGeminiJson(apiKey, prompt)
  const parsed = JSON.parse(raw) as Record<string, unknown>
  return {
    capaianPembelajaran: String(parsed.capaianPembelajaran ?? ''),
    tujuanPembelajaran: String(parsed.tujuanPembelajaran ?? ''),
    langkahKegiatan: String(parsed.langkahKegiatan ?? ''),
    asesmen: String(parsed.asesmen ?? ''),
  }
}

export async function generateQuestionWithGemini(
  apiKey: string,
  seed: Pick<QuestionInput, 'mapel' | 'kelas' | 'tipe' | 'tingkat'> & { topik: string },
): Promise<Pick<QuestionInput, 'pertanyaan' | 'opsiA' | 'opsiB' | 'opsiC' | 'opsiD' | 'kunci' | 'pembahasan'>> {
  const prompt = `Anda adalah pembuat soal ujian sekolah Indonesia (Kurikulum Merdeka).
Buatkan 1 soal bermutu dengan spesifikasi:
- Mata Pelajaran: ${seed.mapel}
- Kelas: ${seed.kelas}
- Topik: ${seed.topik}
- Tipe Soal: ${seed.tipe}
- Tingkat Kesulitan: ${seed.tingkat}

Kembalikan JSON dengan tepat 7 field string berbahasa Indonesia:
{
  "pertanyaan": "...",
  "opsiA": "(kosongkan jika Uraian)",
  "opsiB": "(kosongkan jika Uraian)",
  "opsiC": "(kosongkan jika Uraian)",
  "opsiD": "(kosongkan jika Uraian)",
  "kunci": "A/B/C/D atau jawaban singkat untuk Uraian",
  "pembahasan": "..."
}`

  const raw = await callGeminiJson(apiKey, prompt)
  const parsed = JSON.parse(raw) as Record<string, unknown>
  return {
    pertanyaan: String(parsed.pertanyaan ?? ''),
    opsiA: String(parsed.opsiA ?? ''),
    opsiB: String(parsed.opsiB ?? ''),
    opsiC: String(parsed.opsiC ?? ''),
    opsiD: String(parsed.opsiD ?? ''),
    kunci: String(parsed.kunci ?? ''),
    pembahasan: String(parsed.pembahasan ?? ''),
  }
}
