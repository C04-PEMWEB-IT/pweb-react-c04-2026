import type { Application } from '../types'

export const GHOSTING_THRESHOLD_DAYS = 14
const MS_PER_DAY = 24 * 60 * 60 * 1000

// Derived state: dihitung langsung dari lastUpdatedAt, tidak disimpan.
export function isRawanGhosting(app: Application, now: number = Date.now()): boolean {
  if (app.status !== 'APPLIED' && app.status !== 'SCREENING') return false
  const updated = Date.parse(app.lastUpdatedAt)
  if (Number.isNaN(updated)) return false
  return now - updated > GHOSTING_THRESHOLD_DAYS * MS_PER_DAY
}

export function daysSinceUpdate(app: Application, now: number = Date.now()): number {
  const updated = Date.parse(app.lastUpdatedAt)
  if (Number.isNaN(updated)) return 0
  return Math.floor((now - updated) / MS_PER_DAY)
}

export function canSimulateGhosting(app: Application): boolean {
  return app.status === 'APPLIED' || app.status === 'SCREENING'
}

// Memundurkan lastUpdatedAt (untuk demo). Immutable.
export function simulateDaysPassed(app: Application, days: number = 15): Application {
  const updated = Date.parse(app.lastUpdatedAt)
  if (Number.isNaN(updated)) return app
  return { ...app, lastUpdatedAt: new Date(updated - days * MS_PER_DAY).toISOString() }
}
