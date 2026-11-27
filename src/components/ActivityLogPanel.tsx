import { useState } from 'react'
import type { FormEvent } from 'react'
import type { ActivityLog } from '../types'
import { formatDateTime } from '../utils/format'

interface ActivityLogPanelProps {
  logs: ActivityLog[]
  onAddNote: (text: string) => void
}

export function ActivityLogPanel({ logs, onAddNote }: ActivityLogPanelProps) {
  const [note, setNote] = useState('')

  // sort pada salinan (tidak memutasi props); terbaru di atas
  const sorted = [...logs].sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = note.trim()
    if (!text) return
    onAddNote(text)
    setNote('')
  }

  return (
    <section className="panel">
      <h3 className="panel-title">Riwayat aktivitas</h3>

      <form className="inline-form" onSubmit={handleSubmit}>
        <input
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Tambah catatan manual..."
          aria-label="Catatan manual"
        />
        <button type="submit" className="btn-primary">
          Tambah
        </button>
      </form>

      {sorted.length === 0 ? (
        <p className="muted">Belum ada aktivitas.</p>
      ) : (
        <ul className="timeline">
          {sorted.map((log) => (
            <li key={log.id}>
              <time className="numeric">{formatDateTime(log.timestamp)}</time>
              <p>{log.message}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
