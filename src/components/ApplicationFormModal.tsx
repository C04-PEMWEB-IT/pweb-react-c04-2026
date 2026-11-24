import type { ApplicationFormModalProps } from '../types'

/** STUB — dikembangkan Anggota 3 (form terkontrol + auto-focus useRef). */
export function ApplicationFormModal(props: ApplicationFormModalProps) {
  if (!props.open) return null
  return (
    <div className="modal-backdrop" role="presentation">
      <div className="modal" role="dialog" aria-modal="true" aria-label="Catat lamaran">
        <div className="toolbar">
          <div>
            <span className="placeholder-label">Komponen Anggota 3</span>
            <h2>Catat Lamaran</h2>
          </div>
          <button type="button" onClick={props.onClose}>
            Tutup
          </button>
        </div>
        <p className="muted">
          Form terkontrol, validasi anti-duplikat, dan auto-focus akan dibangun di sini. Saat
          ini ada {props.applications.length} lamaran tersimpan.
        </p>
      </div>
    </div>
  )
}
