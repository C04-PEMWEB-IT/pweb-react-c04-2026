import type { Application } from './application'
import type { JobListing } from './job'

export type {
  ActivityLog,
  Application,
  ApplicationStatus,
  ChecklistItem,
  WorkMode,
} from './application'
export type { JobListing } from './job'

export interface PipelinePanelProps {
  applications: Application[]
  ownSkills: string[]
  onOpenDetail: (id: string) => void
  onRequestDelete: (id: string) => void
  onUpdateApplication: (id: string, update: Partial<Application>) => void
  onSimulateGhosting: (id: string) => void
}

export interface DetailModalProps {
  application: Application
  ownSkills: string[]
  onClose: () => void
  onUpdateApplication: (id: string, update: Partial<Application>) => void
}

export interface ApplicationFormModalProps {
  open: boolean
  applications: Application[]
  onClose: () => void
  onCreate: (application: Application) => void
}

export interface JobExplorerProps {
  applications: Application[]
  ownSkills: string[]
  onSaveJob: (job: JobListing) => void
  onAddSkill: (skill: string) => boolean
  onRemoveSkill: (skill: string) => void
}
