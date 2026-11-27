import { useMemo, useState } from 'react'
import type { PipelinePanelProps } from '../types'
import { findInterviewConflicts, getConflictingIds } from '../utils/conflict'
import { isRawanGhosting } from '../utils/ghosting'
import { filterApplications, sortApplications } from '../utils/pipelineView'
import type { PipelineSort, StatusFilter } from '../utils/pipelineView'
import { getMatchScore } from '../utils/skillMatch'
import { ALL_STATUSES, STATUS_LABEL } from '../utils/stateMachine'
import { ApplicationCard } from './ApplicationCard'
import { ConflictBanner } from './ConflictBanner'
import './pipeline.css'

export function PipelinePanel({
  applications,
  ownSkills,
  onOpenDetail,
  onRequestDelete,
  onSimulateGhosting,
}: PipelinePanelProps) {
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')
  const [onlyGhosting, setOnlyGhosting] = useState(false)
  const [sort, setSort] = useState<PipelineSort>('latest')

  // Semua derived state: dihitung ulang dari applications + filter, tidak disimpan di useState.
  const { visible, conflicts, conflictIds, now } = useMemo(() => {
    const nowMs = Date.now()
    // Bentrok dihitung dari SELURUH data, bukan dari hasil filter.
    const allConflicts = findInterviewConflicts(applications)
    const filtered = filterApplications(
      applications,
      { query, status: statusFilter, onlyGhosting },
      nowMs,
    )
    return {
      visible: sortApplications(filtered, sort, nowMs),
      conflicts: allConflicts,
      conflictIds: getConflictingIds(allConflicts),
      now: nowMs,
    }
  }, [applications, query, statusFilter, onlyGhosting, sort])

  return (
    <section className="pipeline">
      <ConflictBanner conflicts={conflicts} />

      <div className="card pipeline-card">
        <div className="toolbar">
          <div>
            <h2>Pipeline Lamaran ({applications.length})</h2>
            <p className="muted">
              Menampilkan {visible.length} dari {applications.length} lamaran.
            </p>
          </div>
        </div>

        <div className="pipeline-filters">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari perusahaan atau posisi..."
            aria-label="Cari lamaran"
          />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
            aria-label="Filter status"
          >
            <option value="ALL">Semua Status</option>
            {ALL_STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABEL[status]}
              </option>
            ))}
          </select>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as PipelineSort)}
            aria-label="Urutkan"
          >
            <option value="latest">Terbaru</option>
            <option value="interview">Jadwal Interview Terdekat</option>
            <option value="offer">Offer Tertinggi</option>
          </select>
          <label className="toggle">
            <input
              type="checkbox"
              checked={onlyGhosting}
              onChange={(event) => setOnlyGhosting(event.target.checked)}
            />
            Hanya Rawan Ghosting
          </label>
        </div>

        {applications.length === 0 ? (
          <div className="state-message">
            <p>Belum ada lamaran. Simpan lowongan dari Eksplorasi atau klik “+ Catat Lamaran”.</p>
          </div>
        ) : visible.length === 0 ? (
          <div className="state-message">
            <p>Tidak ada lamaran yang cocok dengan filter saat ini.</p>
          </div>
        ) : (
          <div className="pipeline-grid">
            {visible.map((application) => (
              <ApplicationCard
                key={application.id}
                application={application}
                matchScore={getMatchScore(application.requiredSkills, ownSkills)}
                isGhosting={isRawanGhosting(application, now)}
                hasConflict={conflictIds.has(application.id)}
                onOpen={() => onOpenDetail(application.id)}
                onSimulate={() => onSimulateGhosting(application.id)}
                onDelete={() => onRequestDelete(application.id)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
