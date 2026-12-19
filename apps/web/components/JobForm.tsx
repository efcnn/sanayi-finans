'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { createJobAction } from '@/app/actions'
import { MACHINE_TYPES } from '@/lib/config'
import type { Parsed } from '@/lib/parse'
import { AiParseBox } from './AiParseBox'
import { AiBadge } from './ui'

type V = { job_type: string; title: string; quantity: string; deadline: string; unit_price: string; total_amount: string; description: string }

export function JobForm({ today }: { today: string }) {
  const router = useRouter()
  const [tab, setTab] = useState<'form' | 'ai'>('ai')
  const [pending, start] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [filledBy, setFilledBy] = useState<Parsed | null>(null)
  const [totalTouched, setTotalTouched] = useState(false)
  const [v, setV] = useState<V>({ job_type: '', title: '', quantity: '', deadline: '', unit_price: '', total_amount: '', description: '' })

  function update(patch: Partial<V>) {
    const next = { ...v, ...patch }
    if (!totalTouched && ('quantity' in patch || 'unit_price' in patch)) {
      const q = Number(next.quantity)
      const u = Number(next.unit_price)
      next.total_amount = q > 0 && u > 0 ? String(Math.round(q * u * 100) / 100) : next.total_amount
    }
    setV(next)
  }

  function onParsed(p: Parsed) {
    setV({
      job_type: p.machine_type ?? '',
      title: p.title ?? '',
      quantity: p.quantity ? String(p.quantity) : '',
      deadline: p.deadline ?? '',
      unit_price: p.unit_price ? String(p.unit_price) : '',
      total_amount: p.total_amount ? String(p.total_amount) : '',
      description: p.description,
    })
    setTotalTouched(!!p.total_amount && !p.unit_price)
    setFilledBy(p)
    setTab('form')
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    start(async () => {
      const r = await createJobAction({ ...v })
      if (!r.ok) setError(r.error)
      else router.push(r.redirectTo ?? '/isler')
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
        <AiParseBox kind="talep" onParsed={onParsed} />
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
              <label className="label">İş tipi (gereken makine) *</label>
              <select className="field" required value={v.job_type} onChange={(e) => update({ job_type: e.target.value })}>
                <option value="">Seçin…</option>
                {MACHINE_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Başlık</label>
              <input className="field" value={v.title} onChange={(e) => update({ title: e.target.value })} placeholder="Örn. 500 adet tişört dikimi" />
            </div>
            <div>
              <label className="label">Adet *</label>
              <input className="field" type="number" min={1} required value={v.quantity} onChange={(e) => update({ quantity: e.target.value })} />
            </div>
            <div>
              <label className="label">Teslim tarihi *</label>
              <input className="field" type="date" min={today} required value={v.deadline} onChange={(e) => update({ deadline: e.target.value })} />
            </div>
            <div>
              <label className="label">Birim fiyat (TL/adet)</label>
              <input className="field" type="number" min={0} step="0.01" value={v.unit_price} onChange={(e) => update({ unit_price: e.target.value })} />
            </div>
            <div>
              <label className="label">Toplam tutar (TL, KDV hariç) *</label>
              <input
                className="field"
                type="number"
                min={0}
                step="0.01"
                required
                value={v.total_amount}
                onChange={(e) => {
                  setTotalTouched(true)
                  setV({ ...v, total_amount: e.target.value })
                }}
              />
            </div>
          </div>
          <div>
            <label className="label">Açıklama</label>
            <textarea className="field" rows={3} value={v.description} onChange={(e) => update({ description: e.target.value })} placeholder="Kumaş, model, numune gibi ayrıntılar" />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button className="btn-primary" disabled={pending}>
            {pending ? 'Yayınlanıyor…' : 'İşi yayınla ve eşleştir'}
          </button>
        </form>
      )}
    </div>
  )
}
