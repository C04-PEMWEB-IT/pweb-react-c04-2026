import type { PipelinePanelProps } from '../types'

/**
 * STUB — dikembangkan Anggota 2 (War Room, state machine, ghosting, bentrok).
 * Props sudah disepakati supaya integrasi tinggal mengisi bagian dalam.
 */
export function PipelinePanel(props: PipelinePanelProps) {
  const firstId = props.applications[0]?.id
  return (
    <section className="card placeholder-card">
      <span className="placeholder-label">Komponen Anggota 2</span>
      <h2>Pipeline Lamaran ({props.applications.length})</h2>
      <p className="muted">
        {props.ownSkills.length} skill Kapten terhubung. War Room, filter, simulasi ghosting,
        dan banner bentrok akan dibangun di sini.
      </p>
      {firstId && (
        <div className="inline-form">
          <button type="button" onClick={() => props.onOpenDetail(firstId)}>
            Buka detail pertama (uji wiring)
          </button>
          <button type="button" onClick={() => props.onRequestDelete(firstId)}>
            Hapus lamaran pertama (uji wiring)
          </button>
        </div>
      )}
    </section>
  )
}
