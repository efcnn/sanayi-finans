// Doğal dil mesajını ilan / talep alanlarına çevirir.
// Önce Gemini denenir; yanıt yoksa ya da eksikse bu kural tabanlı ayrıştırıcı devreye girer.

import { MACHINE_TYPES, type MachineType } from './config'
import { addDays, fmtDate, fmtRange, nextWeekday, today, WEEKDAYS_TR } from './dates'
import { n0, tl } from './format'

export type Parsed = {
  kind: 'ilan' | 'talep' | 'belirsiz'
  machine_type: MachineType | null
  start_date: string | null
  end_date: string | null
  deadline: string | null
  daily_capacity: number | null
  quantity: number | null
  unit_price: number | null
  total_amount: number | null
  credit_ratio: number | null
  title: string | null
  description: string
  missing: string[]
  source: 'ai' | 'kural'
  reply: string
}

const TYPE_KEYWORDS: [MachineType, RegExp][] = [
  ['Overlok', /overlo[kc]/],
  ['Reçme', /reçme|recme/],
  ['Nakış', /nakı[şs]|nakis|işleme/],
  ['Baskı', /baskı|baski|serigrafi|transfer|dijital/],
  ['Ütü-paket', /ütü|utu|paket/],
  ['Örme', /örme|orme|triko/],
  ['Kesim', /kesim|pastal|kesimhane/],
  ['Düz dikiş', /dikim|dikiş|dikis|diki|dikme/],
]

const PRODUCTS = ['tişört', 'tisort', 'sweatshirt', 'pantolon', 'gömlek', 'elbise', 'eşofman', 'hırka', 'etek', 'mont', 'önlük', 'polo', 'body', 'şort', 'atlet', 'sweat', 'kazak', 'ceket', 'yelek', 'iç giyim']

const TYPE_NOUN: Record<MachineType, string> = {
  Kesim: 'kesimi',
  'Düz dikiş': 'dikimi',
  Overlok: 'overloğu',
  Reçme: 'reçmesi',
  Nakış: 'nakışı',
  Baskı: 'baskısı',
  'Ütü-paket': 'ütü-paketi',
  Örme: 'örmesi',
}

const NUM = String.raw`(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?`

function toNum(intPart: string, frac?: string): number {
  return Number(intPart.replace(/\./g, '') + (frac ? '.' + frac : ''))
}

function findDates(text: string, base: string): string[] {
  const t = text.toLocaleLowerCase('tr-TR')
  const found: { idx: number; date: string }[] = []
  const words: [RegExp, number][] = [
    [/pazartesi/g, 1],
    [/salı|sali/g, 2],
    [/çarşamba|carsamba/g, 3],
    [/perşembe|persembe/g, 4],
    [/cumartesi/g, 6],
    [/cuma(?!rtesi)/g, 5],
    [/pazar(?!tesi)/g, 0],
  ]
  for (const [re, wd] of words) {
    for (const m of t.matchAll(re)) found.push({ idx: m.index ?? 0, date: nextWeekday(base, wd) })
  }
  for (const m of t.matchAll(/bugün|bugun/g)) found.push({ idx: m.index ?? 0, date: base })
  for (const m of t.matchAll(/yarın|yarin/g)) found.push({ idx: m.index ?? 0, date: addDays(base, 1) })
  for (const m of t.matchAll(/(\d+)\s*gün\s*(sonra|içinde|icinde)/g)) found.push({ idx: m.index ?? 0, date: addDays(base, Number(m[1])) })
  for (const m of t.matchAll(/haftaya/g)) found.push({ idx: m.index ?? 0, date: addDays(base, 7) })
  // 24.12 veya 24/12
  for (const m of t.matchAll(/\b(\d{1,2})[./](\d{1,2})\b(?![./]\d)/g)) {
    const d = Number(m[1])
    const mo = Number(m[2])
    if (d >= 1 && d <= 31 && mo >= 1 && mo <= 12) {
      let y = Number(base.slice(0, 4))
      let s = `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      if (s < base) {
        y += 1
        s = `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      }
      found.push({ idx: m.index ?? 0, date: s })
    }
  }
  return found.sort((a, b) => a.idx - b.idx).map((f) => f.date)
}

