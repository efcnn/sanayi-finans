'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, useTransition } from 'react'
import { createJobAction, createListingAction, parseMessageAction } from '@/app/actions'
import { MACHINE_TYPES } from '@/lib/config'
import type { Parsed } from '@/lib/parse'
import { MicButton } from './MicButton'
import { AiBadge } from './ui'

type Msg =
  | { id: number; role: 'user'; text: string }
  | { id: number; role: 'bot'; text: string; parsed?: Parsed; link?: { href: string; label: string }; done?: boolean }

type NewMsg = Msg extends infer M ? (M extends Msg ? Omit<M, 'id'> : never) : never

const SAMPLES = [
  'Cuma dikim hattım boş, günde 800 adet tişört çıkarırım.',
  '500 adet tişört dikimi lazım, cumaya. Adet başı 30 TL.',
  'Perşembe nakış makinem boşta, günde 400 adet, %80 kredi kabul ederim.',
]

function time() {
  return new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
}

export function Chat({ workshopName }: { workshopName: string }) {
  const [msgs, setMsgs] = useState<Msg[]>([
    { id: 0, role: 'bot', text: `Merhaba ${workshopName}! Boş kalan makineni ya da yaptırmak istediğin işi yaz; ben ilana ya da talebe çevireyim.` },
  ])
  const [text, setText] = useState('')
  const [pending, start] = useTransition()
  const endRef = useRef<HTMLDivElement>(null)
  const nextId = useRef(1)

  useEffect(() => {
    // scrollIntoView yeni tarayıcılarda Promise döndürüyor; efekt temizleyicisi sanılmasın
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [msgs, pending])

  function push(m: NewMsg) {
    setMsgs((old) => [...old, { ...m, id: nextId.current++ } as Msg])
  }

  function send(t = text) {
    const body = t.trim()
    if (!body || pending) return
    setText('')
    push({ role: 'user', text: body })
    start(async () => {
      try {
        const p = await parseMessageAction(body)
        push({ role: 'bot', text: p.reply, parsed: p.kind === 'belirsiz' ? undefined : p })
      } catch {
        push({ role: 'bot', text: 'Mesajı işleyemedim, tekrar dener misin?' })
      }
    })
  }

  function updateParsed(id: number, patch: Partial<Parsed>) {
    setMsgs((old) => old.map((m) => (m.id === id && m.role === 'bot' && m.parsed ? { ...m, parsed: { ...m.parsed, ...patch } } : m)))
  }

  function publish(id: number, p: Parsed) {
    start(async () => {
      const r =
        p.kind === 'ilan'
          ? await createListingAction({
              machine_type: p.machine_type,
              start_date: p.start_date,
              end_date: p.end_date ?? p.start_date,
              daily_capacity: p.daily_capacity,
              unit_price: p.unit_price,
              credit_ratio: p.credit_ratio ?? 100,
              description: p.description,
            })
          : await createJobAction({
              job_type: p.machine_type,
              title: p.title,
              quantity: p.quantity,
              deadline: p.deadline,
              unit_price: p.unit_price,
              total_amount: p.total_amount,
              description: p.description,
            })
      if (!r.ok) {
        push({ role: 'bot', text: `Yayınlayamadım: ${r.error}` })
        return
      }
      setMsgs((old) => old.map((m) => (m.id === id && m.role === 'bot' ? { ...m, done: true } : m)))
      push({
        role: 'bot',
        text: p.kind === 'ilan' ? 'İlanın yayında ✓ Uygun açık işleri aşağıdaki sayfada görebilirsin; yeni bir talep gelince panelinde öneri olarak çıkacak.' : 'Talebin yayında ✓ Boş kapasitesi olan atölyeleri puanladım; teklif göndermek için iş sayfasına geç.',
        link: r.redirectTo ? { href: r.redirectTo, label: p.kind === 'ilan' ? 'Uygun işleri gör →' : 'Uygun atölyeleri gör →' } : undefined,
      })
    })
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-13rem)] max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
      <div className="flex items-center gap-3 bg-brand-700 px-4 py-3 text-white">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-lg">✦</div>
        <div>
          <div className="text-sm font-semibold">Mekik Asistan</div>
          <div className="text-xs text-brand-100">{pending ? 'yazıyor…' : 'çevrimiçi'}</div>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto bg-[#ece5dd] px-4 py-4" style={{ backgroundImage: 'radial-gradient(rgba(0,0,0,0.035) 1px, transparent 1px)', backgroundSize: '14px 14px' }}>
        {msgs.map((m) =>
          m.role === 'user' ? (
            <div key={m.id} className="flex justify-end">
              <div className="max-w-[75%] rounded-lg rounded-tr-none bg-[#d9fdd3] px-3 py-2 text-sm shadow-sm">
                {m.text}
                <div className="mt-0.5 text-right text-[10px] text-slate-500">{time()} ✓✓</div>
              </div>
            </div>
          ) : (
            <div key={m.id} className="flex justify-start">
              <div className="max-w-[85%] rounded-lg rounded-tl-none bg-white px-3 py-2 text-sm shadow-sm">
                <p>{m.text}</p>
                {m.parsed && <ParsedCard p={m.parsed} done={!!m.done} pending={pending} onChange={(patch) => updateParsed(m.id, patch)} onPublish={() => publish(m.id, m.parsed!)} />}
                {m.link && (
                  <Link href={m.link.href} className="mt-2 inline-block font-medium text-brand-700 hover:underline">
                    {m.link.label}
                  </Link>
                )}
              </div>
            </div>
          ),
        )}
        {pending && (
          <div className="flex justify-start">
            <div className="rounded-lg bg-white px-3 py-2 text-sm text-slate-400 shadow-sm">● ● ●</div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="border-t border-slate-200 bg-[#f0f2f5] px-3 py-2">
        <div className="mb-2 flex gap-1.5 overflow-x-auto">
          {SAMPLES.map((s) => (
            <button key={s} type="button" onClick={() => send(s)} className="shrink-0 rounded-full bg-white px-2.5 py-1 text-xs text-slate-600 ring-1 ring-slate-200 hover:ring-brand-500">
              {s}
            </button>
          ))}
        </div>
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            send()
          }}
        >
          <input className="flex-1 rounded-full border-0 bg-white px-4 py-2.5 text-sm ring-1 ring-slate-200 focus:ring-brand-500" placeholder="Mesaj yaz" value={text} onChange={(e) => setText(e.target.value)} />
          {text.trim() ? (
            <button className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-white hover:bg-brand-700" aria-label="Gönder">
              ➤
            </button>
          ) : (
            <MicButton />
          )}
        </form>
      </div>
    </div>
  )
}

