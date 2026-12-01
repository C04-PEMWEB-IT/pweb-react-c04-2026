import fallbackJobs from '../data/magang-fallback.json'
import type { JobListing } from '../types'

export const REMOTIVE_URL =
  'https://remotive.com/api/remote-jobs?category=software-dev&limit=30'
/** Dipakai untuk pengecekan manual endpoint; data aplikasi dibundle dari src/data. */
export const FALLBACK_URL = '/magang-fallback.json'

export type JobSource = 'live' | 'local'

export class JobFetchError extends Error {
  readonly source: JobSource

  constructor(message: string, source: JobSource) {
    super(message)
    this.name = 'JobFetchError'
    this.source = source
  }
}

function normalizeJob(value: unknown): JobListing | null {
  if (typeof value !== 'object' || value === null) return null
  const item = value as Record<string, unknown>
  if (typeof item.id !== 'number' || typeof item.title !== 'string') return null
  return {
    id: item.id,
    title: item.title,
    company_name:
      typeof item.company_name === 'string' ? item.company_name : 'Perusahaan tidak diketahui',
    category: typeof item.category === 'string' ? item.category : 'Lainnya',
    candidate_required_location:
      typeof item.candidate_required_location === 'string'
        ? item.candidate_required_location
        : 'Remote',
    salary: typeof item.salary === 'string' ? item.salary : '',
    tags: Array.isArray(item.tags)
      ? item.tags.filter((tag): tag is string => typeof tag === 'string')
      : [],
  }
}

/**
 * Remotive membalas `{ "jobs": [...] }`, sedangkan dataset lokal berupa array
 * polos. Keduanya diterima supaya satu jalur normalisasi dipakai untuk dua sumber.
 */
function extractJobArray(payload: unknown): unknown[] | null {
  if (Array.isArray(payload)) return payload
  if (typeof payload === 'object' && payload !== null) {
    const jobs = (payload as Record<string, unknown>).jobs
    if (Array.isArray(jobs)) return jobs
  }
  return null
}

async function readJobs(response: Response, source: JobSource): Promise<JobListing[]> {
  if (!response.ok) {
    throw new JobFetchError(`Gagal memuat lowongan (HTTP ${response.status})`, source)
  }
  const payload: unknown = await response.json()
  const items = extractJobArray(payload)
  if (items === null) {
    throw new JobFetchError('Format respons lowongan tidak dikenali', source)
  }
  return items.map(normalizeJob).filter((job): job is JobListing => job !== null)
}

/** Dataset lokal dibundle agar tetap tersedia saat DevTools dalam mode offline. */
function readBundledFallback(): JobListing[] {
  if (!Array.isArray(fallbackJobs)) return []
  return fallbackJobs.map(normalizeJob).filter((job): job is JobListing => job !== null)
}

/** Ambil lowongan dari Remotive (live) atau dataset lokal. `signal` dari AbortController. */
export async function fetchJobs(
  source: JobSource,
  signal?: AbortSignal,
): Promise<JobListing[]> {
  if (source === 'local') {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
    return readBundledFallback()
  }

  try {
    const response = await fetch(REMOTIVE_URL, { signal })
    return await readJobs(response, 'live')
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    if (error instanceof JobFetchError) throw error
    throw new JobFetchError('Jaringan bermasalah atau permintaan dibatalkan', 'live')
  }
}

/** Mode kerja ditebak dari teks lokasi lowongan (dipakai saat simpan ke wishlist). */
export function inferWorkMode(location: string): 'Remote' | 'Hybrid' | 'Onsite' {
  const value = location.toLowerCase()
  if (value.includes('remote')) return 'Remote'
  if (value.includes('hybrid')) return 'Hybrid'
  return 'Onsite'
}

/**
 * "Surabaya (Hybrid)" -> "Surabaya · Hybrid"
 * "Remote"           -> "Indonesia · Remote"
 */
export function formatJobLocation(location: string): string {
  const value = location.trim()
  if (!value) return 'Lokasi tidak disebutkan'
  if (/^remote$/i.test(value)) return 'Indonesia · Remote'

  const parenthesized = value.match(/^(.*?)\s*\((hybrid|onsite|remote)\)$/i)
  if (parenthesized) {
    const city = parenthesized[1].trim()
    const mode = parenthesized[2]
    const modeLabel = mode.charAt(0).toUpperCase() + mode.slice(1).toLowerCase()
    return city ? `${city} · ${modeLabel}` : modeLabel
  }

  return `${value} · ${inferWorkMode(value)}`
}
