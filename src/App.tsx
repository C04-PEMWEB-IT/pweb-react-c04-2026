import { useMemo, useRef, useState } from 'react'
import { ApplicationFormModal } from './components/ApplicationFormModal'
import { ChecklistPanel } from './components/ChecklistPanel'
import { DetailModal } from './components/DetailModal'
import { JobExplorer } from './components/JobExplorer'
import { PrepTimerPanel } from './components/PrepTimerPanel'
import { UndoToast } from './components/UndoToast'
import { PipelinePanel } from './components/PipelinePanel'
import { useLocalStorage } from './hooks/useLocalStorage'
import { inferWorkMode } from './services/jobService'
import type { Application, ChecklistItem, JobListing } from './types'

type Tab = 'explore' | 'pipeline' | 'compare'

const TABS: { id: Tab; label: string }[] = [
  { id: 'explore', label: 'Eksplorasi Lowongan' },
  { id: 'pipeline', label: 'Pipeline Lamaran' },
  { id: 'compare', label: 'Bandingkan Offer' },
]

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function isDuplicate(list: Application[], company: string, role: string): boolean {
  const targetCompany = company.trim().toLowerCase()
  const targetRole = role.trim().toLowerCase()
  return list.some(
    (item) =>
      item.company.trim().toLowerCase() === targetCompany &&
      item.role.trim().toLowerCase() === targetRole,
  )
}