function ParsedCard({ p, done, pending, onChange, onPublish }: { p: Parsed; done: boolean; pending: boolean; onChange: (patch: Partial<Parsed>) => void; onPublish: () => void }) {
  const inp = 'w-full rounded border border-slate-200 px-2 py-1 text-xs disabled:bg-slate-50'
  const num = (v: string) => (v === '' ? null : Number(v))
  return (
    <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{p.kind === 'ilan' ? 'Boş kapasite ilanı' : 'İş talebi'}</span>
        <AiBadge source={p.source} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <label className="text-[11px] text-slate-500">
          Makine tipi
          <select className={inp} disabled={done} value={p.machine_type ?? ''} onChange={(e) => onChange({ machine_type: (e.target.value || null) as Parsed['machine_type'] })}>
            <option value="">Seçin…</option>
            {MACHINE_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        {p.kind === 'ilan' ? (
          <>
            <label className="text-[11px] text-slate-500">
              Günlük kapasite
              <input className={inp} disabled={done} type="number" value={p.daily_capacity ?? ''} onChange={(e) => onChange({ daily_capacity: num(e.target.value) })} />
            </label>
            <label className="text-[11px] text-slate-500">
              Boş başlangıç
              <input className={inp} disabled={done} type="date" value={p.start_date ?? ''} onChange={(e) => onChange({ start_date: e.target.value || null })} />
            </label>
            <label className="text-[11px] text-slate-500">
              Boş bitiş
              <input className={inp} disabled={done} type="date" value={p.end_date ?? ''} onChange={(e) => onChange({ end_date: e.target.value || null })} />
            </label>
            <label className="text-[11px] text-slate-500">
              Birim fiyat (TL)
              <input className={inp} disabled={done} type="number" value={p.unit_price ?? ''} onChange={(e) => onChange({ unit_price: num(e.target.value) })} />
            </label>
            <label className="text-[11px] text-slate-500">
              Kredi kabul %
              <input className={inp} disabled={done} type="number" min={30} max={100} value={p.credit_ratio ?? 100} onChange={(e) => onChange({ credit_ratio: num(e.target.value) })} />
            </label>
          </>
        ) : (
          <>
            <label className="text-[11px] text-slate-500">
              Adet
              <input className={inp} disabled={done} type="number" value={p.quantity ?? ''} onChange={(e) => onChange({ quantity: num(e.target.value) })} />
            </label>
            <label className="col-span-2 text-[11px] text-slate-500">
              Başlık
              <input className={inp} disabled={done} value={p.title ?? ''} onChange={(e) => onChange({ title: e.target.value })} />
            </label>
            <label className="text-[11px] text-slate-500">
              Teslim
              <input className={inp} disabled={done} type="date" value={p.deadline ?? ''} onChange={(e) => onChange({ deadline: e.target.value || null })} />
            </label>
            <label className="text-[11px] text-slate-500">
              Toplam (TL)
              <input className={inp} disabled={done} type="number" value={p.total_amount ?? ''} onChange={(e) => onChange({ total_amount: num(e.target.value), unit_price: null })} />
            </label>
          </>
        )}
      </div>
      {!done ? (
        <button type="button" className="btn-primary mt-3 w-full !py-1.5 text-xs" disabled={pending} onClick={onPublish}>
          {p.kind === 'ilan' ? 'Onayla ve ilanı yayınla' : 'Onayla ve talebi yayınla'}
        </button>
      ) : (
        <div className="mt-2 text-xs font-medium text-emerald-700">✓ Yayınlandı</div>
      )}
    </div>
  )
}
