// Yapay zekâ önerileri: eşleşme gerekçeleri ve harcama önerisi.
// Tamamen yerel çalışır: aday listesi kural tabanlı puanlamadan, gerekçeler şablon cümlelerden gelir.

import { RULES } from './config'
import { accountOf } from './credit'
import { fmtDate, fmtRange, today } from './dates'
import { kredi } from './format'
import { candidatePairs, type Pair } from './matching'
import { wsName, type State } from './state'
import type { Listing } from './types'

export type MatchSuggestion = {
  kind: Pair['kind']
  jobId: string
  jobTitle: string
  listingId: string
  counterparty: string
  score: number
  label: string
  reason: string
  source: 'ai' | 'kural'
}

function templateReason(s: State, p: Pair): string {
  if (p.kind === 'talebime-ilan') {
    return `${wsName(s, p.listing.workshop_id)} ${fmtRange(p.listing.start_date, p.listing.end_date)} boş; ${p.fit.reasons.slice(1, 3).join(', ').toLocaleLowerCase('tr-TR')}.`
  }
  return `${wsName(s, p.job.workshop_id)} ${fmtDate(p.job.deadline)} teslimli "${p.job.title}" arıyor; ${p.listing.machine_type} ilanınla örtüşüyor (${p.fit.reasons.slice(1, 3).join(', ').toLocaleLowerCase('tr-TR')}).`
}

export async function matchSuggestions(s: State, wsId: string): Promise<MatchSuggestion[]> {
  const pairs = candidatePairs(s, wsId, 4)
  if (!pairs.length) return []
  const base: MatchSuggestion[] = pairs.map((p) => ({
    kind: p.kind,
    jobId: p.job.id,
    jobTitle: p.job.title,
    listingId: p.listing.id,
    counterparty: wsName(s, p.kind === 'talebime-ilan' ? p.listing.workshop_id : p.job.workshop_id),
    score: p.fit.score,
    label: p.fit.label,
    reason: templateReason(s, p),
    source: 'kural',
  }))

  return base
}

export type SpendSuggestion = {
  balance: number
  nearCap: boolean
  message: string
  source: 'ai' | 'kural'
  listings: { id: string; workshop: string; machine_type: string; range: string; capacity: number | null; ratio: number; unit_price: number | null }[]
}

export async function spendSuggestion(s: State, wsId: string): Promise<SpendSuggestion | null> {
  const acc = accountOf(wsId, s.ledger, s.jobs)
  if (acc.balance < RULES.spendSuggestThreshold) return null
  const now = today()
  // Öncelik: daha önce satın aldığı hizmet tipi, kendinde olmayan makine tipi, yüksek kredi kabulü, yakın tarih
  const boughtTypes = new Set(s.jobs.filter((j) => j.workshop_id === wsId && j.status === 'onaylandi').map((j) => j.job_type))
  const ownTypes = new Set(s.machines.filter((m) => m.workshop_id === wsId).map((m) => m.type))
  const rank = (l: Listing) => (boughtTypes.has(l.machine_type) ? 2 : 0) + (ownTypes.has(l.machine_type) ? 0 : 1)
  const options: Listing[] = s.listings
    .filter((l) => l.status === 'aktif' && l.workshop_id !== wsId && l.end_date >= now)
    .sort((a, b) => rank(b) - rank(a) || b.credit_ratio - a.credit_ratio || a.start_date.localeCompare(b.start_date))
    .slice(0, 3)
  if (!options.length) return null

  const listings = options.map((l) => ({
    id: l.id,
    workshop: wsName(s, l.workshop_id),
    machine_type: l.machine_type,
    range: fmtRange(l.start_date, l.end_date),
    capacity: l.daily_capacity,
    ratio: l.credit_ratio,
    unit_price: l.unit_price,
  }))
  const first = listings[0]
  const message = `Bakiyende ${kredi(acc.balance)} birikti. ${first.workshop}: ${first.machine_type.toLocaleLowerCase('tr-TR')} kapasitesi ${first.range} boş ve %${first.ratio} kredi kabul ediyor. Kazandığın krediyi orada harcayabilirsin.`
  const source: 'ai' | 'kural' = 'kural'

  return { balance: acc.balance, nearCap: acc.nearCap, message, source, listings }
}
