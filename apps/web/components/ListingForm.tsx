'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { createListingAction } from '@/app/actions'
import { MACHINE_TYPES } from '@/lib/config'
import type { Parsed } from '@/lib/parse'
import type { Machine } from '@/lib/types'
import { AiParseBox } from './AiParseBox'
import { AiBadge } from './ui'

type V = {
  machine_id: string
  machine_type: string
  start_date: string
  end_date: string
  daily_capacity: string
  unit_price: string
  credit_ratio: number
  description: string
}

export function ListingForm({ machines, today }: { machines: Machine[]; today: string }) {
  const router = useRouter()
  const [tab, setTab] = useState<'form' | 'ai'>('ai')
  const [pending, start] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [filledBy, setFilledBy] = useState<Parsed | null>(null)
  const [v, setV] = useState<V>({
    machine_id: machines[0]?.id ?? '',
    machine_type: machines[0]?.type ?? '',
    start_date: today,
    end_date: today,
    daily_capacity: machines[0]?.daily_capacity ? String(machines[0].daily_capacity) : '',
    unit_price: '',
    credit_ratio: 100,
    description: '',
  })

  function pickMachine(id: string) {
    const m = machines.find((x) => x.id === id)
    setV({ ...v, machine_id: id, machine_type: m?.type ?? v.machine_type, daily_capacity: m?.daily_capacity ? String(m.daily_capacity) : v.daily_capacity })
  }

  function onParsed(p: Parsed) {
    const m = p.machine_type ? machines.find((x) => x.type === p.machine_type) : undefined
    setV((old) => ({
      ...old,
      machine_id: m?.id ?? (p.machine_type ? '' : old.machine_id),
      machine_type: p.machine_type ?? old.machine_type,
      start_date: p.start_date ?? old.start_date,
      end_date: p.end_date ?? p.start_date ?? old.end_date,
      daily_capacity: p.daily_capacity ? String(p.daily_capacity) : m?.daily_capacity ? String(m.daily_capacity) : old.daily_capacity,
      unit_price: p.unit_price ? String(p.unit_price) : old.unit_price,
      credit_ratio: p.credit_ratio ?? old.credit_ratio,
      description: p.description,
    }))
    setFilledBy(p)
    setTab('form')
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    start(async () => {
      const r = await createListingAction({ ...v, machine_id: v.machine_id || null })
      if (!r.ok) setError(r.error)
      else router.push(r.redirectTo ?? '/ilanlar')
    })
  }

  return (
    <div>
      <div className="mb-5 inline-flex rounded-lg bg-slate-100 p-1 text-sm">
        <button type="button" onClick={() => setTab('ai')} className={`rounded-md px-3 py-1.5 font-medium ${tab === 'ai' ? 'bg-white shadow-sm' : 'text-slate-500'}`}>
          ✦ Yazarak anlat
        </button>
        <button type="button" onClick={() => setTab('form')} className={`rounded-md px-3 py-1.5 font-medium ${tab === 'form' ? 'bg-white shadow-sm' : 'text-slate-500'}`}>
          Form
        </button>
      </div>

      {tab === 'ai' ? (
        <AiParseBox kind="ilan" onParsed={onParsed} />
      ) : (
        <form onSubmit={submit} className="space-y-4">
          {filledBy && (
            <div className="flex items-start justify-between gap-3 rounded-lg bg-violet-50 p-3 text-sm text-violet-900">
              <span>{filledBy.reply}</span>
              <AiBadge source={filledBy.source} />
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Makine</label>
              <select className="field" value={v.machine_id} onChange={(e) => pickMachine(e.target.value)}>
                <option value="">— Makine seçmeden tip gir —</option>
                {machines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.type}
                    {m.quantity ? ` ×${m.quantity}` : ''}
                    {m.brand_model ? ` · ${m.brand_model}` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Makine tipi *</label>
              <select className="field" required value={v.machine_type} disabled={!!v.machine_id} onChange={(e) => setV({ ...v, machine_type: e.target.value })}>
                <option value="">Seçin…</option>
                {MACHINE_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Boş başlangıç *</label>
              <input className="field" type="date" required min={today} value={v.start_date} onChange={(e) => setV({ ...v, start_date: e.target.value, end_date: e.target.value > v.end_date ? e.target.value : v.end_date })} />
            </div>
            <div>
              <label className="label">Boş bitiş *</label>
              <input className="field" type="date" required min={v.start_date} value={v.end_date} onChange={(e) => setV({ ...v, end_date: e.target.value })} />
            </div>
            <div>
              <label className="label">Günlük kapasite (adet)</label>
              <input className="field" type="number" min={1} value={v.daily_capacity} onChange={(e) => setV({ ...v, daily_capacity: e.target.value })} />
            </div>
            <div>
              <label className="label">Birim fiyat (TL/adet, isteğe bağlı)</label>
              <input className="field" type="number" min={0} step="0.01" value={v.unit_price} onChange={(e) => setV({ ...v, unit_price: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">
              Kredi kabul oranı: <span className="tabular font-semibold text-brand-700">%{v.credit_ratio}</span> kredi, %{100 - v.credit_ratio} TL
            </label>
            <input type="range" min={30} max={100} step={5} value={v.credit_ratio} onChange={(e) => setV({ ...v, credit_ratio: Number(e.target.value) })} className="w-full accent-brand-600" />
            <p className="text-xs text-slate-500">Hibrit ödeme: maaş ve elektrik gibi nakit giderler için TL payı bırakabilirsiniz.</p>
          </div>
          <div>
            <label className="label">Açıklama</label>
            <textarea className="field" rows={3} value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} placeholder="Örn. Tişört dikim hattı cuma boş, numune görmek isteyen gelebilir." />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button className="btn-primary" disabled={pending}>
            {pending ? 'Yayınlanıyor…' : 'Boş kapasiteyi ilan et'}
          </button>
        </form>
      )}
    </div>
  )
}
