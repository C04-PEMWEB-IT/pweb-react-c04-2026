import type { ActivityLog } from '../types'

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function createLog(message: string, now: Date = new Date()): ActivityLog {
  return { id: createId(), timestamp: now.toISOString(), message }
}
