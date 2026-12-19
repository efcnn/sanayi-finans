const nf0 = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 })
const nf2 = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })

export function n0(v: number): string {
  return nf0.format(Math.round(v))
}

export function tl(v: number): string {
  return `${nf2.format(round2(v))} TL`
}

export function kredi(v: number): string {
  return `${nf2.format(round2(v))} kredi`
}

export function pct(v: number, digits = 0): string {
  return `%${v.toLocaleString('tr-TR', { maximumFractionDigits: digits, minimumFractionDigits: digits })}`
}

export function round2(v: number): number {
  return Math.round(v * 100) / 100
}