export function ruleParse(text: string, base = today()): Parsed {
  const t = text.toLocaleLowerCase('tr-TR')

  let machine_type: MachineType | null = null
  for (const [type, re] of TYPE_KEYWORDS) {
    if (re.test(t)) {
      machine_type = type
      break
    }
  }

  const talepScore = (t.match(/lazım|lazim|gerek|arıyorum|ariyorum|yaptır|yaptir|ihtiya|kim yapar|sipariş|siparis|yetiş|yetis/g) ?? []).length
  const ilanScore = (t.match(/boş|bos |boşta|müsait|musait|çıkarırım|cikaririm|yapabilirim|alabilirim|kapasitem|atıl|atil|bekliyor/g) ?? []).length
  const kind: Parsed['kind'] = talepScore > ilanScore ? 'talep' : ilanScore > 0 ? 'ilan' : talepScore > 0 ? 'talep' : 'belirsiz'

  let daily_capacity: number | null = null
  const daily = t.match(new RegExp(String.raw`(?:günde|gunde|günlük|gunluk)\s*` + NUM)) ?? t.match(new RegExp(NUM + String.raw`\s*(?:adet)?\s*/\s*gün`))
  if (daily) daily_capacity = toNum(daily[1], daily[2])

  let quantity: number | null = null
  for (const m of t.matchAll(new RegExp(NUM + String.raw`\s*(?:adet|parça|parca|tane)`, 'g'))) {
    const v = toNum(m[1], m[2])
    if (v !== daily_capacity) {
      quantity = v
      break
    }
  }

  let unit_price: number | null = null
  const up =
    t.match(new RegExp(String.raw`(?:adet başı|adet basi|adeti|tanesi|birim fiyat[ıi]?)\s*` + NUM)) ??
    t.match(new RegExp(NUM + String.raw`\s*(?:tl|lira|₺)\s*(?:/\s*adet|adet başı|'?den)`))
  if (up) unit_price = toNum(up[1], up[2])

  let total_amount: number | null = null
  const tot = t.match(new RegExp(String.raw`(?:toplam|bütçe|butce|tutar)\s*` + NUM))
  if (tot) total_amount = toNum(tot[1], tot[2])
  if (!total_amount && !unit_price) {
    const anyTl = t.match(new RegExp(NUM + String.raw`\s*(?:tl|lira|₺)`))
    if (anyTl) {
      const v = toNum(anyTl[1], anyTl[2])
      if (v >= 1000) total_amount = v
      else unit_price = v
    }
  }

  let credit_ratio: number | null = null
  const cr = t.match(/%\s*(\d{2,3})\s*(?:kredi|krediyle)/) ?? t.match(/(\d{2,3})\s*%?\s*kredi/)
  if (cr) credit_ratio = Math.min(100, Math.max(30, Number(cr[1])))

  const dates = findDates(text, base)
  let start_date: string | null = null
  let end_date: string | null = null
  let deadline: string | null = null
  if (kind === 'talep') {
    deadline = dates.length ? dates[dates.length - 1] : null
  } else {
    start_date = dates[0] ?? null
    end_date = dates.length > 1 ? dates[dates.length - 1] : start_date
    if (start_date && end_date && end_date < start_date) [start_date, end_date] = [end_date, start_date]
  }

  const product = PRODUCTS.find((p) => t.includes(p)) ?? null
  const title =
    kind === 'talep' && machine_type
      ? `${quantity ? n0(quantity) + ' adet ' : ''}${product ? product + ' ' : ''}${TYPE_NOUN[machine_type]}`.trim()
      : null

  return finalize({
    kind,
    machine_type,
    start_date,
    end_date,
    deadline,
    daily_capacity,
    quantity,
    unit_price,
    total_amount,
    credit_ratio,
    title: title ? title.charAt(0).toLocaleUpperCase('tr-TR') + title.slice(1) : null,
    description: text.trim(),
    missing: [],
    source: 'kural',
    reply: '',
  })
}

