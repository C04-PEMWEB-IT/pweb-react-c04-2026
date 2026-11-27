import type { Application } from '../types'

export const CONFLICT_THRESHOLD_MINUTES = 60

export interface InterviewConflict {
  first: Application
  second: Application
  diffMinutes: number
}

function toTime(app: Application): number {
  if (app.status !== 'INTERVIEW' || !app.interviewDateTime) return Number.NaN
  return new Date(app.interviewDateTime).getTime()
}

// Cek dari SELURUH data (jangan kirim data yang sudah difilter).
export function findInterviewConflicts(applications: Application[]): InterviewConflict[] {
  const scheduled = applications
    .map((app) => ({ app, time: toTime(app) }))
    .filter((x) => !Number.isNaN(x.time))
    .sort((a, b) => a.time - b.time)

  const conflicts: InterviewConflict[] = []
  for (let i = 0; i < scheduled.length; i++) {
    for (let j = i + 1; j < scheduled.length; j++) {
      const diffMinutes = (scheduled[j].time - scheduled[i].time) / 60000
      if (diffMinutes >= CONFLICT_THRESHOLD_MINUTES) break // sudah terurut, sisanya pasti lebih jauh
      conflicts.push({ first: scheduled[i].app, second: scheduled[j].app, diffMinutes })
    }
  }
  return conflicts
}

export function getConflictingIds(conflicts: InterviewConflict[]): Set<string> {
  const ids = new Set<string>()
  for (const c of conflicts) {
    ids.add(c.first.id)
    ids.add(c.second.id)
  }
  return ids
}
