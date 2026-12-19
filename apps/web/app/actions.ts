'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { matchSuggestions, spendSuggestion } from '@/lib/ai'
import { MACHINE_TYPES, RULES } from '@/lib/config'
import { accountOf, settlement } from '@/lib/credit'
import { db } from '@/lib/db'
import { today } from '@/lib/dates'
import { kredi } from '@/lib/format'
import { geminiJSON } from '@/lib/gemini'
import { approvalRows } from '@/lib/ledger'
import { buildParsePrompt, mergeAi, ruleParse, type Parsed } from '@/lib/parse'
import { seedDatabase } from '@/lib/seed'
import { clearSession, currentWorkshop, setSession } from '@/lib/session'
import { loadState } from '@/lib/state'
import type { ActionResult, Job, Offer } from '@/lib/types'

// ---------- yardımcılar ----------

async function me(): Promise<string> {
  const ws = await currentWorkshop()
  if (!ws) throw new Error('Oturum yok, lütfen giriş yapın.')
  return ws.id
}

function fail(error: string): ActionResult {
  return { ok: false, error }
}

function done(message?: string, redirectTo?: string): ActionResult {
  revalidatePath('/', 'layout')
  return { ok: true, message, redirectTo }
}

const posInt = (v: unknown): number | null => {
  const n = Number(v)
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null
}
const posNum = (v: unknown): number | null => {
  const n = Number(v)
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null
}
const ratio = (v: unknown): number => {
  const n = Number(v)
  if (!Number.isFinite(n)) return 100
  return Math.min(RULES.maxCreditRatio, Math.max(RULES.minCreditRatio, Math.round(n)))
}
const isDate = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)
const text = (v: unknown, max = 500): string | null => {
  const s = typeof v === 'string' ? v.trim() : ''
  return s ? s.slice(0, max) : null
}
const isType = (v: unknown) => typeof v === 'string' && (MACHINE_TYPES as readonly string[]).includes(v)

async function getJob(id: string): Promise<Job | null> {
  const { data } = await db().from('jobs').select('*').eq('id', id).maybeSingle()
  return data as Job | null
}

// ---------- oturum ----------

export async function loginAction(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const vkn = String(form.get('vkn') ?? '').replace(/\s/g, '')
  const name = text(form.get('name'), 80)
  if (!vkn) return fail('Vergi numarası girin.')
  const { data: existing } = await db().from('workshops').select('id').eq('vkn', vkn).maybeSingle()
  let id = existing?.id as string | undefined
  if (!id) {
    if (!name) return fail('Bu vergi numarası kayıtlı değil. Yeni kayıt için dükkân ya da kişi adını da yazın.')
    const { data, error } = await db()
      .from('workshops')
      .insert({ vkn, name, rating: 4.0, is_demo: false })
      .select('id')
      .single()
    if (error) return fail(error.message)
    id = data.id as string
  }
  await setSession(id)
  redirect('/')
}

export async function loginAsAction(workshopId: string) {
  await setSession(workshopId)
  redirect('/')
}

export async function switchWorkshopAction(form: FormData) {
  const id = String(form.get('workshop_id') ?? '')
  if (id) await setSession(id)
  revalidatePath('/', 'layout')
  redirect(String(form.get('back') ?? '/') || '/')
}

export async function logoutAction() {
  await clearSession()
  redirect('/giris')
}

export async function resetDemoAction(): Promise<ActionResult> {
  try {
    await seedDatabase(db())
  } catch (e) {
    return fail((e as Error).message)
  }
  await clearSession()
  revalidatePath('/', 'layout')
  return { ok: true, message: 'Demo verisi sıfırlandı.', redirectTo: '/giris' }
}

// ---------- makineler ----------

export async function createMachineAction(input: Record<string, unknown>): Promise<ActionResult> {
  const wid = await me()
  if (!isType(input.type)) return fail('Makine tipini seçin.')
  const { error } = await db()
    .from('machines')
    .insert({
      workshop_id: wid,
      type: input.type,
      quantity: posInt(input.quantity),
      daily_capacity: posInt(input.daily_capacity),
      brand_model: text(input.brand_model, 120),
      description: text(input.description),
    })
  if (error) return fail(error.message)
  return done('Makine eklendi.')
}

export async function deleteMachineAction(id: string): Promise<ActionResult> {
  const wid = await me()
  const { error } = await db().from('machines').delete().eq('id', id).eq('workshop_id', wid)
  if (error) return fail(error.message)
  return done('Makine silindi.')
}

// ---------- boş kapasite ilanları ----------

