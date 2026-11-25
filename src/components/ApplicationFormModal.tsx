// ============================================================
// [ANGGOTA 3] Fitur 2: Form Tambah Lamaran Manual — TC 4
// Bagian Anggota 3 lain (Checklist 4B, Prep Timer 5, Undo 6,
// Dashboard & Comparator 7) menyusul di file masing-masing.
// ============================================================
import { useRef, useState } from 'react'
import type {
  Application,
  ApplicationFormModalProps,
  ApplicationStatus,
  WorkMode,
} from '../types'

const WORK_MODES: readonly WorkMode[] = ['Remote', 'Hybrid', 'Onsite']
const INITIAL_STATUSES: readonly ApplicationStatus[] = ['WISHLIST', 'APPLIED']

interface FormState {
  company: string
  role: string
  workMode: WorkMode
  initialStatus: ApplicationStatus
  cvVersion: string
  appliedDate: string
}

const INITIAL_FORM: FormState = {
  company: '',
  role: '',
  workMode: 'Onsite',
  initialStatus: 'WISHLIST',
  cvVersion: '',
  appliedDate: '',
}

interface FormErrors {
  company?: string
  role?: string
  cvVersion?: string
  appliedDate?: string
}

export function ApplicationFormModal({
  open,
  applications,
  onClose,
  onCreate,
}: ApplicationFormModalProps) {
  if (!open) return null
  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label="Catat lamaran"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="toolbar">
          <div>
            <h2>Catat Lamaran</h2>
          </div>
          <button type="button" onClick={onClose}>
            Tutup
          </button>
        </div>
        <ApplicationFormFields
          key={String(open)}
          applications={applications}
          onCreate={onCreate}
        />
      </div>
    </div>
  )
}

function ApplicationFormFields({
  applications,
  onCreate,
}: Pick<ApplicationFormModalProps, 'applications' | 'onCreate'>) {
  const [form, setForm] = useState<FormState>(INITIAL_FORM)
  const [errors, setErrors] = useState<FormErrors>({})

  const companyRef = useRef<HTMLInputElement>(null)
  const roleRef = useRef<HTMLInputElement>(null)
  const cvRef = useRef<HTMLInputElement>(null)
  const dateRef = useRef<HTMLInputElement>(null)

  // Auto-focus input pertama saat modal baru dibuka (callback ref, bukan akses saat render).
  const autoFocusCompany = (node: HTMLInputElement | null) => {
    companyRef.current = node
    node?.focus()
  }

  const needsAppliedFields = form.initialStatus === 'APPLIED'

  const validate = (): FormErrors => {
    const next: FormErrors = {}
    if (form.company.trim() === '') next.company = 'Nama perusahaan wajib diisi.'
    if (form.role.trim() === '') next.role = 'Posisi wajib diisi.'

    const duplicate = applications.some(
      (item) =>
        item.company.trim().toLowerCase() === form.company.trim().toLowerCase() &&
        item.role.trim().toLowerCase() === form.role.trim().toLowerCase(),
    )
    if (duplicate) next.company = 'Lamaran dengan perusahaan & posisi ini sudah ada.'

    if (needsAppliedFields) {
      if (form.cvVersion.trim() === '') {
        next.cvVersion = 'Versi CV wajib diisi saat status awal APPLIED.'
      }
      if (form.appliedDate.trim() === '') {
        next.appliedDate = 'Tanggal melamar wajib diisi.'
      }
    }
    return next
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) {
      const firstErrorField = Object.keys(next)[0]
      const refs: Record<string, React.RefObject<HTMLInputElement | null>> = {
        company: companyRef,
        role: roleRef,
        cvVersion: cvRef,
        appliedDate: dateRef,
      }
      refs[firstErrorField]?.current?.focus()
      return
    }

    const now = new Date().toISOString()
    const application: Application = {
      id: crypto.randomUUID(),
      company: form.company.trim(),
      role: form.role.trim(),
      workMode: form.workMode,
      status: form.initialStatus,
      requiredSkills: [],
      lastUpdatedAt: now,
      checklist: [],
      activityLogs: [
        {
          id: crypto.randomUUID(),
          timestamp: now,
          message: 'Lamaran dibuat manual lewat form.',
        },
      ],
      ...(needsAppliedFields
        ? {
            cvVersion: form.cvVersion.trim(),
            appliedDate: new Date(form.appliedDate).toISOString(),
          }
        : {}),
    }
    onCreate(application)
    setForm(INITIAL_FORM)
    setErrors({})
  }

  const setField = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
          <label>
            Perusahaan
            <input
              ref={autoFocusCompany}
              type="text"
              value={form.company}
              onChange={(event) => setField('company', event.target.value)}
            />
          </label>
          {errors.company && <p className="error-text">{errors.company}</p>}

          <label>
            Posisi / Role
            <input
              ref={roleRef}
              type="text"
              value={form.role}
              onChange={(event) => setField('role', event.target.value)}
            />
          </label>
          {errors.role && <p className="error-text">{errors.role}</p>}

          <label>
            Mode Kerja
            <select
              value={form.workMode}
              onChange={(event) => setField('workMode', event.target.value as WorkMode)}
            >
              {WORK_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>
          </label>

          <label>
            Status Awal
            <select
              value={form.initialStatus}
              onChange={(event) =>
                setField('initialStatus', event.target.value as ApplicationStatus)
              }
            >
              {INITIAL_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>

          {needsAppliedFields && (
            <>
              <label>
                Versi CV
                <input
                  ref={cvRef}
                  type="text"
                  value={form.cvVersion}
                  onChange={(event) => setField('cvVersion', event.target.value)}
                />
              </label>
              {errors.cvVersion && <p className="error-text">{errors.cvVersion}</p>}

              <label>
                Tanggal Melamar
                <input
                  ref={dateRef}
                  type="date"
                  value={form.appliedDate}
                  onChange={(event) => setField('appliedDate', event.target.value)}
                />
              </label>
              {errors.appliedDate && <p className="error-text">{errors.appliedDate}</p>}
            </>
          )}

          <button type="submit">Simpan</button>
        </form>
  )
}
