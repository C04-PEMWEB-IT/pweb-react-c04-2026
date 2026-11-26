// anggota 3 - fitur 4b: nested checklist
import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Application, ChecklistItem } from '../types'

interface ChecklistPanelProps {
  application: Application
  onToggle: (itemId: string) => void
  onAdd: (text: string) => void
  onRemove: (itemId: string) => void
}

export function ChecklistPanel({ application, onToggle, onAdd, onRemove }: ChecklistPanelProps) {
  const [text, setText] = useState('')

  const done = application.checklist.filter((item) => item.done).length
  const total = application.checklist.length
  const percent = total === 0 ? 0 : Math.round((done / total) * 100)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = text.trim()
    if (!value) return
    onAdd(value)
    setText('')
  }

  return (
    <section className="panel">
      <h3 className="panel-title">
        Checklist persiapan{' '}
        <span className="checklist-progress-label numeric">
          {done}/{total}
        </span>
      </h3>

      <form className="inline-form" onSubmit={handleSubmit}>
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Tambah item persiapan..."
          aria-label="Item checklist"
        />
        <button type="submit" className="btn-primary">
          Tambah
        </button>
      </form>

      {total > 0 && (
        <div
          className="checklist-progress"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Progress checklist"
        >
          <div className="checklist-progress-fill" style={{ width: `${percent}%` }} />
        </div>
      )}

      {total === 0 ? (
        <p className="muted">Belum ada item checklist.</p>
      ) : (
        <ul className="checklist">
          {application.checklist.map((item: ChecklistItem) => (
            <li key={item.id} className={item.done ? 'checklist-item done' : 'checklist-item'}>
              <input
                type="checkbox"
                checked={item.done}
                onChange={() => onToggle(item.id)}
                aria-label={item.text}
              />
              <span className="checklist-text">{item.text}</span>
              <button
                type="button"
                className="btn-danger checklist-remove"
                onClick={() => onRemove(item.id)}
                aria-label={`Hapus ${item.text}`}
              >
                Hapus
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
