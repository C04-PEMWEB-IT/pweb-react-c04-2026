// anggota 3 - fitur 6: undo delete
import type { Application } from '../types'

interface UndoToastProps {
  deleted: Application | null
  onUndo: () => void
}

export function UndoToast({ deleted, onUndo }: UndoToastProps) {
  if (!deleted) return null
  return (
    <div className="undo-toast" role="status" aria-live="polite">
      <span className="undo-toast-text">
        Lamaran <strong>{deleted.company}</strong> — {deleted.role} dihapus.
      </span>
      <button type="button" className="undo-toast-btn" onClick={onUndo}>
        Undo
      </button>
      {/* Countdown visual 5 detik: bar menyusut linear, sinkron dengan timer di App.tsx */}
      <div className="undo-progress" aria-hidden="true" />
    </div>
  )
}
