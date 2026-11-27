import type { Application, ApplicationStatus } from '../types'
import { isRawanGhosting } from './ghosting'

export type PipelineSort = 'latest' | 'interview' | 'offer'
export type StatusFilter = ApplicationStatus | 'ALL'

export interface PipelineFilters {
  query: string
  status: StatusFilter
  onlyGhosting: boolean
}

export function filterApplications(
  applications: Application[],
  filters: PipelineFilters,
  now: number,
): Application[] {
  const q = filters.query.trim().toLowerCase()
  return applications.filter((app) => {
    if (q && !`${app.company} ${app.role}`.toLowerCase().includes(q)) return false
    if (filters.status !== 'ALL' && app.status !== filters.status) return false
    if (filters.onlyGhosting && !isRawanGhosting(app, now)) return false
    return true
  })
}

function byLatest(a: Application, b: Application): number {
  return Date.parse(b.lastUpdatedAt) - Date.parse(a.lastUpdatedAt)
}

// 0 = interview mendatang (terdekat dulu), 1 = sudah lewat, 2 = tidak ada jadwal
function interviewRank(app: Application, now: number): { rank: number; time: number } {
  if (app.status !== 'INTERVIEW' || !app.interviewDateTime) return { rank: 2, time: 0 }
  const time = new Date(app.interviewDateTime).getTime()
  if (Number.isNaN(time)) return { rank: 2, time: 0 }
  return time >= now ? { rank: 0, time } : { rank: 1, time }
}

// Mengembalikan array baru (tidak memutasi input).
export function sortApplications(
  applications: Application[],
  sort: PipelineSort,
  now: number,
): Application[] {
  const copy = [...applications]
  if (sort === 'latest') return copy.sort(byLatest)

  if (sort === 'offer') {
    return copy.sort((a, b) => (b.salaryOffer ?? -1) - (a.salaryOffer ?? -1) || byLatest(a, b))
  }

  return copy.sort((a, b) => {
    const ra = interviewRank(a, now)
    const rb = interviewRank(b, now)
    if (ra.rank !== rb.rank) return ra.rank - rb.rank
    if (ra.rank === 0) return ra.time - rb.time // mendatang: paling dekat dulu
    if (ra.rank === 1) return rb.time - ra.time // lewat: paling baru dulu
    return byLatest(a, b)
  })
}
