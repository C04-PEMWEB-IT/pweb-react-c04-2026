// anggota 3 - fitur 5: interview prep timer
import { useEffect, useState } from 'react'

const QUESTIONS: readonly string[] = [
  'Ceritakan tentang diri kamu dan kenapa tertarik magang di bidang ini.',
  'Apa perbedaan state dan props di React? Berikan contoh.',
  'Bagaimana cara kamu menangani deadline yang bertumpuk?',
  'Jelaskan proyek yang pernah kamu buat dan kontribusi terbesarmu.',
  'Apa yang kamu lakukan kalau tersesat saat mengerjakan tugas teknis?',
  'Mengapa kita harus merekrut kamu sebagai intern?',
]

const DURATION_SECONDS = 120

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function PrepTimerPanel() {
  const [index, setIndex] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(DURATION_SECONDS)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (!running) return
    const timerId = setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 1) {
          setRunning(false)
          return 0
        }
        return current - 1
      })
    }, 1000)
    // Cleanup wajib (TC 9): interval dimatikan saat panel ditutup (unmount)
    // atau sebelum effect berikutnya jalan, agar tidak menumpuk dan detik
    // tidak berjalan 2x cepat saat modal dibuka lagi.
    return () => clearInterval(timerId)
  }, [running])

  const handleNextQuestion = () => {
    setIndex((current) => (current + 1) % QUESTIONS.length)
    setSecondsLeft(DURATION_SECONDS)
    setRunning(false)
  }

  const handleReset = () => {
    setSecondsLeft(DURATION_SECONDS)
    setRunning(false)
  }

  const finished = secondsLeft === 0

  return (
    <section className="panel">
      <h3 className="panel-title">Latihan Interview</h3>

      <p className="prep-question">
        {index + 1}. {QUESTIONS[index]}
      </p>

      <p className={`prep-clock numeric${finished ? ' prep-clock-done' : ''}`}>
        {formatClock(secondsLeft)}
      </p>
      {finished && <p className="muted">Waktu habis. Lanjut ke soal berikutnya atau reset.</p>}

      <div className="prep-actions">
        <button type="button" className="btn-primary" onClick={() => setRunning((r) => !r)} disabled={finished}>
          {running ? 'Pause' : 'Start'}
        </button>
        <button type="button" onClick={handleReset}>
          Reset
        </button>
        <button type="button" onClick={handleNextQuestion}>
          Soal Berikutnya
        </button>
      </div>

      <p className="muted prep-count">
        Soal {index + 1} dari {QUESTIONS.length}
      </p>
    </section>
  )
}
