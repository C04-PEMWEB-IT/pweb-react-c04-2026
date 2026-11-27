import type { ApplicationStatus } from '../types'
import { MAIN_FLOW, STATUS_LABEL } from '../utils/stateMachine'

interface StatusStepperProps {
  status: ApplicationStatus
}

export function StatusStepper({ status }: StatusStepperProps) {
  const currentIndex = MAIN_FLOW.indexOf(status) // -1 untuk REJECTED / GHOSTED
  const offPath = currentIndex === -1

  return (
    <div>
      <ol className="stepper">
        {MAIN_FLOW.map((step, index) => {
          let state = 'todo'
          if (!offPath && index < currentIndex) state = 'done'
          if (!offPath && index === currentIndex) state = 'active'
          return (
            <li key={step} className={`step step-${state}`}>
              <span className="step-bar" />
              <span className="step-label">
                {index + 1}. {STATUS_LABEL[step]}
              </span>
            </li>
          )
        })}
      </ol>
      {offPath && (
        <p className="muted">
          Proses berhenti di status <strong>{STATUS_LABEL[status]}</strong>.
        </p>
      )}
    </div>
  )
}
