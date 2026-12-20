// Tarayıcı içi demo veritabanı. İnternet, sunucu ya da dış servis yok: veri ilk açılışta sahte veriyle
// kurulur ve tarayıcının localStorage'ında saklanır. "Demoyu sıfırla" veriyi baştan kurar.
// Arayüz, daha önce kullanılan Supabase istemcisinin küçük bir alt kümesini taklit eder.

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>
type Result = { data: any; error: { message: string } | null }

const TABLES = ['workshops', 'machines', 'listings', 'jobs', 'offers', 'ledger_entries'] as const

/** Sütun varsayılanları (eski veritabanı şemasıyla aynı). */
const DEFAULTS: Record<string, Row> = {
  workshops: { district: null, specialty: null, rating: 4.5, is_demo: false, demo_order: null },
  machines: { quantity: null, daily_capacity: null, brand_model: null, description: null },
  listings: { machine_id: null, daily_capacity: null, unit_price: null, credit_ratio: 100, description: null, status: 'aktif' },
  jobs: { unit_price: null, description: null, status: 'acik', provider_id: null, listing_id: null, credit_ratio: null, accepted_at: null, delivered_at: null, approved_at: null },
  offers: { listing_id: null, message: null, status: 'bekliyor' },
  ledger_entries: { job_id: null, from_workshop: null, to_workshop: null, credit_amount: 0, cash_amount: 0, note: null },
}

type Store = { tables: Record<string, Row[]>; ready: Promise<unknown> | null }
const g = globalThis as unknown as { __mekikStore?: Store }
const store: Store = (g.__mekikStore ??= { tables: Object.fromEntries(TABLES.map((t) => [t, []])), ready: null })

const clone = <T,>(v: T): T => structuredClone(v)

const STORAGE_KEY = 'mekik_db_v1'
/** Veri değişince sayfalar bu olayla yeniden çizilir. */
export const CHANGE_EVENT = 'mekik:change'

function save() {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store.tables))
  } catch {
    /* depolama doluysa ya da kapalıysa veri yalnızca bellekte kalır */
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

function loadSaved(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return false
    const tables = JSON.parse(raw) as Record<string, Row[]>
    for (const t of TABLES) store.tables[t] = tables[t] ?? []
    return store.tables.workshops.length > 0
  } catch {
    return false
  }
}

function compare(a: any, b: any, key: string): number {
  if (a === b) return 0
  if (a === null || a === undefined) return 1
  if (b === null || b === undefined) return -1
  if (key.endsWith('_at')) return new Date(a).getTime() - new Date(b).getTime()
  return a < b ? -1 : 1
}

type Filter = (r: Row) => boolean

class Query implements PromiseLike<Result> {
  private filters: Filter[] = []
  private op: 'select' | 'insert' | 'update' | 'delete' | 'upsert' = 'select'
  private payload: Row[] = []
  private patch: Row = {}
  private returning = false
  private orderBy: { key: string; asc: boolean } | null = null
  private max: number | null = null
  private one: 'single' | 'maybe' | null = null

  constructor(
    private table: string,
    private internal: boolean,
  ) {}

  select(_cols?: string) {
    if (this.op !== 'select') this.returning = true
    return this
  }
  insert(rows: Row | Row[]) {
    this.op = 'insert'
    this.payload = Array.isArray(rows) ? rows : [rows]
    return this
  }
  upsert(rows: Row | Row[]) {
    this.op = 'upsert'
    this.payload = Array.isArray(rows) ? rows : [rows]
    return this
  }
  update(patch: Row) {
    this.op = 'update'
    this.patch = patch
    return this
  }
  delete() {
    this.op = 'delete'
    return this
  }
  eq(key: string, value: unknown) {
    this.filters.push((r) => r[key] === value)
    return this
  }
  in(key: string, values: unknown[]) {
    this.filters.push((r) => values.includes(r[key]))
    return this
  }
  not(key: string, op: 'is', value: null) {
    if (op === 'is' && value === null) this.filters.push((r) => r[key] !== null && r[key] !== undefined)
    return this
  }
  order(key: string, opts?: { ascending?: boolean }) {
    this.orderBy = { key, asc: opts?.ascending !== false }
    return this
  }
  limit(n: number) {
    this.max = n
    return this
  }
  single() {
    this.one = 'single'
    return this
  }
  maybeSingle() {
    this.one = 'maybe'
    return this
  }

