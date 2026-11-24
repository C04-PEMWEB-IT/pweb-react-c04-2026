import type { DetailModalProps } from '../types'

/** STUB — dikembangkan Anggota 2 (stepper status, checklist, activity log, timer). */
export function DetailModal(props: DetailModalProps) {
  return (
    <div className="modal-backdrop" role="presentation">
      <div className="modal" role="dialog" aria-modal="true" aria-label="Detail lamaran">
        <div className="toolbar">
          <div>
            <span className="placeholder-label">Komponen Anggota 2</span>
            <h2>Detail Lamaran</h2>
          </div>
          <button type="button" onClick={props.onClose}>
            Tutup
          </button>
        </div>
        <p>
          <strong>{props.application.company}</strong> — {props.application.role}
        </p>
        <p className="muted">
          Status saat ini: {props.application.status}. Stepper, checklist, activity log, dan
          Interview Prep Timer akan dibangun di sini.
        </p>
      </div>
    </div>
  )
}