export async function createListingAction(input: Record<string, unknown>): Promise<ActionResult> {
  const wid = await me()
  let type = input.machine_type
  let machineId = text(input.machine_id, 64)
  if (machineId) {
    const { data: m } = await db().from('machines').select('type').eq('id', machineId).eq('workshop_id', wid).maybeSingle()
    if (!m) machineId = null
    else type = m.type
  }
  if (!isType(type)) return fail('Makine tipini seçin.')
  if (!machineId) {
    const { data: m } = await db().from('machines').select('id').eq('workshop_id', wid).eq('type', type).limit(1)
    machineId = (m?.[0]?.id as string | undefined) ?? null
  }
  if (!isDate(input.start_date) || !isDate(input.end_date)) return fail('Boş tarih aralığını girin.')
  if (input.end_date < input.start_date) return fail('Bitiş tarihi başlangıçtan önce olamaz.')
  if (input.end_date < today()) return fail('Geçmiş tarihli ilan verilemez.')
  const { data, error } = await db()
    .from('listings')
    .insert({
      workshop_id: wid,
      machine_id: machineId,
      machine_type: type,
      start_date: input.start_date,
      end_date: input.end_date,
      daily_capacity: posInt(input.daily_capacity),
      unit_price: posNum(input.unit_price),
      credit_ratio: ratio(input.credit_ratio),
      description: text(input.description),
    })
    .select('id')
    .single()
  if (error) return fail(error.message)
  return done('Boş kapasite ilanı yayında.', `/ilanlar?yeni=${data.id}`)
}

export async function closeListingAction(id: string): Promise<ActionResult> {
  const wid = await me()
  const { error } = await db().from('listings').update({ status: 'kapali' }).eq('id', id).eq('workshop_id', wid)
  if (error) return fail(error.message)
  return done('İlan kapatıldı.')
}

// ---------- işler (talepler) ----------

export async function createJobAction(input: Record<string, unknown>): Promise<ActionResult> {
  const wid = await me()
  if (!isType(input.job_type)) return fail('İş tipini seçin.')
  const quantity = posInt(input.quantity)
  if (!quantity) return fail('Adet girin.')
  if (!isDate(input.deadline)) return fail('Teslim tarihini girin.')
  if (input.deadline < today()) return fail('Teslim tarihi geçmişte olamaz.')
  const unit = posNum(input.unit_price)
  const total = posNum(input.total_amount) ?? (unit ? Math.round(unit * quantity * 100) / 100 : null)
  if (!total) return fail('Birim fiyat ya da toplam tutar girin.')
  const title = text(input.title, 120) ?? `${quantity} adet ${String(input.job_type).toLocaleLowerCase('tr-TR')}`
  const { data, error } = await db()
    .from('jobs')
    .insert({
      workshop_id: wid,
      job_type: input.job_type,
      title,
      quantity,
      deadline: input.deadline,
      unit_price: unit ?? Math.round((total / quantity) * 100) / 100,
      total_amount: total,
      description: text(input.description),
    })
    .select('id')
    .single()
  if (error) return fail(error.message)
  return done('İş yayında. Uygun atölyeler aşağıda.', `/isler/${data.id}`)
}

export async function cancelJobAction(jobId: string): Promise<ActionResult> {
  const wid = await me()
  const { data, error } = await db()
    .from('jobs')
    .update({ status: 'iptal' })
    .eq('id', jobId)
    .eq('workshop_id', wid)
    .in('status', ['acik', 'teklif'])
    .select('id')
  if (error) return fail(error.message)
  if (!data?.length) return fail('Bu iş artık iptal edilemez.')
  await db().from('offers').update({ status: 'red' }).eq('job_id', jobId).eq('status', 'bekliyor')
  return done('İş iptal edildi.')
}

/** İş sahibi, uygun bir ilanın sahibine teklif gönderir. */
export async function sendOfferAction(jobId: string, listingId: string): Promise<ActionResult> {
  const wid = await me()
  const job = await getJob(jobId)
  if (!job || job.workshop_id !== wid) return fail('Bu iş size ait değil.')
  if (!['acik', 'teklif'].includes(job.status)) return fail('Bu iş artık teklife açık değil.')
  const { data: l } = await db().from('listings').select('*').eq('id', listingId).maybeSingle()
  if (!l || l.status !== 'aktif') return fail('İlan artık aktif değil.')
  const { data: dup } = await db().from('offers').select('id').eq('job_id', jobId).eq('provider_id', l.workshop_id).eq('status', 'bekliyor')
  if (dup?.length) return fail('Bu atölyeye zaten teklif gönderdiniz.')
  const { error } = await db().from('offers').insert({
    job_id: jobId,
    provider_id: l.workshop_id,
    listing_id: listingId,
    initiated_by: 'talep',
    credit_ratio: l.credit_ratio,
  })
  if (error) return fail(error.message)
  await db().from('jobs').update({ status: 'teklif' }).eq('id', jobId).eq('status', 'acik')
  return done('Teklif gönderildi. Karşı atölye kabul edince iş eşleşir.')
}

