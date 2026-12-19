import { RULES } from './config'
import { addDays, today, tsToDate } from './dates'
import { round2 } from './format'
import type { Job, LedgerEntry } from './types'

/** Bir işin teslim onayında doğan tüm tutarlar. total = KDV hariç hizmet bedeli (matrah). */
export function settlement(total: number, creditRatio: number) {
  const r = Math.min(RULES.maxCreditRatio, Math.max(RULES.minCreditRatio, creditRatio)) / 100
  const matrah = round2(total)
  const credit = round2(matrah * r)
  const tlPart = round2(matrah - credit)
  const kdv = round2(matrah * RULES.kdvRate)
  const tevkifat = round2(kdv * RULES.tevkifatRatio)
  const sellerKdv = round2(kdv - tevkifat)
  const buyerCommission = round2(credit * RULES.buyerCommissionRate)
  const sellerCommission = round2(credit * RULES.sellerCommissionRate)
  const pool = round2(credit * RULES.poolRate)
  const platformNet = round2(buyerCommission + sellerCommission - pool)
  // Faturada satıcıya ödenecek toplam (tevkifat düşülmüş)
  const invoicePayable = round2(matrah + sellerKdv)

  return {
    ratio: Math.round(r * 100),
    matrah,
    credit,
    tlPart,
    kdv,
    tevkifat,
    sellerKdv,
    invoicePayable,
    buyerCommission,
    sellerCommission,
    pool,
    platformNet,
    buyer: {
      creditOut: credit,
      cashToSellerToday: round2(tlPart + sellerKdv),
      commissionCash: buyerCommission,
      cashTodayTotal: round2(tlPart + sellerKdv + buyerCommission),
      tevkifatToState: tevkifat,
      deductibleKdv: kdv,
    },
    seller: {
      creditIn: credit,
      cashFromBuyer: round2(tlPart + sellerKdv),
      commissionCash: sellerCommission,
      kdvToState: sellerKdv,
      // KDV devlete gittikten ve komisyon ödendikten sonra kalan nakit
      netCash: round2(tlPart - sellerCommission),
    },
    // Aynı işi 90 gün banka kredisiyle finanse etmenin maliyeti
    bankFinanceCost: round2(credit * RULES.financeAnnualRate * (RULES.financeDays / 365)),
  }
}

export type Settlement = ReturnType<typeof settlement>

export function balanceOf(wsId: string, ledger: LedgerEntry[]): number {
  let b = 0
  for (const e of ledger) {
    if (e.kind !== 'hizmet' && e.kind !== 'temerrut') continue
    if (e.to_workshop === wsId) b += e.credit_amount
    if (e.from_workshop === wsId) b -= e.credit_amount
  }
  return round2(b)
}

export type Account = {
  balance: number
  provided90: number
  limit: number
  limitFromHistory: number
  available: number
  positiveCap: number
  capUsage: number
  nearCap: boolean
  isNew: boolean
}

export function accountOf(wsId: string, ledger: LedgerEntry[], jobs: Job[]): Account {
  const balance = balanceOf(wsId, ledger)
  const since = addDays(today(), -RULES.limitWindowDays)
  const provided90 = round2(
    jobs
      .filter((j) => j.provider_id === wsId && j.status === 'onaylandi' && j.approved_at && tsToDate(j.approved_at) >= since)
      .reduce((s, j) => s + j.total_amount, 0),
  )
  const limitFromHistory = round2(provided90 * RULES.limitRatio)
  const limit = Math.min(limitFromHistory, RULES.negativeLimitCap)
  const capUsage = balance > 0 ? balance / RULES.positiveCap : 0
  return {
    balance,
    provided90,
    limit,
    limitFromHistory,
    available: round2(balance + limit),
    positiveCap: RULES.positiveCap,
    capUsage,
    nearCap: capUsage >= 0.8,
    isNew: provided90 === 0,
  }
}

export function poolBalance(ledger: LedgerEntry[]): number {
  let p = 0
  for (const e of ledger) {
    if (e.kind === 'teminat') p += e.cash_amount
    if (e.kind === 'temerrut') p -= e.credit_amount
  }
  return round2(p)
}