  private rows(): Row[] {
    return store.tables[this.table] ?? (store.tables[this.table] = [])
  }

  private run(): Result {
    const all = this.rows()
    const match = (r: Row) => this.filters.every((f) => f(r))
    let out: Row[] = []

    if (this.op === 'insert' || this.op === 'upsert') {
      for (const input of this.payload) {
        const row: Row = { id: crypto.randomUUID(), created_at: new Date().toISOString(), ...DEFAULTS[this.table], ...input }
        if (this.table === 'workshops' && all.some((w) => w.vkn === row.vkn && w.id !== row.id)) {
          return { data: null, error: { message: 'Bu vergi numarası zaten kayıtlı.' } }
        }
        const i = all.findIndex((r) => r.id === row.id)
        if (i >= 0) {
          if (this.op === 'insert') return { data: null, error: { message: 'Kayıt zaten var.' } }
          all[i] = row
        } else all.push(row)
        out.push(row)
      }
    } else if (this.op === 'update') {
      for (const r of all) if (match(r)) Object.assign(r, this.patch), out.push(r)
    } else if (this.op === 'delete') {
      out = all.filter(match)
      store.tables[this.table] = all.filter((r) => !match(r))
      // Eski şemadaki ON DELETE SET NULL: silinen makineye bağlı ilanlar makinesiz kalır
      if (this.table === 'machines') {
        const gone = new Set(out.map((m) => m.id))
        for (const l of store.tables.listings) if (gone.has(l.machine_id)) l.machine_id = null
      }
    } else {
      out = all.filter(match)
      if (this.orderBy) {
        const { key, asc } = this.orderBy
        out = [...out].sort((a, b) => (asc ? 1 : -1) * compare(a[key], b[key], key))
      }
      if (this.max !== null) out = out.slice(0, this.max)
    }

    if (this.op !== 'select' && !this.internal) save()

    const wantsData = this.op === 'select' || this.returning
    if (!wantsData) return { data: null, error: null }
    const data = clone(out)
    if (this.one === 'single') return data.length === 1 ? { data: data[0], error: null } : { data: null, error: { message: 'Kayıt bulunamadı.' } }
    if (this.one === 'maybe') return { data: data[0] ?? null, error: null }
    return { data, error: null }
  }

  then<A = Result, B = never>(ok?: ((v: Result) => A | PromiseLike<A>) | null, fail?: ((e: unknown) => B | PromiseLike<B>) | null): Promise<A | B> {
    const go = async () => {
      if (!this.internal) await ensureSeeded()
      return this.run()
    }
    return go().then(ok, fail)
  }
}

export type DemoDb = { from(table: string): Query }

function client(internal: boolean): DemoDb {
  return { from: (table: string) => new Query(table, internal) }
}

/** Demo veritabanı. İlk kullanımda sahte veriyle doldurulur. */
export function db(): DemoDb {
  return client(false)
}

/** Sahte veriyi baştan kurar (Demoyu sıfırla). */
export async function resetDemoData() {
  const { seedDatabase } = await import('./seed')
  for (const t of TABLES) store.tables[t] = []
  const run = seedDatabase(client(true)).then((r) => {
    save()
    return r
  })
  store.ready = run
  return run
}

function ensureSeeded(): Promise<unknown> {
  if (!store.ready && loadSaved()) store.ready = Promise.resolve()
  return (store.ready ??= resetDemoData())
}

/** Sayısal alanlar için güvenli çevirme. */
export function num(v: unknown): number {
  if (v === null || v === undefined || v === '') return 0
  return typeof v === 'number' ? v : Number(v)
}

export function numOrNull(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null
  return typeof v === 'number' ? v : Number(v)
}
