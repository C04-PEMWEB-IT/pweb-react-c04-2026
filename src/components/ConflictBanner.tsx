import type { InterviewConflict } from '../utils/conflict'
import { formatDateTime } from '../utils/format'

interface ConflictBannerProps {
  conflicts: InterviewConflict[]
}

export function ConflictBanner({ conflicts }: ConflictBannerProps) {
  if (conflicts.length === 0) return null

  return (
    <div className="conflict-banner" role="alert">
      <strong>Jadwal Interview Bentrok</strong>
      <ul>
        {conflicts.map((c) => (
          <li key={`${c.first.id}-${c.second.id}`}>
            {c.first.company} ({formatDateTime(c.first.interviewDateTime)}) dan {c.second.company} (
            {formatDateTime(c.second.interviewDateTime)}) berselisih {Math.round(c.diffMinutes)}{' '}
            menit, kurang dari 60 menit.
          </li>
        ))}
      </ul>
    </div>
  )
}