/** Kapasite sahibi bir işe başvurur ("Bu işi yapabilirim"). */
export async function applyToJobAction(jobId: string, input: Record<string, unknown>): Promise<ActionResult> {
  const wid = await me()
  const job = await getJob(jobId)
  if (!job) return fail('İş bulunamadı.')
  if (job.workshop_id === wid) return fail('Kendi işinize teklif veremezsiniz.')
  if (!['acik', 'teklif'].includes(job.status)) return fail('Bu iş artık teklife açık değil.')
  const { data: dup } = await db().from('offers').select('id').eq('job_id', jobId).eq('provider_id', wid).eq('status', 'bekliyor')
  if (dup?.length) return fail('Bu işe zaten teklif verdiniz.')
  let listingId = text(input.listing_id, 64)
  if (listingId) {
    const { data: l } = await db().from('listings').select('id').eq('id', listingId).eq('workshop_id', wid).maybeSingle()
    if (!l) listingId = null
  }
  const { error } = await db().from('offers').insert({
    job_id: jobId,
    provider_id: wid,
    listing_id: listingId,
    initiated_by: 'saglayici',
    credit_ratio: ratio(input.credit_ratio),
    message: text(input.message, 300),
  })
  if (error) return fail(error.message)
  await db().from('jobs').update({ status: 'teklif' }).eq('id', jobId).eq('status', 'acik')
  return done('Teklifiniz iş sahibine iletildi.')
}

/** Teklifin karşı tarafı kabul ya da ret eder. Kabulde iş eşleşir ve üretime geçer. */
export async function respondOfferAction(offerId: string, accept: boolean): Promise<ActionResult> {
  const wid = await me()
  const { data: offer } = await db().from('offers').select('*').eq('id', offerId).maybeSingle()
  const o = offer as Offer | null
  if (!o || o.status !== 'bekliyor') return fail('Teklif artık geçerli değil.')
  const job = await getJob(o.job_id)
  if (!job) return fail('İş bulunamadı.')
  const responder = o.initiated_by === 'talep' ? o.provider_id : job.workshop_id
  if (responder !== wid) return fail('Bu teklifi yanıtlama yetkiniz yok.')

  if (!accept) {
    await db().from('offers').update({ status: 'red' }).eq('id', offerId)
    const { data: pending } = await db().from('offers').select('id').eq('job_id', job.id).eq('status', 'bekliyor')
    if (!pending?.length && job.status === 'teklif') await db().from('jobs').update({ status: 'acik' }).eq('id', job.id)
    return done('Teklif reddedildi.')
  }

  const { data: updated, error } = await db()
    .from('jobs')
    .update({
      status: 'kabul',
      provider_id: o.provider_id,
      listing_id: o.listing_id,
      credit_ratio: o.credit_ratio,
      accepted_at: new Date().toISOString(),
    })
    .eq('id', job.id)
    .in('status', ['acik', 'teklif'])
    .select('id')
  if (error) return fail(error.message)
  if (!updated?.length) return fail('Bu iş başka bir teklifle eşleşmiş.')
  await db().from('offers').update({ status: 'kabul' }).eq('id', offerId)
  await db().from('offers').update({ status: 'red' }).eq('job_id', job.id).eq('status', 'bekliyor')

  const s = await loadState()
  const acc = accountOf(job.workshop_id, s.ledger, s.jobs)
  const credit = settlement(job.total_amount, o.credit_ratio).credit
  const warn = acc.available < credit ? ` Uyarı: alıcının kullanılabilir kredisi (${kredi(acc.available)}) yetersiz; teslimde kredi oranı düşürülmeli.` : ''
  return done(`Eşleşme tamam, iş üretime geçti.${warn}`)
}

export async function markDeliveredAction(jobId: string): Promise<ActionResult> {
  const wid = await me()
  const { data, error } = await db()
    .from('jobs')
    .update({ status: 'teslim', delivered_at: new Date().toISOString() })
    .eq('id', jobId)
    .eq('provider_id', wid)
    .eq('status', 'kabul')
    .select('id')
  if (error) return fail(error.message)
  if (!data?.length) return fail('Bu iş teslim edilecek durumda değil.')
  return done('Teslim bildirildi. İş sahibi onaylayınca kredi hesabınıza geçer.')
}

