import { diffDays, today } from './dates'
import { n0 } from './format'
import type { State } from './state'
import type { Job, Listing, Workshop } from './types'

export type Fit = {
  score: number // 0-100
  label: 'Çok uygun' | 'Uygun' | 'Kısmen uygun' | 'Uygun değil'
  reasons: string[]
  overlapDays: number
  capacity: number | null
}

export function fitLabel(score: number): Fit['label'] {
  if (score >= 80) return 'Çok uygun'
  if (score >= 55) return 'Uygun'
  if (score > 0) return 'Kısmen uygun'
  return 'Uygun değil'
}

/** Kural tabanlı puan: makine tipi 40, tarih 30, kapasite 20, teslim puanı 10. */
export function scoreListingForJob(job: Job, listing: Listing, provider: Workshop | undefined, now = today()): Fit {
  if (listing.machine_type !== job.job_type) {
    return { score: 0, label: 'Uygun değil', reasons: ['Makine tipi farklı'], overlapDays: 0, capacity: null }
  }
  const reasons: string[] = [`Makine tipi uyuyor (${job.job_type})`]
  let score = 40

  const start = listing.start_date > now ? listing.start_date : now
  const end = listing.end_date < job.deadline ? listing.end_date : job.deadline
  const overlapDays = Math.max(0, diffDays(start, end) + 1)
  if (overlapDays > 0) {
    score += 30
    reasons.push(`Teslimden önce ${overlapDays} gün boş`)
  } else {
    reasons.push('Boş günleri teslim tarihine uymuyor')
  }

  let capacity: number | null = null
  if (listing.daily_capacity) {
    capacity = listing.daily_capacity * overlapDays
    if (capacity >= job.quantity) {
      score += 20
      reasons.push(`Kapasite yeterli (${n0(capacity)} ≥ ${n0(job.quantity)} adet)`)
    } else if (capacity > 0) {
      score += Math.round((20 * capacity) / job.quantity)
      reasons.push(`Kapasite kısmen yetiyor (${n0(capacity)} / ${n0(job.quantity)} adet)`)
    } else {
      reasons.push('Bu tarihlerde kapasite yok')
    }
  } else {
    score += 10
    reasons.push('Günlük kapasite belirtilmemiş')
  }

  const rating = provider?.rating ?? 4
  score += Math.round(Math.max(0, Math.min(1, (rating - 3) / 2)) * 10)
  reasons.push(`Teslim puanı ${rating.toLocaleString('tr-TR')}`)

  if (overlapDays === 0) score = Math.min(score, 45)
  // Kapasite yetmiyorsa "Çok uygun" sayılmaz
  if (capacity !== null && capacity < job.quantity) score = Math.min(score, 75)
  return { score, label: fitLabel(score), reasons, overlapDays, capacity }
}

export type ListingMatch = { listing: Listing; provider: Workshop | undefined; fit: Fit }

/** Bir iş için diğer atölyelerin aktif ilanları, puana göre sıralı. */
export function matchesForJob(s: State, job: Job): ListingMatch[] {
  return s.listings
    .filter((l) => l.status === 'aktif' && l.workshop_id !== job.workshop_id && l.end_date >= today())
    .map((l) => {
      const provider = s.byId.get(l.workshop_id)
      return { listing: l, provider, fit: scoreListingForJob(job, l, provider) }
    })
    .filter((m) => m.fit.score > 0)
    .sort((a, b) => b.fit.score - a.fit.score)
}

/** Bir atölye bu işe ne kadar uygun? En iyi ilanı; ilan yoksa makinesi var mı. */
export function workshopFitForJob(s: State, wsId: string, job: Job): Fit & { listing?: Listing } {
  if (job.workshop_id === wsId) {
    return { score: 0, label: 'Uygun değil', reasons: ['Sizin işiniz'], overlapDays: 0, capacity: null }
  }
  const ws = s.byId.get(wsId)
  let best: (Fit & { listing?: Listing }) | null = null
  for (const l of s.listings) {
    if (l.workshop_id !== wsId || l.status !== 'aktif') continue
    const f = scoreListingForJob(job, l, ws)
    if (!best || f.score > best.score) best = { ...f, listing: l }
  }
  if (best && best.score > 0) return best

  const machine = s.machines.find((m) => m.workshop_id === wsId && m.type === job.job_type)
  if (machine) {
    return {
      score: 35,
      label: 'Kısmen uygun',
      reasons: [`${job.job_type} makineniz var`, 'Bu tarihler için boş kapasite ilanınız yok'],
      overlapDays: 0,
      capacity: null,
    }
  }
  return { score: 0, label: 'Uygun değil', reasons: [`${job.job_type} makineniz yok`], overlapDays: 0, capacity: null }
}

export type Pair = {
  kind: 'talebime-ilan' | 'ilanima-is'
  job: Job
  listing: Listing
  fit: Fit
}

/** Panelde gösterilecek aday eşleşmeler (iki yönlü). */
export function candidatePairs(s: State, wsId: string, limit = 5): Pair[] {
  const pairs: Pair[] = []
  const openJobs = s.jobs.filter((j) => j.status === 'acik' || j.status === 'teklif')

  for (const job of openJobs.filter((j) => j.workshop_id === wsId)) {
    for (const m of matchesForJob(s, job).slice(0, 3)) {
      if (m.fit.score >= 55) pairs.push({ kind: 'talebime-ilan', job, listing: m.listing, fit: m.fit })
    }
  }
  const myListings = s.listings.filter((l) => l.workshop_id === wsId && l.status === 'aktif')
  const ws = s.byId.get(wsId)
  for (const job of openJobs.filter((j) => j.workshop_id !== wsId)) {
    const already = s.offers.some((o) => o.job_id === job.id && o.provider_id === wsId && o.status !== 'red')
    if (already) continue
    for (const l of myListings) {
      const fit = scoreListingForJob(job, l, ws)
      if (fit.score >= 55) pairs.push({ kind: 'ilanima-is', job, listing: l, fit })
    }
  }
  return pairs.sort((a, b) => b.fit.score - a.fit.score).slice(0, limit)
}
