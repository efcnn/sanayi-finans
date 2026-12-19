// Tarihler 'YYYY-MM-DD' metni olarak tutulur, İstanbul saatine göre.

const TZ = 'Europe/Istanbul'

export function today(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
}

function toUTC(d: string): Date {
  const [y, m, day] = d.slice(0, 10).split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, day))
}

function fromUTC(d: Date): string {
  return d.toISOString().slice(0, 10)
}

export function addDays(d: string, n: number): string {
  const x = toUTC(d)
  x.setUTCDate(x.getUTCDate() + n)
  return fromUTC(x)
}

/** b - a, gün olarak */
export function diffDays(a: string, b: string): number {
  return Math.round((toUTC(b).getTime() - toUTC(a).getTime()) / 86_400_000)
}

/** 0 = Pazar ... 6 = Cumartesi */
export function weekday(d: string): number {
  return toUTC(d).getUTCDay()
}

export const WEEKDAYS_TR = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi']
const MONTHS_TR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara']

/** Bugünden sonraki (bugün dahil değil) ilk verilen gün. */
export function nextWeekday(from: string, wd: number, includeToday = false): string {
  for (let i = includeToday ? 0 : 1; i <= 7; i++) {
    const d = addDays(from, i)
    if (weekday(d) === wd) return d
  }
  return from
}

export function fmtDate(d: string | null | undefined): string {
  if (!d) return '-'
  const x = toUTC(d)
  return `${x.getUTCDate()} ${MONTHS_TR[x.getUTCMonth()]} ${WEEKDAYS_TR[x.getUTCDay()]}`
}

export function fmtDateShort(d: string | null | undefined): string {
  if (!d) return '-'
  const x = toUTC(d)
  return `${x.getUTCDate()} ${MONTHS_TR[x.getUTCMonth()]}`
}

export function fmtRange(a: string, b: string): string {
  return a === b ? fmtDate(a) : `${fmtDate(a)} – ${fmtDate(b)}`
}

/** timestamptz -> İstanbul tarihi */
export function tsToDate(ts: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ts))
}

export function relativeDay(d: string): string {
  const n = diffDays(today(), d)
  if (n === 0) return 'bugün'
  if (n === 1) return 'yarın'
  if (n === -1) return 'dün'
  if (n > 0) return `${n} gün sonra`
  return `${-n} gün önce`
}
