import { useState } from 'react'
import type { Application, ApplicationStatus, WorkMode } from '../types'
import { todayISODate } from '../utils/format'
import {
  STATUS_LABEL,
  WORK_MODES,
  getNextStatuses,
  isFinalStatus,
  validateTransition,
} from '../utils/stateMachine'
import type { TransitionErrors, TransitionInput } from '../utils/stateMachine'

interface TransitionPanelProps {
  application: Application
  onConfirm: (to: ApplicationStatus, input: TransitionInput) => void
}

// Di-remount lewat key={status} setiap status berubah, jadi state form otomatis ter-reset.
export function TransitionPanel({ application, onConfirm }: TransitionPanelProps) {
  const [target, setTarget] = useState<ApplicationStatus | null>(null)
  const [cvVersion, setCvVersion] = useState(application.cvVersion ?? '')
  const [appliedDate, setAppliedDate] = useState(application.appliedDate ?? todayISODate())
  const [interviewDateTime, setInterviewDateTime] = useState(application.interviewDateTime ?? '')
  const [salaryText, setSalaryText] = useState(
    application.salaryOffer !== undefined ? String(application.salaryOffer) : '',
  )
  const [workMode, setWorkMode] = useState<WorkMode>(application.workMode)
  const [errors, setErrors] = useState<TransitionErrors>({})

  if (isFinalStatus(application.status)) {
    return (
      <section className="panel">
        <h3 className="panel-title">Pindahkan status</h3>
        <p className="muted">
          Status {STATUS_LABEL[application.status]} bersifat final, tidak bisa dipindah lagi.
        </p>
      </section>
    )
  }

  const handleSelect = (to: ApplicationStatus) => {
    setTarget(to)
    setErrors({})
  }

  const handleConfirm = () => {
    if (!target) return
    const input: TransitionInput = {
      cvVersion,
      appliedDate,
      interviewDateTime,
      salaryOffer: Number(salaryText),
      workMode,
    }
    const result = validateTransition(application.status, target, input)
    if (Object.keys(result).length > 0) {
      setErrors(result)
      return
    }
    onConfirm(target, input)
  }

  return (
    <section className="panel">
      <div className="panel-row">
        <h3 className="panel-title">Pindahkan status ke:</h3>
        <div className="chip-group">
          {getNextStatuses(application.status).map((to) => (
            <button
              key={to}
              type="button"
              className={target === to ? 'chip chip-active' : 'chip'}
              onClick={() => handleSelect(to)}
            >
              {STATUS_LABEL[to]}
            </button>
          ))}
        </div>
      </div>

      {target === 'APPLIED' && (
        <div className="field-row">
          <label className="field">
            <span>Versi CV</span>
            <input
              value={cvVersion}
              onChange={(event) => setCvVersion(event.target.value)}
              placeholder="Contoh: Kapten-CV-v2.pdf"
              aria-invalid={errors.cvVersion ? true : undefined}
            />
            {errors.cvVersion && <small className="form-error">{errors.cvVersion}</small>}
          </label>
          <label className="field">
            <span>Tanggal melamar</span>
            <input
              type="date"
              value={appliedDate}
              onChange={(event) => setAppliedDate(event.target.value)}
              aria-invalid={errors.appliedDate ? true : undefined}
            />
            {errors.appliedDate && <small className="form-error">{errors.appliedDate}</small>}
          </label>
        </div>
      )}

      {target === 'INTERVIEW' && (
        <div className="field-row">
          <label className="field">
            <span>Jadwal interview</span>
            <input
              type="datetime-local"
              value={interviewDateTime}
              onChange={(event) => setInterviewDateTime(event.target.value)}
              aria-invalid={errors.interviewDateTime ? true : undefined}
            />
            {errors.interviewDateTime && (
              <small className="form-error">{errors.interviewDateTime}</small>
            )}
          </label>
        </div>
      )}

      {target === 'OFFER' && (
        <div className="field-row">
          <label className="field">
            <span>Uang saku / gaji (Rp)</span>
            <input
              type="number"
              min={1}
              value={salaryText}
              onChange={(event) => setSalaryText(event.target.value)}
              placeholder="5500000"
              aria-invalid={errors.salaryOffer ? true : undefined}
            />
            {errors.salaryOffer && <small className="form-error">{errors.salaryOffer}</small>}
          </label>
          <label className="field">
            <span>Mode kerja</span>
            <select
              value={workMode}
              onChange={(event) => setWorkMode(event.target.value as WorkMode)}
            >
              {WORK_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>
            {errors.workMode && <small className="form-error">{errors.workMode}</small>}
          </label>
        </div>
      )}

      {errors.status && <p className="form-error">{errors.status}</p>}

      {target && (
        <button type="button" className="btn-primary" onClick={handleConfirm}>
          Konfirmasi pindah ke {STATUS_LABEL[target]}
        </button>
      )}
    </section>
  )
}
