'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { createMachineAction } from '@/app/actions'
import { MACHINE_TYPES } from '@/lib/config'

type FieldKey = 'quantity' | 'daily_capacity' | 'brand_model' | 'description'

const FIELDS: { key: FieldKey; label: string; type: 'number' | 'text' | 'textarea'; placeholder: string }[] = [
  { key: 'quantity', label: 'Adet', type: 'number', placeholder: 'Örn. 12' },
  { key: 'daily_capacity', label: 'Günlük kapasite (adet/gün)', type: 'number', placeholder: 'Örn. 800' },
  { key: 'brand_model', label: 'Marka / model', type: 'text', placeholder: 'Örn. Juki DDL-8700' },
  { key: 'description', label: 'Açıklama', type: 'textarea', placeholder: 'Örn. Tişört dikim hattı' },
]

/** Sabit alanlar; kullanıcı istemediği alanı × ile kaldırabilir, sonra geri ekleyebilir. */
export function MachineForm() {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [active, setActive] = useState<FieldKey[]>(FIELDS.map((f) => f.key))
  const [values, setValues] = useState<Record<string, string>>({ type: '' })
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const removed = FIELDS.filter((f) => !active.includes(f.key))

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const payload: Record<string, unknown> = { type: values.type }
    for (const k of active) payload[k] = values[k] ?? ''
    start(async () => {
      const r = await createMachineAction(payload)
      if (r.ok) {
        setMsg({ ok: true, text: r.message ?? 'Eklendi' })
        setValues({ type: values.type })
        router.refresh()
      } else setMsg({ ok: false, text: r.error })
    })
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="label">Makine tipi *</label>
        <select className="field" required value={values.type} onChange={(e) => setValues({ ...values, type: e.target.value })}>
          <option value="">Seçin…</option>
          {MACHINE_TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      {FIELDS.filter((f) => active.includes(f.key)).map((f) => (
        <div key={f.key}>
          <div className="flex items-center justify-between">
            <label className="label">{f.label}</label>
            <button
              type="button"
              title="Bu alanı kaldır"
              onClick={() => setActive(active.filter((k) => k !== f.key))}
              className="mb-1 rounded px-1.5 text-xs text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              × kaldır
            </button>
          </div>
          {f.type === 'textarea' ? (
            <textarea className="field" rows={2} placeholder={f.placeholder} value={values[f.key] ?? ''} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} />
          ) : (
            <input
              className="field"
              type={f.type}
              min={f.type === 'number' ? 1 : undefined}
              placeholder={f.placeholder}
              value={values[f.key] ?? ''}
              onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
            />
          )}
        </div>
      ))}
      {removed.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-400">Alan ekle:</span>
          {removed.map((f) => (
            <button key={f.key} type="button" onClick={() => setActive([...active, f.key])} className="rounded-full border border-dashed border-slate-300 px-2 py-0.5 text-slate-600 hover:border-brand-500 hover:text-brand-700">
              + {f.label}
            </button>
          ))}
        </div>
      )}
      {msg && <p className={`text-sm ${msg.ok ? 'text-emerald-700' : 'text-red-600'}`}>{msg.text}</p>}
      <button className="btn-primary w-full" disabled={pending}>
        {pending ? 'Ekleniyor…' : 'Makineyi ekle'}
      </button>
    </form>
  )
}
