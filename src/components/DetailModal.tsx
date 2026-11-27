import { useEffect } from 'react'
import type { ReactNode } from 'react'
import type { ApplicationStatus, DetailModalProps } from '../types'
import { createLog } from '../utils/activityLog'
import { formatDateTime } from '../utils/format'
import { canSimulateGhosting, simulateDaysPassed } from '../utils/ghosting'
import { STATUS_LABEL, applyTransition } from '../utils/stateMachine'
import type { TransitionInput } from '../utils/stateMachine'
import { ActivityLogPanel } from './ActivityLogPanel'
import { StatusStepper } from './StatusStepper'
import { TransitionPanel } from './TransitionPanel'
import './pipeline.css'

interface DetailModalWithSlotProps extends DetailModalProps {
  /** Slot untuk Anggota 3: Nested Checklist (4B) dan Interview Prep Timer (5). */
  children?: ReactNode
}

export function DetailModal({
  application,
  onClose,
  onUpdateApplication,
  children,
}: DetailModalWithSlotProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const handleTransition = (to: ApplicationStatus, input: TransitionInput) => {
    // applyTransition mengembalikan Application baru (immutable) yang sudah berisi
    // status baru, lastUpdatedAt baru, dan activity log otomatis.
    onUpdateApplication(application.id, applyTransition(application, to, input))
  }

  const handleAddNote = (text: string) => {
    // Catatan manual tidak boleh mereset hitungan ghosting, jadi lastUpdatedAt dipertahankan.
    onUpdateApplication(application.id, {
      activityLogs: [...application.activityLogs, createLog(`Catatan: ${text}`)],
      lastUpdatedAt: application.lastUpdatedAt,
    })
  }

  const handleSimulate = () => {
    onUpdateApplication(application.id, {
      lastUpdatedAt: simulateDaysPassed(application).lastUpdatedAt,
    })
  }

  const subtitle = [
    application.role,
    application.workMode,
    application.cvVersion ? `CV: ${application.cvVersion}` : null,
    application.status === 'INTERVIEW' && application.interviewDateTime
      ? `Interview: ${formatDateTime(application.interviewDateTime)}`
      : null,
  ]
    .filter((part): part is string => part !== null)
    .join(' • ')

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal modal-wide"
        role="dialog"
        aria-modal="true"
        aria-label="Detail lamaran"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="toolbar">
          <div className="company-info">
            <h2>{application.company}</h2>
            <p className="muted">{subtitle}</p>
          </div>
          <div className="modal-actions">
            <span className={`status-badge status-${application.status.toLowerCase()}`}>
              {STATUS_LABEL[application.status]}
            </span>
            {canSimulateGhosting(application) && (
              <button type="button" onClick={handleSimulate}>
                Simulasi +15 Hari
              </button>
            )}
            <button type="button" onClick={onClose}>
              Tutup
            </button>
          </div>
        </div>

        <div className="modal-body">
          <div className="modal-col">
            <h3 className="panel-title">Tahap seleksi</h3>
            <StatusStepper status={application.status} />
            <TransitionPanel
              key={application.status}
              application={application}
              onConfirm={handleTransition}
            />
            {children}
          </div>
          <div className="modal-col">
            <ActivityLogPanel logs={application.activityLogs} onAddNote={handleAddNote} />
          </div>
        </div>
      </div>
    </div>
  )
}
