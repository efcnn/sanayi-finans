'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { applyToJobAction } from '@/app/actions'

export function ApplyForm({ jobId, listings, defaultRatio }: { jobId: string; listings: { id: string; label: string; ratio: number }[]; defaultRatio: number }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [v, setV] = useState({ listing_id: listings[0]?.id ?? '', credit_ratio: listings[0]?.ratio ?? defaultRatio, message: '' })

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault()
        setError(null)
        start(async () => {
          const r = await applyToJobAction(jobId, v)
          if (!r.ok) setError(r.error)
          router.refresh()
        })
      }}
    >
      {listings.length > 0 && (
        <div>
          <label className="label">Hangi ilanınla?</label>
          <select
            className="field"
            value={v.listing_id}
            onChange={(e) => setV({ ...v, listing_id: e.target.value, credit_ratio: listings.find((l) => l.id === e.target.value)?.ratio ?? v.credit_ratio })}
          >
            {listings.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
            <option value="">İlan olmadan teklif ver</option>
          </select>
        </div>
      )}
      <div>
        <label className="label">
          Kredi kabul oranı: <span className="font-semibold text-brand-700">%{v.credit_ratio}</span> kredi, %{100 - v.credit_ratio} TL
        </label>
        <input type="range" min={30} max={100} step={5} value={v.credit_ratio} onChange={(e) => setV({ ...v, credit_ratio: Number(e.target.value) })} className="w-full accent-brand-600" />
      </div>
      <div>
        <label className="label">Not (isteğe bağlı)</label>
        <input className="field" value={v.message} onChange={(e) => setV({ ...v, message: e.target.value })} placeholder="Örn. Cuma sabah başlarız, numune bizde." />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button className="btn-primary w-full" disabled={pending}>
        {pending ? 'Gönderiliyor…' : 'Bu işi yapabilirim, teklif ver'}
      </button>
    </form>
  )
}