function App() {
  const [applications, setApplications] = useLocalStorage<Application[]>('applications', [])
  const [kaptenSkills, setKaptenSkills] = useLocalStorage<string[]>('kaptenSkills', [
    'React',
    'TypeScript',
    'CSS',
  ])
  const [activeTab, setActiveTab] = useState<Tab>('explore')
  const [isFormOpen, setFormOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  // anggota 3 - fitur 6: undo delete
  const [deletedApp, setDeletedApp] = useState<Application | null>(null)
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const selectedApplication = useMemo(
    () => applications.find((item) => item.id === selectedId) ?? null,
    [applications, selectedId],
  )
  const offerCount = useMemo(
    () => applications.filter((item) => item.status === 'OFFER').length,
    [applications],
  )

  const handleAddSkill = (skill: string): boolean => {
    const value = skill.trim()
    if (!value || kaptenSkills.some((item) => item.toLowerCase() === value.toLowerCase())) {
      return false
    }
    setKaptenSkills((current) => [...current, value])
    return true
  }

  const handleRemoveSkill = (skill: string) => {
    setKaptenSkills((current) => current.filter((item) => item !== skill))
  }

  const handleSaveJob = (job: JobListing) => {
    if (isDuplicate(applications, job.company_name, job.title)) return
    const now = new Date().toISOString()
    const application: Application = {
      id: createId(),
      company: job.company_name,
      role: job.title,
      workMode: inferWorkMode(job.candidate_required_location),
      status: 'WISHLIST',
      requiredSkills: [...job.tags],
      lastUpdatedAt: now,
      checklist: [],
      activityLogs: [
        { id: createId(), timestamp: now, message: `Disimpan dari lowongan ${job.category}.` },
      ],
    }
    setApplications((current) => [...current, application])
  }

  const handleCreate = (application: Application) => {
    if (isDuplicate(applications, application.company, application.role)) return
    setApplications((current) => [...current, application])
    setFormOpen(false)
  }

  const handleUpdateApplication = (id: string, update: Partial<Application>) => {
    setApplications((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              ...update,
              lastUpdatedAt: update.lastUpdatedAt ?? new Date().toISOString(),
            }
          : item,
      ),
    )
  }

  const handleSimulateGhosting = (id: string) => {
    setApplications((current) =>
      current.map((item) => {
        if (item.id !== id) return item
        const shifted = new Date(item.lastUpdatedAt)
        shifted.setDate(shifted.getDate() - 15)
        return { ...item, lastUpdatedAt: shifted.toISOString() }
      }),
    )
  }

  // anggota 3 - fitur 6: undo delete 5 detik.
  // Hapus tidak langsung permanen: lamaran utuh disimpan di deletedApp,
  // timer 5 detik disimpan di useRef (bukan useState — tidak perlu render).
  // clear timer lama WAJIB sebelum membuat yang baru, supaya saat menghapus 2x
  // berturut-turut hanya timer terakhir yang dihormati (toast menghitung ulang).
  const handleRequestDelete = (id: string) => {
    const victim = applications.find((item) => item.id === id)
    if (!victim) return
    if (undoTimerRef.current !== null) {
      clearTimeout(undoTimerRef.current)
    }
    setDeletedApp(victim)
    setApplications((current) => current.filter((item) => item.id !== id))
    if (selectedId === id) setSelectedId(null)
    undoTimerRef.current = setTimeout(() => {
      setDeletedApp(null)
      undoTimerRef.current = null
    }, 5000)
  }

  // Undo mengembalikan objek utuh (checklist + activity log ikut, karena
  // objeknya sama yang disimpan — bukan dibuat ulang).
  const handleUndoDelete = () => {
    if (!deletedApp) return
    if (undoTimerRef.current !== null) {
      clearTimeout(undoTimerRef.current)
      undoTimerRef.current = null
    }
    setApplications((current) => [...current, deletedApp])
    setDeletedApp(null)
  }

  // anggota 3 - fitur 4b: nested checklist (update immutable via map/filter/spread)
  const handleToggleChecklistItem = (appId: string, itemId: string) => {
    setApplications((current) =>
      current.map((item) =>
        item.id === appId
          ? {
              ...item,
              checklist: item.checklist.map((entry) =>
                entry.id === itemId ? { ...entry, done: !entry.done } : entry,
              ),
            }
          : item,
      ),
    )
  }

  const handleAddChecklistItem = (appId: string, text: string) => {
    const entry: ChecklistItem = { id: createId(), text, done: false }
    setApplications((current) =>
      current.map((item) =>
        item.id === appId ? { ...item, checklist: [...item.checklist, entry] } : item,
      ),
    )
  }

  const handleRemoveChecklistItem = (appId: string, itemId: string) => {
    setApplications((current) =>
      current.map((item) =>
        item.id === appId
          ? { ...item, checklist: item.checklist.filter((entry) => entry.id !== itemId) }
          : item,
      ),
    )
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <span className="brand-mark">AM</span>
            <span>Aku Mw Magang</span>
          </div>
          <nav className="tabs" aria-label="Navigasi utama">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={activeTab === tab.id ? 'tab active' : 'tab'}
                aria-current={activeTab === tab.id ? 'page' : undefined}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
                {tab.id === 'pipeline' && applications.length > 0 && (
                  <span className="tab-count">{applications.length}</span>
                )}
                {tab.id === 'compare' && offerCount > 0 && (
                  <span className="tab-count">{offerCount}</span>
                )}
              </button>
            ))}
          </nav>
          <button type="button" className="primary" onClick={() => setFormOpen(true)}>
            + Catat Lamaran
          </button>
        </div>
      </header>

      <main className="main">
        {activeTab === 'explore' && (
          <JobExplorer
            applications={applications}
            ownSkills={kaptenSkills}
            onSaveJob={handleSaveJob}
            onAddSkill={handleAddSkill}
            onRemoveSkill={handleRemoveSkill}
          />
        )}

        {activeTab === 'pipeline' && (
          <PipelinePanel
            applications={applications}
            ownSkills={kaptenSkills}
            onOpenDetail={setSelectedId}
            onRequestDelete={handleRequestDelete}
            onUpdateApplication={handleUpdateApplication}
            onSimulateGhosting={handleSimulateGhosting}
          />
        )}

        {activeTab === 'compare' && (
          <section className="card placeholder-card">
            <span className="placeholder-label">Komponen Anggota 3</span>
            <h2>Bandingkan Offer</h2>
            <p className="muted">
              {offerCount < 2
                ? `Minimal 2 lamaran berstatus OFFER untuk membandingkan. Saat ini: ${offerCount}.`
                : `${offerCount} offer siap dibandingkan. Comparator berbobot akan dibangun di sini.`}
            </p>
          </section>
        )}
      </main>

      <UndoToast deleted={deletedApp} onUndo={handleUndoDelete} />
      <ApplicationFormModal
        open={isFormOpen}
        applications={applications}
        onClose={() => setFormOpen(false)}
        onCreate={handleCreate}
      />
      {selectedApplication && (
        <DetailModal
          application={selectedApplication}
          ownSkills={kaptenSkills}
          onClose={() => setSelectedId(null)}
          onUpdateApplication={handleUpdateApplication}
        >
          <ChecklistPanel
            application={selectedApplication}
            onToggle={(itemId) => handleToggleChecklistItem(selectedApplication.id, itemId)}
            onAdd={(text) => handleAddChecklistItem(selectedApplication.id, text)}
            onRemove={(itemId) => handleRemoveChecklistItem(selectedApplication.id, itemId)}
          />
          <PrepTimerPanel />
        </DetailModal>
      )}
    </div>
  )
}

export default App