/** Teslim onayı: kredi alıcıdan satıcıya geçer, komisyon ve teminat payı defterlenir. */
export async function approveDeliveryAction(jobId: string): Promise<ActionResult> {
  const wid = await me()
  const job = await getJob(jobId)
  if (!job || job.workshop_id !== wid) return fail('Bu işi yalnızca iş sahibi onaylayabilir.')
  if (job.status !== 'teslim' || !job.provider_id) return fail('İş onaylanacak durumda değil.')
  const r = job.credit_ratio ?? 100
  const total = Number(job.total_amount)
  const st = settlement(total, r)

  const s = await loadState()
  const acc = accountOf(wid, s.ledger, s.jobs)
  if (acc.available < st.credit) {
    return fail(`Kullanılabilir krediniz (${kredi(acc.available)}) bu işin kredili kısmına (${kredi(st.credit)}) yetmiyor. Limitiniz geçmiş hizmetlerinizle büyür.`)
  }

  const { data: updated, error } = await db()
    .from('jobs')
    .update({ status: 'onaylandi', approved_at: new Date().toISOString() })
    .eq('id', jobId)
    .eq('status', 'teslim')
    .select('id')
  if (error) return fail(error.message)
  if (!updated?.length) return fail('İş zaten onaylanmış.')

  const rows = approvalRows({ id: job.id, workshop_id: job.workshop_id, provider_id: job.provider_id, total_amount: total, credit_ratio: r, title: job.title })
  const { error: le } = await db().from('ledger_entries').insert(rows)
  if (le) {
    await db().from('jobs').update({ status: 'teslim', approved_at: null }).eq('id', jobId)
    return fail(`Kredi defterine yazılamadı: ${le.message}`)
  }
  return done(`Teslim onaylandı. ${kredi(st.credit)} karşı atölyeye aktarıldı.`)
}

/** Boş kapasite ilanından doğrudan talep: iş oluşturur ve ilan sahibine teklif gönderir. */
export async function requestFromListingAction(listingId: string, input: Record<string, unknown>): Promise<ActionResult> {
  const wid = await me()
  const { data: l } = await db().from('listings').select('*').eq('id', listingId).maybeSingle()
  if (!l || l.status !== 'aktif') return fail('İlan artık aktif değil.')
  if (l.workshop_id === wid) return fail('Kendi ilanınızdan talep oluşturamazsınız.')
  const quantity = posInt(input.quantity)
  if (!quantity) return fail('Adet girin.')
  const deadline = isDate(input.deadline) ? input.deadline : l.end_date
  const unit = posNum(input.unit_price) ?? (l.unit_price ? Number(l.unit_price) : null)
  if (!unit) return fail('Birim fiyat girin.')
  const total = Math.round(unit * quantity * 100) / 100
  const title = text(input.title, 120) ?? `${quantity} adet ${String(l.machine_type).toLocaleLowerCase('tr-TR')}`
  const { data: job, error } = await db()
    .from('jobs')
    .insert({
      workshop_id: wid,
      job_type: l.machine_type,
      title,
      quantity,
      deadline,
      unit_price: unit,
      total_amount: total,
      description: text(input.description),
      status: 'teklif',
    })
    .select('id')
    .single()
  if (error) return fail(error.message)
  const { error: oe } = await db().from('offers').insert({
    job_id: job.id,
    provider_id: l.workshop_id,
    listing_id: l.id,
    initiated_by: 'talep',
    credit_ratio: l.credit_ratio,
  })
  if (oe) return fail(oe.message)
  return done('Talep oluşturuldu ve ilan sahibine teklif gitti.', `/isler/${job.id}`)
}

// ---------- yapay zekâ ----------

export async function parseMessageAction(message: string): Promise<Parsed> {
  await me()
  const msg = message.slice(0, 1000)
  const base = today()
  const rule = ruleParse(msg, base)
  const ai = await geminiJSON<Record<string, unknown>>(buildParsePrompt(msg, base))
  return mergeAi(rule, ai as Parameters<typeof mergeAi>[1])
}

export async function matchSuggestionsAction() {
  const wid = await me()
  const s = await loadState()
  return matchSuggestions(s, wid)
}

export async function spendSuggestionAction() {
  const wid = await me()
  const s = await loadState()
  return spendSuggestion(s, wid)
}
