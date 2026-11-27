// anggota 3 - fitur 7: logika statistik dashboard & skor offer comparator.
// Fungsi murni dipisah dari komponen agar lolos fast-refresh dan mudah dites.
import type { Application, WorkMode } from '../types'
import { isRawanGhosting } from '../utils/ghosting'
import { getMatchScore } from '../utils/skillMatch'

export interface DashboardStats {
  total: number
  responseRate: number
  interviewRate: number
  ghostingCount: number
  offerCount: number
}

const MODE_SCORE: Record<WorkMode, number> = { Remote: 100, Hybrid: 75, Onsite: 50 }

// 5 kartu statistik dashboard — semua derived state, tanpa useState.
export function computeDashboardStats(applications: Application[]): DashboardStats {
  const total = applications.length
  // "Ada respons" = lamaran sudah masuk proses seleksi (bukan WISHLIST/APPLIED).
  const responded = applications.filter(
    (a) => a.status !== 'WISHLIST' && a.status !== 'APPLIED',
  ).length
  const interviewCount = applications.filter((a) => a.status === 'INTERVIEW').length
  const ghostingCount = applications.filter((a) => isRawanGhosting(a, Date.now())).length
  const offerCount = applications.filter((a) => a.status === 'OFFER').length
  return {
    total,
    responseRate: total === 0 ? 0 : Math.round((responded / total) * 100),
    interviewRate: total === 0 ? 0 : Math.round((interviewCount / total) * 100),
    ghostingCount,
    offerCount,
  }
}

export interface OfferSide {
  app: Application
  salaryScore: number
  modeScore: number
  matchPercent: number
  total: number
}

// Total = (Gaji dinormalisasi x 50%) + (Mode x 25%) + (Skill Match % x 25%).
// Gaji dinormalisasi terhadap gaji tertinggi antara dua offer yang dibandingkan
// (yang tertinggi = 100), sehingga salah satu sisi tidak mendominasi total tanpa alasan.
// Mode kerja: Remote 100, Hybrid 75, Onsite 50.
export function buildOfferSide(
  app: Application,
  bestSalary: number,
  ownSkills: string[],
): OfferSide {
  const salary = app.salaryOffer ?? 0
  const salaryScore = bestSalary === 0 ? 0 : (salary / bestSalary) * 100
  const modeScore = MODE_SCORE[app.workMode]
  const matchPercent = getMatchScore(app.requiredSkills, ownSkills)
  const total = salaryScore * 0.5 + modeScore * 0.25 + matchPercent * 0.25
  return { app, salaryScore, modeScore, matchPercent, total }
}
