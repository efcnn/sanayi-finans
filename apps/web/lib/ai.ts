// Yapay zekâ önerileri: eşleşme gerekçeleri ve harcama önerisi.
// Aday listesi kural tabanlı puanlamadan gelir; Gemini yalnızca sıralar ve açıklar.
// Gemini yanıt vermezse şablon cümleler kullanılır, demo yine çalışır.

import { RULES } from './config'
import { accountOf } from './credit'
import { db } from './db'
import { fmtDate, fmtRange, today } from './dates'
import { kredi, n0, tl } from './format'
import { geminiJSON } from './gemini'
import { candidatePairs, type Pair } from './matching'
import { wsName, type State } from './state'
import type { Listing } from './types'

const CACHE_MINUTES = 30

async function cached<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const { data } = await db().from('ai_cache').select('value, created_at').eq('key', key).maybeSingle()
  if (data && Date.now() - new Date(data.created_at).getTime() < CACHE_MINUTES * 60_000) return data.value as T
  const value = await fn()
  // Başarısız AI yanıtı saklanmaz; bir sonraki çağrı yeniden dener
  if (value !== null) await db().from('ai_cache').upsert({ key, value, created_at: new Date().toISOString() })
  return value
}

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

  const key = `match:${wsId}:${today()}:${pairs.map((p) => p.job.id.slice(0, 8) + p.listing.id.slice(0, 8) + p.job.status).join(',')}`
  const reasons = await cached(key, async () => {
    const lines = pairs.map((p, i) => {
      const who = p.kind === 'talebime-ilan' ? `Senin talebin "${p.job.title}" (${n0(p.job.quantity)} adet, teslim ${p.job.deadline}) ↔ ${wsName(s, p.listing.workshop_id)} ilanı: ${p.listing.machine_type}, ${p.listing.start_date}..${p.listing.end_date}, günde ${p.listing.daily_capacity ?? '?'} adet, kredi kabul %${p.listing.credit_ratio}` : `Senin ${p.listing.machine_type} ilanın (${p.listing.start_date}..${p.listing.end_date}, günde ${p.listing.daily_capacity ?? '?'} adet) ↔ ${wsName(s, p.job.workshop_id)} talebi "${p.job.title}" (${n0(p.job.quantity)} adet, teslim ${p.job.deadline}, ${tl(p.job.total_amount)})`
      return `${i + 1}. ${who}. Kural puanı ${p.fit.score}/100. Gerekçeler: ${p.fit.reasons.join('; ')}`
    })
    const out = await geminiJSON<{ oneriler: { no: number; gerekce: string }[] }>(
      `Tekstil atölyeleri arasında boş makine kapasitesi eşleştiren bir platformun asistanısın. Bugün ${today()}.
${wsName(s, wsId)} atölyesine aşağıdaki eşleşmeleri öneriyorsun. Her biri için atölye sahibine hitaben tek cümlelik, somut, Türkçe bir gerekçe yaz (tarih, adet, kapasite gibi rakamları kullan; 25 kelimeyi geçme).
${lines.join('\n')}
Yanıt: {"oneriler":[{"no":1,"gerekce":"..."}]}`,
    )
    return out?.oneriler ?? null
  })

  if (reasons) {
    for (const r of reasons) {
      const b = base[r.no - 1]
      if (b && typeof r.gerekce === 'string' && r.gerekce.trim()) {
        b.reason = r.gerekce.trim()
        b.source = 'ai'
      }
    }
  }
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
  let message = `Bakiyende ${kredi(acc.balance)} birikti. ${first.workshop}: ${first.machine_type.toLocaleLowerCase('tr-TR')} kapasitesi ${first.range} boş ve %${first.ratio} kredi kabul ediyor. Kazandığın krediyi orada harcayabilirsin.`
  let source: 'ai' | 'kural' = 'kural'

  const key = `spend:${wsId}:${Math.round(acc.balance)}:${options.map((o) => o.id.slice(0, 8)).join(',')}`
  const ai = await cached(key, async () => {
    const out = await geminiJSON<{ mesaj: string }>(
      `Tekstil atölyeleri arasında kredi takası platformunun asistanısın. ${wsName(s, wsId)} atölyesinin bakiyesi ${Math.round(acc.balance)} kredi (artı bakiye tavanı ${RULES.positiveCap}). Kredi birikirse ölü kalır; harcaması gerekiyor.
Boş kapasite seçenekleri:
${listings.map((l, i) => `${i + 1}. ${l.workshop}: ${l.machine_type}, ${l.range}, günde ${l.capacity ?? '?'} adet, kredi kabul %${l.ratio}`).join('\n')}
Atölye sahibine hitaben, en uygun seçeneği öne çıkaran tek-iki cümlelik samimi bir Türkçe harcama önerisi yaz (en fazla 35 kelime). Yanıt: {"mesaj":"..."}`,
    )
    return out?.mesaj ?? null
  })
  if (ai) {
    message = ai
    source = 'ai'
  }
  return { balance: acc.balance, nearCap: acc.nearCap, message, source, listings }
}
