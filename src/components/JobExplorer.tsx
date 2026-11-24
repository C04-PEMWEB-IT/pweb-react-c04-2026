import { useEffect, useMemo, useRef, useState } from 'react'
import { useDebounce } from '../hooks/useDebounce'
import { fetchJobs, formatJobLocation } from '../services/jobService'
import type { JobExplorerProps, JobListing } from '../types'
import { calculateSkillMatch } from '../utils/skillMatch'

type LoadState = 'loading' | 'ready' | 'error'

function matchClass(score: number): string {
  if (score >= 70) return 'match-high'
  if (score >= 40) return 'match-medium'
  return 'match-low'
}

export function JobExplorer({
  applications,
  ownSkills,
  onSaveJob,
  onAddSkill,
  onRemoveSkill,
}: JobExplorerProps) {
  const [skillInput, setSkillInput] = useState('')
  const [skillMessage, setSkillMessage] = useState('')
  const [source, setSource] = useState<'live' | 'local'>('live')
  const [retryKey, setRetryKey] = useState(0)
  const [loadState, setLoadState] = useState<LoadState>('loading')
  const [jobs, setJobs] = useState<JobListing[]>([])
  const [keyword, setKeyword] = useState('')
  const [category, setCategory] = useState('Semua')
  const [sortOrder, setSortOrder] = useState<'high' | 'low'>('high')
  const searchRef = useRef<HTMLInputElement>(null)
  const debouncedKeyword = useDebounce(keyword, 400)

  const changeSource = (next: 'live' | 'local') => {
    setLoadState('loading')
    setSource(next)
    setRetryKey((key) => key + 1)
  }

  useEffect(() => {
    const controller = new AbortController()
    fetchJobs(source, controller.signal)
      .then((data) => {
        setJobs(data)
        setLoadState('ready')
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        console.error('Gagal memuat lowongan:', error)
        setLoadState('error')
      })
    return () => controller.abort()
  }, [source, retryKey])

  // Bonus: "/" memfokuskan kolom cari.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (event.key === '/' && target?.tagName !== 'INPUT') {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const categories = useMemo(
    () => ['Semua', ...new Set(jobs.map((job) => job.category).filter(Boolean))],
    [jobs],
  )

  const visibleJobs = useMemo(() => {
    const needle = debouncedKeyword.trim().toLowerCase()
    return jobs
      .filter((job) => category === 'Semua' || job.category === category)
      .filter((job) => {
        if (!needle) return true
        return [job.title, job.company_name, ...job.tags]
          .join(' ')
          .toLowerCase()
          .includes(needle)
      })
      .map((job) => ({ job, match: calculateSkillMatch(job.tags, ownSkills) }))
      .sort((a, b) =>
        sortOrder === 'high' ? b.match.score - a.match.score : a.match.score - b.match.score,
      )
  }, [jobs, category, debouncedKeyword, ownSkills, sortOrder])

  const isApplied = (job: JobListing) =>
    applications.some(
      (app) =>
        app.company.trim().toLowerCase() === job.company_name.trim().toLowerCase() &&
        app.role.trim().toLowerCase() === job.title.trim().toLowerCase(),
    )

  const handleAddSkill = () => {
    const value = skillInput.trim()
    if (!value) return
    setSkillMessage(onAddSkill(value) ? '' : 'Skill sudah ada di profil Kapten.')
    setSkillInput('')
  }

  return (
    <section className="explorer">
      <div className="card skill-profile">
        <div>
          <h2>Profil Skill Kapten</h2>
          <p className="muted">Dipakai untuk menghitung kecocokan tiap lowongan.</p>
        </div>
        <div className="skill-tags">
          {ownSkills.length === 0 && <span className="muted">Belum ada skill.</span>}
          {ownSkills.map((skill) => (
            <button
              key={skill.toLowerCase()}
              type="button"
              className="skill-tag"
              onClick={() => onRemoveSkill(skill)}
              title={`Hapus ${skill}`}
            >
              {skill} <span aria-hidden="true">×</span>
            </button>
          ))}
        </div>
        <div className="inline-form">
          <input
            value={skillInput}
            onChange={(event) => setSkillInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') handleAddSkill()
            }}
            placeholder="Tambah skill..."
            aria-label="Tambah skill"
          />
          <button type="button" onClick={handleAddSkill}>
            Tambah
          </button>
        </div>
        {skillMessage && <p className="form-error">{skillMessage}</p>}
      </div>

      <div className="card explorer-card">
        <div className="toolbar">
          <div>
            <h2>Eksplorasi Lowongan</h2>
            <p className="muted">Cari, filter, dan simpan lowongan ke wishlist.</p>
          </div>
          <div className="source-switch" role="group" aria-label="Sumber data lowongan">
            <button
              type="button"
              className={source === 'live' ? 'active' : ''}
              onClick={() => changeSource('live')}
            >
              Remotive Live
            </button>
            <button
              type="button"
              className={source === 'local' ? 'active' : ''}
              onClick={() => changeSource('local')}
            >
              Dataset Lokal
            </button>
          </div>
        </div>

        <div className="filters">
          <input
            ref={searchRef}
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="Cari posisi atau perusahaan..."
            aria-label="Cari lowongan"
          />
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filter kategori"
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="sort-button"
            onClick={() => setSortOrder((order) => (order === 'high' ? 'low' : 'high'))}
            aria-label={`Urutkan Match ${sortOrder === 'high' ? 'Terendah' : 'Tertinggi'}`}
          >
            <span>Match {sortOrder === 'high' ? 'Tertinggi' : 'Terendah'}</span>
            <span className="sort-arrow" aria-hidden="true">
              {sortOrder === 'high' ? '↓' : '↑'}
            </span>
          </button>
        </div>

        {loadState === 'loading' && <p className="state-message">Memuat lowongan...</p>}
        {loadState === 'error' && (
          <div className="state-message" role="alert">
            <p>Gagal memuat lowongan. Periksa koneksi lalu coba lagi.</p>
            <button
              type="button"
              onClick={() => {
                setLoadState('loading')
                setRetryKey((key) => key + 1)
              }}
            >
              Coba Lagi
            </button>
            <button type="button" onClick={() => changeSource('local')}>
              Fallback Lokal
            </button>
          </div>
        )}
        {loadState === 'ready' && visibleJobs.length === 0 && (
          <p className="state-message">Tidak ada lowongan yang cocok dengan filter.</p>
        )}

        {loadState === 'ready' && visibleJobs.length > 0 && (
          <div className="job-grid">
            {visibleJobs.map(({ job, match }) => {
              const applied = isApplied(job)
              return (
                <article key={job.id} className="job-card">
                  <div className="job-card-head">
                    <div className="company-avatar">
                      {job.company_name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="company-info">
                      <strong className="company-name">{job.company_name}</strong>
                      <p className="muted">
                        {formatJobLocation(job.candidate_required_location)}
                      </p>
                    </div>
                    <span className={`match-badge ${matchClass(match.score)}`}>
                      {match.score}% Match
                    </span>
                  </div>

                  <div className="job-title">
                    <h3 title={job.title}>{job.title}</h3>
                  </div>

                  <div className="job-skills" aria-label="Skill cocok dan belum cocok">
                    {match.matched.map((skill) => (
                      <span
                        key={`match-${skill.toLowerCase()}`}
                        className="skill-chip matched"
                        title="Skill cocok"
                      >
                        {skill}
                      </span>
                    ))}
                    {match.missing.map((skill) => (
                      <span
                        key={`missing-${skill.toLowerCase()}`}
                        className="skill-chip missing"
                        title="Belum cocok"
                      >
                        {skill}
                      </span>
                    ))}
                    {match.matched.length + match.missing.length === 0 && (
                      <span className="muted">Tidak ada skill yang dicantumkan.</span>
                    )}
                  </div>

                  <div className="job-footer">
                    <span className="salary">{job.salary || 'Gaji tidak disebutkan'}</span>
                    <button
                      type="button"
                      className="save-job"
                      disabled={applied}
                      onClick={() => onSaveJob(job)}
                    >
                      {applied ? 'Sudah Dilamar' : 'Simpan ke Wishlist'}
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
