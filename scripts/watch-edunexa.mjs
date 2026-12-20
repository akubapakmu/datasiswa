#!/usr/bin/env node
/**
 * Pemantau pembaruan EduNexa otomatis (dijalankan tiap 4 jam via GitHub Actions).
 * Mengambil ringkasan struktur fitur, judul, heading, tautan, dan hash aset,
 * lalu membandingkannya dengan public/edunexa-snapshot.json dan mencatat perubahan
 * ke public/changelog.json agar tampil langsung di Panel Super Admin MuriaEdu.
 */
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = process.cwd()
const CONFIG_PATH = join(ROOT, 'config', 'edunexa-sources.json')
const SNAPSHOT_PATH = join(ROOT, 'public', 'edunexa-snapshot.json')
const CHANGELOG_PATH = join(ROOT, 'public', 'changelog.json')

function sha256(text) {
  return createHash('sha256').update(text).digest('hex').slice(0, 16)
}

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim()
}

function extractPageSignals(html) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  const title = titleMatch ? stripTags(titleMatch[1]).slice(0, 160) : ''

  const metaDescMatch = html.match(
    /<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i,
  )
  const description = metaDescMatch ? metaDescMatch[1].trim().slice(0, 260) : ''

  const headings = []
  const hRegex = /<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi
  let m
  while ((m = hRegex.exec(html)) !== null) {
    const clean = stripTags(m[1])
    if (clean.length >= 3 && clean.length <= 140 && !headings.includes(clean)) {
      headings.push(clean)
    }
    if (headings.length >= 40) break
  }

  const paths = []
  const linkRegex = /href=["'](\/[a-zA-Z0-9/_-]{2,80})["']/g
  while ((m = linkRegex.exec(html)) !== null) {
    const p = m[1]
    if (!p.startsWith('/_next') && !p.startsWith('/images') && !paths.includes(p)) {
      paths.push(p)
    }
    if (paths.length >= 60) break
  }

  const normalizedFingerprint = JSON.stringify({ title, description, headings, paths })
  return {
    title,
    description,
    headings,
    paths,
    hash: sha256(normalizedFingerprint),
  }
}

function loadTargets() {
  const envOverride = (process.env.EDUNEXA_TARGET_URLS || '').trim()
  if (envOverride) {
    return envOverride
      .split(/[\n,]+/)
      .map((u) => u.trim())
      .filter(Boolean)
      .map((url, idx) => ({
        id: `custom-${idx + 1}`,
        name: url.replace(/^https?:\/\//, '').slice(0, 48),
        url,
      }))
  }
  const cfg = JSON.parse(readFileSync(CONFIG_PATH, 'utf8'))
  return cfg.targets || []
}

async function fetchWithTimeout(url, timeoutMs = 15000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'MuriaEdu-Watcher/2.0 (+https://github.com/akubapakmu/datasiswa)',
        Accept: 'text/html,application/xhtml+xml',
      },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.text()
  } finally {
    clearTimeout(timer)
  }
}

async function main() {
  const targets = loadTargets()
  const nowIso = new Date().toISOString()
  const todayDate = nowIso.slice(0, 10)

  const prevSnapshot = existsSync(SNAPSHOT_PATH)
    ? JSON.parse(readFileSync(SNAPSHOT_PATH, 'utf8'))
    : { checkedAt: null, pages: {} }

  const nextSnapshot = {
    checkedAt: nowIso,
    pages: { ...(prevSnapshot.pages || {}) },
  }

  const detectedChanges = []

  for (const target of targets) {
    try {
      const html = await fetchWithTimeout(target.url)
      const signals = extractPageSignals(html)
      const prev = prevSnapshot.pages?.[target.id]

      if (!prev) {
        nextSnapshot.pages[target.id] = {
          name: target.name,
          url: target.url,
          ...signals,
        }
        continue
      }

      if (prev.hash !== signals.hash) {
        const addedHeadings = signals.headings.filter((h) => !(prev.headings || []).includes(h))
        const addedPaths = signals.paths.filter((p) => !(prev.paths || []).includes(p))
        const details = []
        if (prev.title !== signals.title) {
          details.push(`Judul berubah: "${prev.title}" → "${signals.title}"`)
        }
        if (addedHeadings.length > 0) {
          details.push(`Bagian/fitur baru terdeteksi: ${addedHeadings.slice(0, 6).join(' · ')}`)
        }
        if (addedPaths.length > 0) {
          details.push(`Halaman baru: ${addedPaths.slice(0, 6).join(', ')}`)
        }
        if (details.length === 0) {
          details.push(`Pembaruan konten terdeteksi pada ${target.name} (hash ${prev.hash} → ${signals.hash}).`)
        }

        detectedChanges.push({
          targetName: target.name,
          url: target.url,
          details,
        })

        nextSnapshot.pages[target.id] = {
          name: target.name,
          url: target.url,
          ...signals,
        }
      }
    } catch (err) {
      console.warn(`[watch-edunexa] Gagal memeriksa ${target.url}: ${err.message}`)
    }
  }

  const hadPrevious = Object.keys(prevSnapshot.pages || {}).length > 0
  writeFileSync(SNAPSHOT_PATH, `${JSON.stringify(nextSnapshot, null, 2)}\n`, 'utf8')

  const changelog = existsSync(CHANGELOG_PATH)
    ? JSON.parse(readFileSync(CHANGELOG_PATH, 'utf8'))
    : { lastCheckedAt: nowIso, releases: [], edunexaUpdates: [] }

  changelog.lastCheckedAt = nowIso

  if (detectedChanges.length > 0) {
    const newEntry = {
      id: `edu-${Date.now()}`,
      version: `sync-${todayDate}`,
      date: todayDate,
      source: 'edunexa-watcher',
      title: `Pembaruan EduNexa terdeteksi pada ${detectedChanges.length} halaman`,
      summary: detectedChanges.map((c) => c.targetName).join(', '),
      changes: detectedChanges.flatMap((c) => c.details.map((d) => `[${c.targetName}] ${d}`)),
      status: 'tercatat',
      sourceUrl: detectedChanges[0].url,
    }
    changelog.edunexaUpdates = [newEntry, ...(changelog.edunexaUpdates || [])].slice(0, 60)
  }

  writeFileSync(CHANGELOG_PATH, `${JSON.stringify(changelog, null, 2)}\n`, 'utf8')

  const summaryText =
    detectedChanges.length > 0
      ? detectedChanges
          .map((c) => `- **${c.targetName}** (${c.url}): ${c.details.join('; ')}`)
          .join('\n')
      : hadPrevious
        ? 'Tidak ada perubahan baru pada target EduNexa.'
        : 'Snapshot awal EduNexa berhasil dibuat.'

  console.log(summaryText)

  if (process.env.GITHUB_OUTPUT) {
    const out = [
      `changed=${detectedChanges.length > 0 ? 'true' : 'false'}`,
      `baseline=${!hadPrevious ? 'true' : 'false'}`,
      `count=${detectedChanges.length}`,
    ].join('\n')
    writeFileSync(process.env.GITHUB_OUTPUT, `${out}\n`, { flag: 'a' })
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
