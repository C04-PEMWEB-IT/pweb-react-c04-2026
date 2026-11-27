import type { Application } from '../types'
import { formatDateTime, formatRupiah } from '../utils/format'
import { canSimulateGhosting } from '../utils/ghosting'
import { STATUS_LABEL } from '../utils/stateMachine'

interface ApplicationCardProps {
  application: Application
  matchScore: number
  isGhosting: boolean
  hasConflict: boolean
  onOpen: () => void
  onSimulate: () => void
  onDelete: () => void
}

function matchClass(score: number): string {
  if (score >= 70) return 'match-high'
  if (score >= 40) return 'match-medium'
  return 'match-low'
}

export function ApplicationCard({
  application,
  matchScore,
  isGhosting,
  hasConflict,
  onOpen,
  onSimulate,
  onDelete,
}: ApplicationCardProps) {
  const doneCount = application.checklist.filter((item) => item.done).length
  const totalCount = application.checklist.length

  return (
    <article className={hasConflict ? 'app-card app-card-conflict' : 'app-card'}>
      <header className="app-card-head">
        <div className="company-info">
          <span className="company-name">{application.company}</span>
          <p className="muted app-role">{application.role}</p>
        </div>
        <span className={`status-badge status-${application.status.toLowerCase()}`}>
          {STATUS_LABEL[application.status]}
        </span>
      </header>

      <div className="badge-row">
        {isGhosting && <span className="flag flag-ghost">Rawan Ghosting</span>}
        {hasConflict && <span className="flag flag-conflict">Jadwal Bentrok</span>}
        <span className={`match-badge ${matchClass(matchScore)}`}>{matchScore}% Match</span>
      </div>

      <dl className="app-meta">
        <div>
          <dt>Versi CV</dt>
          <dd>{application.cvVersion ?? '-'}</dd>
        </div>
        <div>
          <dt>Checklist</dt>
          <dd className="numeric">
            {doneCount}/{totalCount}
          </dd>
        </div>
        {application.status === 'INTERVIEW' && (
          <div>
            <dt>Interview</dt>
            <dd className="numeric">{formatDateTime(application.interviewDateTime)}</dd>
          </div>
        )}
        {application.status === 'OFFER' && (
          <div>
            <dt>Offer</dt>
            <dd className="numeric">{formatRupiah(application.salaryOffer)}</dd>
          </div>
        )}
      </dl>

      <footer className="app-card-actions">
        <button type="button" className="btn-primary" onClick={onOpen}>
          Detail
        </button>
        {canSimulateGhosting(application) && (
          <button type="button" onClick={onSimulate}>
            Simulasi +15 Hari
          </button>
        )}
        <button type="button" className="btn-danger" onClick={onDelete}>
          Hapus
        </button>
      </footer>
    </article>
  )
}