/** Eksik alanları belirle, toplamı hesapla ve yanıt cümlesini kur. */
export function finalize(p: Parsed): Parsed {
  if (p.kind === 'talep' && !p.total_amount && p.unit_price && p.quantity) p.total_amount = Math.round(p.unit_price * p.quantity * 100) / 100
  if (p.kind === 'talep' && !p.unit_price && p.total_amount && p.quantity) p.unit_price = Math.round((p.total_amount / p.quantity) * 100) / 100

  const missing: string[] = []
  if (!p.machine_type) missing.push('makine tipi')
  if (p.kind === 'ilan') {
    if (!p.start_date) missing.push('boş tarih')
    if (!p.daily_capacity) missing.push('günlük kapasite')
  } else if (p.kind === 'talep') {
    if (!p.quantity) missing.push('adet')
    if (!p.deadline) missing.push('teslim tarihi')
    if (!p.total_amount) missing.push('fiyat')
  }
  p.missing = missing

  if (p.kind === 'ilan') {
    const parts = [
      p.machine_type ? `${p.machine_type} kapasiten` : 'Kapasiten',
      p.start_date && p.end_date ? `${fmtRange(p.start_date, p.end_date)} boş` : 'boş',
    ]
    p.reply = `Anladım: ${parts.join(' ')}${p.daily_capacity ? `, günde ${n0(p.daily_capacity)} adet` : ''}${p.unit_price ? `, adet başı ${tl(p.unit_price)}` : ''}. Boş kapasite ilanı olarak yayınlayayım mı?`
  } else if (p.kind === 'talep') {
    p.reply = `Anladım: ${p.title ?? 'bir iş'} lazım${p.deadline ? `, teslim ${fmtDate(p.deadline)}` : ''}${p.total_amount ? `, toplam ${tl(p.total_amount)}` : ''}. Talep olarak yayınlayıp uygun atölyeleri bulayım mı?`
  } else {
    p.reply = 'Boş makineni mi ilan etmek istiyorsun, yoksa yaptırmak istediğin bir iş mi var? Örneğin: "Cuma dikim hattım boş, günde 800 adet çıkarırım."'
  }
  if (missing.length && p.kind !== 'belirsiz') p.reply += ` Eksik: ${missing.join(', ')}; kartta düzeltebilirsin.`
  return p
}

type AiOut = Partial<{
  tur: string
  makine_tipi: string
  baslangic: string
  bitis: string
  teslim: string
  gunluk_kapasite: number
  adet: number
  birim_fiyat: number
  toplam_tutar: number
  kredi_orani: number
  baslik: string
}>

export function buildParsePrompt(text: string, base: string): string {
  const wd = WEEKDAYS_TR[new Date(base + 'T00:00:00Z').getUTCDay()]
  return `Sen bir tekstil fason platformunun asistanısın. Bugün ${base} (${wd}).
Atölyenin mesajını oku ve SADECE şu JSON'u döndür:
{"tur":"ilan|talep|belirsiz","makine_tipi":"${MACHINE_TYPES.join('|')}|null","baslangic":"YYYY-MM-DD|null","bitis":"YYYY-MM-DD|null","teslim":"YYYY-MM-DD|null","gunluk_kapasite":number|null,"adet":number|null,"birim_fiyat":number|null,"toplam_tutar":number|null,"kredi_orani":number|null,"baslik":"string|null"}
Kurallar:
- "ilan": atölyenin makinesi/hattı boş, kapasite sunuyor. "talep": yaptırmak istediği bir iş var, kapasite arıyor.
- Gün adları (cuma, perşembe...) bugünden sonraki ilk o güne çevrilir. "cumaya" teslim tarihidir.
- İlan için baslangic/bitis doldur; talep için teslim doldur.
- "dikim/dikiş" = "Düz dikiş". makine_tipi listede yoksa null.
- baslik sadece talep için kısa bir iş adı, örn. "500 adet tişört dikimi".
- Bilmediğin alanı null bırak, uydurma.
Mesaj: """${text.replace(/"""/g, '"')}"""`
}

const isDate = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)
const isPos = (v: unknown): v is number => typeof v === 'number' && isFinite(v) && v > 0

/** Gemini çıktısını kural tabanlı sonuçla birleştirir: geçerli AI alanı önceliklidir. */
export function mergeAi(rule: Parsed, ai: AiOut | null): Parsed {
  if (!ai) return rule
  const p: Parsed = { ...rule, source: 'ai' }
  if (ai.tur === 'ilan' || ai.tur === 'talep') p.kind = ai.tur
  if (ai.makine_tipi && (MACHINE_TYPES as readonly string[]).includes(ai.makine_tipi)) p.machine_type = ai.makine_tipi as MachineType
  if (isDate(ai.baslangic)) p.start_date = ai.baslangic
  if (isDate(ai.bitis)) p.end_date = ai.bitis
  if (isDate(ai.teslim)) p.deadline = ai.teslim
  if (isPos(ai.gunluk_kapasite)) p.daily_capacity = ai.gunluk_kapasite
  if (isPos(ai.adet)) p.quantity = ai.adet
  if (isPos(ai.birim_fiyat)) p.unit_price = ai.birim_fiyat
  if (isPos(ai.toplam_tutar)) p.total_amount = ai.toplam_tutar
  if (isPos(ai.kredi_orani)) p.credit_ratio = Math.min(100, Math.max(30, ai.kredi_orani))
  if (typeof ai.baslik === 'string' && ai.baslik.trim()) p.title = ai.baslik.trim()
  if (p.kind === 'ilan' && p.start_date && !p.end_date) p.end_date = p.start_date
  if (p.kind === 'ilan' && p.start_date && p.end_date && p.end_date < p.start_date) p.end_date = p.start_date
  return finalize(p)
}
