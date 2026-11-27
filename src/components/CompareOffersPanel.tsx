// anggota 3 - fitur 7: dashboard statistik + offer comparator.
// Logika murni (computeDashboardStats, buildOfferSide) ada di utils/compareStats.ts.
import { useMemo, useState } from 'react'
import type { Application } from '../types'
import type { DashboardStats } from '../utils/compareStats'
import { buildOfferSide, computeDashboardStats } from '../utils/compareStats'
import { formatRupiah } from '../utils/format'

interface CompareOffersPanelProps {
  applications: Application[]
  ownSkills: string[]
}

export function CompareOffersPanel({ applications, ownSkills }: CompareOffersPanelProps) {
  const offers = useMemo(() => applications.filter((a) => a.status === 'OFFER'), [applications])
  // anggota 3 - fitur 7a: 5 kartu statistik, derived state (tanpa useState terpisah)
  const stats = useMemo(() => computeDashboardStats(applications), [applications])

  const [aId, setAId] = useState('')
  const [bId, setBId] = useState('')

  const offerA = offers.find((o) => o.id === aId) ?? null
  const offerB = offers.find((o) => o.id === bId) ?? null

  return (
    <div className="compare-panel">
      <DashboardCards stats={stats} />
      {offers.length < 2 ? (
        <div className="card compare-card">
          <h2>Bandingkan Offer</h2>
          <p className="muted">
            {offers.length === 0
              ? 'Belum ada lamaran berstatus OFFER. Tandai 2 lamaran ke OFFER untuk membandingkan.'
              : 'Baru ada 1 offer. Tandai 1 lamaran lagi ke status OFFER untuk membandingkan.'}
          </p>
        </div>
      ) : (
        <OfferComparator
          offers={offers}
          ownSkills={ownSkills}
          offerA={offerA}
          offerB={offerB}
          setAId={setAId}
          setBId={setBId}
        />
      )}
    </div>
  )
}

interface DashboardCardsProps {
  stats: DashboardStats
}

function DashboardCards({ stats }: DashboardCardsProps) {
  const cards = [
    { label: 'Total Lamaran', value: String(stats.total) },
    { label: 'Response Rate', value: `${stats.responseRate}%` },
    { label: 'Interview Rate', value: `${stats.interviewRate}%` },
    { label: 'Rawan Ghosting', value: String(stats.ghostingCount) },
    { label: 'Total Offer', value: String(stats.offerCount) },
  ]
  return (
    <div className="stat-grid">
      {cards.map((card) => (
        <div key={card.label} className="card stat-card">
          <span className="stat-value numeric">{card.value}</span>
          <span className="stat-label">{card.label}</span>
        </div>
      ))}
    </div>
  )
}

interface OfferComparatorProps {
  offers: Application[]
  ownSkills: string[]
  offerA: Application | null
  offerB: Application | null
  setAId: (id: string) => void
  setBId: (id: string) => void
}

function OfferComparator({ offers, ownSkills, offerA, offerB, setAId, setBId }: OfferComparatorProps) {
  const bestSalary = Math.max(offerA?.salaryOffer ?? 0, offerB?.salaryOffer ?? 0)
  const sideA = offerA ? buildOfferSide(offerA, bestSalary, ownSkills) : null
  const sideB = offerB ? buildOfferSide(offerB, bestSalary, ownSkills) : null

  const winner =
    sideA && sideB
      ? sideA.total > sideB.total
        ? 'A'
        : sideB.total > sideA.total
          ? 'B'
          : 'tie'
      : null

  return (
    <div className="card compare-card">
      <h2>Comparator Offer</h2>
      <div className="compare-pickers">
        <label>
          Offer A
          <select value={offerA?.id ?? ''} onChange={(e) => setAId(e.target.value)}>
            <option value="">Pilih...</option>
            {offers.map((o) => (
              <option key={o.id} value={o.id} disabled={o.id === offerB?.id}>
                {o.company} — {o.role}
              </option>
            ))}
          </select>
        </label>
        <label>
          Offer B
          <select value={offerB?.id ?? ''} onChange={(e) => setBId(e.target.value)}>
            <option value="">Pilih...</option>
            {offers.map((o) => (
              <option key={o.id} value={o.id} disabled={o.id === offerA?.id}>
                {o.company} — {o.role}
              </option>
            ))}
          </select>
        </label>
      </div>

      {!sideA || !sideB ? (
        <p className="muted">Pilih dua offer untuk melihat perbandingan skor.</p>
      ) : (
        <div className="compare-table">
          <OfferColumn side={sideA} winner={winner === 'A'} />
          <OfferColumn side={sideB} winner={winner === 'B'} />
        </div>
      )}
    </div>
  )
}

interface OfferColumnProps {
  side: ReturnType<typeof buildOfferSide>
  winner: boolean
}

function OfferColumn({ side, winner }: OfferColumnProps) {
  const { app } = side
  return (
    <div className={winner ? 'compare-col compare-winner' : 'compare-col'}>
      {winner && <span className="best-badge">Rekomendasi Terbaik</span>}
      <h3>{app.company}</h3>
      <p className="muted">{app.role}</p>
      <dl className="compare-meta">
        <dt>Gaji</dt>
        <dd className="numeric">{formatRupiah(app.salaryOffer)}</dd>
        <dt>Mode Kerja</dt>
        <dd>{app.workMode}</dd>
        <dt>Skill Match</dt>
        <dd className="numeric">{side.matchPercent}%</dd>
        <dt>Skor Total</dt>
        <dd className="numeric">{side.total.toFixed(1)} / 100</dd>
      </dl>
    </div>
  )
}
