import { settlement, poolBalance } from './credit'
import { diffDays, tsToDate } from './dates'
import { round2 } from './format'
import type { State } from './state'

export function computeKpis(s: State) {
  const jobs = s.jobs.filter((j) => j.status !== 'iptal')
  const matched = jobs.filter((j) => ['kabul', 'teslim', 'onaylandi'].includes(j.status))
  const approved = jobs.filter((j) => j.status === 'onaylandi')

  // 1. Eşleşme oranı
  const matchRate = jobs.length ? (matched.length / jobs.length) * 100 : 0

  // 2. Kredi devir süresi: her harcamada, harcayanın en son kredi kazandığı günden bu yana geçen gün
  const hizmet = s.ledger.filter((e) => e.kind === 'hizmet' && e.credit_amount > 0).sort((a, b) => a.created_at.localeCompare(b.created_at))
  const lastEarn = new Map<string, string>()
  const gaps: number[] = []
  for (const e of hizmet) {
    const d = tsToDate(e.created_at)
    if (e.from_workshop && lastEarn.has(e.from_workshop)) gaps.push(diffDays(lastEarn.get(e.from_workshop)!, d))
    if (e.to_workshop) lastEarn.set(e.to_workshop, d)
  }
  const turnoverDays = gaps.length ? gaps.reduce((a, b) => a + b, 0) / gaps.length : 0

  // 3. Değerlendirilen atıl kapasite (TL): boş makinelerde üretilen işin değeri
  const idleValue = approved.reduce((sum, j) => sum + j.total_amount, 0)

  // 4. Kaçınılan finansman maliyeti: kredili kısmı 90 gün bankadan finanse etmek - ödenen alıcı komisyonu
  let avoided = 0
  let creditVolume = 0
  for (const j of approved) {
    const st = settlement(j.total_amount, j.credit_ratio ?? 100)
    avoided += st.bankFinanceCost - st.buyerCommission
    creditVolume += st.credit
  }

  // 5. Temerrüt oranı: ödenmeyen kredi / toplam kredili hacim
  const defaulted = s.ledger.filter((e) => e.kind === 'temerrut').reduce((a, e) => a + e.credit_amount, 0)
  const defaultRate = creditVolume ? (defaulted / creditVolume) * 100 : 0

  const commission = s.ledger.filter((e) => e.kind === 'komisyon').reduce((a, e) => a + e.cash_amount, 0)

  return {
    matchRate,
    matchedCount: matched.length,
    jobCount: jobs.length,
    turnoverDays,
    idleValue: round2(idleValue),
    avoided: round2(avoided),
    defaultRate,
    defaulted,
    creditVolume: round2(creditVolume),
    pool: poolBalance(s.ledger),
    commission: round2(commission),
    approvedCount: approved.length,
    activeListings: s.listings.filter((l) => l.status === 'aktif').length,
    openJobs: s.jobs.filter((j) => j.status === 'acik' || j.status === 'teklif').length,
  }
}
