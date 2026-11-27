import type { Application, ApplicationStatus, WorkMode } from '../types'
import { createLog } from './activityLog'
import { formatDate, formatDateTime, formatRupiah } from './format'

export const STATUS_LABEL: Record<ApplicationStatus, string> = {
  WISHLIST: 'Wishlist',
  APPLIED: 'Applied',
  SCREENING: 'Screening',
  INTERVIEW: 'Interview',
  OFFER: 'Offer',
  REJECTED: 'Rejected',
  GHOSTED: 'Ghosted',
}

export const ALL_STATUSES: readonly ApplicationStatus[] = [
  'WISHLIST',
  'APPLIED',
  'SCREENING',
  'INTERVIEW',
  'OFFER',
  'REJECTED',
  'GHOSTED',
]

// Jalur utama yang ditampilkan di stepper
export const MAIN_FLOW: readonly ApplicationStatus[] = [
  'WISHLIST',
  'APPLIED',
  'SCREENING',
  'INTERVIEW',
  'OFFER',
]

export const WORK_MODES: readonly WorkMode[] = ['Remote', 'Hybrid', 'Onsite']

// Peta transisi sah. OFFER & REJECTED final. GHOSTED hanya boleh balik ke SCREENING.
export const TRANSITIONS: Record<ApplicationStatus, readonly ApplicationStatus[]> = {
  WISHLIST: ['APPLIED'],
  APPLIED: ['SCREENING', 'REJECTED', 'GHOSTED'],
  SCREENING: ['INTERVIEW', 'REJECTED', 'GHOSTED'],
  INTERVIEW: ['OFFER', 'REJECTED', 'GHOSTED'],
  OFFER: [],
  REJECTED: [],
  GHOSTED: ['SCREENING'],
}

export function getNextStatuses(from: ApplicationStatus): readonly ApplicationStatus[] {
  return TRANSITIONS[from]
}

export function canTransition(from: ApplicationStatus, to: ApplicationStatus): boolean {
  return TRANSITIONS[from].includes(to)
}

export function isFinalStatus(status: ApplicationStatus): boolean {
  return TRANSITIONS[status].length === 0
}

// Data tambahan yang bisa diisi saat pindah status
export interface TransitionInput {
  cvVersion?: string
  appliedDate?: string
  interviewDateTime?: string
  salaryOffer?: number
  workMode?: WorkMode
}

export type TransitionField =
  | 'status'
  | 'cvVersion'
  | 'appliedDate'
  | 'interviewDateTime'
  | 'salaryOffer'
  | 'workMode'

export type TransitionErrors = Partial<Record<TransitionField, string>>

const DATETIME_LOCAL = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/

// Mengembalikan objek kosong kalau valid.
export function validateTransition(
  from: ApplicationStatus,
  to: ApplicationStatus,
  input: TransitionInput,
): TransitionErrors {
  const errors: TransitionErrors = {}

  if (!canTransition(from, to)) {
    errors.status = `Tidak bisa pindah dari ${STATUS_LABEL[from]} ke ${STATUS_LABEL[to]}.`
    return errors
  }

  if (to === 'APPLIED') {
    if (!input.cvVersion || input.cvVersion.trim() === '') {
      errors.cvVersion = 'Versi CV wajib diisi.'
    }
    if (!input.appliedDate || Number.isNaN(Date.parse(input.appliedDate))) {
      errors.appliedDate = 'Tanggal melamar wajib diisi.'
    }
  }

  if (to === 'INTERVIEW') {
    if (
      !input.interviewDateTime ||
      !DATETIME_LOCAL.test(input.interviewDateTime) ||
      Number.isNaN(Date.parse(input.interviewDateTime))
    ) {
      errors.interviewDateTime = 'Jadwal interview wajib diisi.'
    }
  }

  if (to === 'OFFER') {
    if (
      input.salaryOffer === undefined ||
      !Number.isFinite(input.salaryOffer) ||
      input.salaryOffer <= 0
    ) {
      errors.salaryOffer = 'Gaji harus lebih dari 0.'
    }
    if (!input.workMode || !WORK_MODES.includes(input.workMode)) {
      errors.workMode = 'Mode kerja wajib dipilih.'
    }
  }

  return errors
}

export function isValidTransition(
  from: ApplicationStatus,
  to: ApplicationStatus,
  input: TransitionInput,
): boolean {
  return Object.keys(validateTransition(from, to, input)).length === 0
}

function buildLogMessage(
  from: ApplicationStatus,
  to: ApplicationStatus,
  input: TransitionInput,
): string {
  const base = `Pindah status ${STATUS_LABEL[from]} → ${STATUS_LABEL[to]}`
  switch (to) {
    case 'APPLIED':
      return `${base} (CV: ${input.cvVersion?.trim() ?? '-'}, tanggal ${formatDate(input.appliedDate)})`
    case 'INTERVIEW':
      return `${base} (jadwal ${formatDateTime(input.interviewDateTime)})`
    case 'OFFER':
      return `${base} (${formatRupiah(input.salaryOffer)}, ${input.workMode ?? '-'})`
    default:
      return base
  }
}

// Pure & immutable: mengembalikan Application baru. Kalau tidak valid, objek lama dikembalikan apa adanya.
export function applyTransition(
  app: Application,
  to: ApplicationStatus,
  input: TransitionInput,
  now: Date = new Date(),
): Application {
  if (!isValidTransition(app.status, to, input)) return app

  let patch: Partial<Application> = {}
  if (to === 'APPLIED') {
    patch = { cvVersion: input.cvVersion?.trim(), appliedDate: input.appliedDate }
  } else if (to === 'INTERVIEW') {
    patch = { interviewDateTime: input.interviewDateTime }
  } else if (to === 'OFFER') {
    patch = { salaryOffer: input.salaryOffer, workMode: input.workMode }
  }

  return {
    ...app,
    ...patch,
    status: to,
    lastUpdatedAt: now.toISOString(),
    activityLogs: [...app.activityLogs, createLog(buildLogMessage(app.status, to, input), now)],
  }
}
