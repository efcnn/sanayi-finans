import { cache } from 'react'
import { db, num, numOrNull } from './db'
import type { Job, LedgerEntry, Listing, Machine, Offer, Workshop } from './types'

export type State = {
  workshops: Workshop[]
  machines: Machine[]
  listings: Listing[]
  jobs: Job[]
  offers: Offer[]
  ledger: LedgerEntry[]
  byId: Map<string, Workshop>
}

async function all<T>(table: string, order = 'created_at'): Promise<T[]> {
  const { data, error } = await db().from(table).select('*').order(order, { ascending: true })
  if (error) throw new Error(`${table}: ${error.message}`)
  return (data ?? []) as T[]
}

/** Demo verisi küçük olduğu için her sayfa tüm durumu tek seferde okur ve hesaplar. */
export const loadState = cache(async function loadState(): Promise<State> {
  const [workshops, machines, listings, jobs, offers, ledger] = await Promise.all([
    all<Workshop>('workshops'),
    all<Machine>('machines'),
    all<Listing>('listings'),
    all<Job>('jobs'),
    all<Offer>('offers'),
    all<LedgerEntry>('ledger_entries'),
  ])
  for (const w of workshops) w.rating = num(w.rating)
  for (const m of machines) {
    m.quantity = numOrNull(m.quantity)
    m.daily_capacity = numOrNull(m.daily_capacity)
  }
  for (const l of listings) {
    l.daily_capacity = numOrNull(l.daily_capacity)
    l.unit_price = numOrNull(l.unit_price)
    l.credit_ratio = num(l.credit_ratio)
  }
  for (const j of jobs) {
    j.quantity = num(j.quantity)
    j.unit_price = numOrNull(j.unit_price)
    j.total_amount = num(j.total_amount)
    j.credit_ratio = numOrNull(j.credit_ratio)
  }
  for (const o of offers) o.credit_ratio = num(o.credit_ratio)
  for (const e of ledger) {
    e.credit_amount = num(e.credit_amount)
    e.cash_amount = num(e.cash_amount)
  }
  return { workshops, machines, listings, jobs, offers, ledger, byId: new Map(workshops.map((w) => [w.id, w])) }
})

export function wsName(s: State, id: string | null | undefined): string {
  if (!id) return 'Platform'
  return s.byId.get(id)?.name ?? 'Bilinmeyen atölye'
}
