'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { requestFromListingAction } from '@/app/actions'

/** İlandaki kapasiteyi doğrudan talep et: iş oluşur, ilan sahibine teklif gider. */
export function RequestFromListing({
  listingId,
  defaultOpen,
  machineType,
  endDate,
  unitPrice,
  today,
}: {
  listingId: string
  defaultOpen?: boolean
  machineType: string
  endDate: string
  unitPrice: number | null
  today: string
}) {
  const router = useRouter()
  const [open, setOpen] = useState(!!defaultOpen)
  const [pending, start] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [v, setV] = useState({ title: '', quantity: '', deadline: endDate, unit_price: unitPrice ? String(unitPrice) : '' })

  if (!open)
    return (
      <button type="button" className="btn-secondary !py-1 text-xs" onClick={() => setOpen(true)}>
        Bu kapasiteyi talep et
      </button>
    )

  const total = Number(v.quantity) * Number(v.unit_price)

  return (
    <form
      className="w-full space-y-2 rounded-lg bg-slate-50 p-3"
      onSubmit={(e) => {
        e.preventDefault()
        setError(null)
        start(async () => {
          const r = await requestFromListingAction(listingId, v)
          if (!r.ok) setError(r.error)
          else router.push(r.redirectTo ?? '/isler')
        })
      }}
    >
      <input className="field" placeholder={`Başlık, örn. 300 adet ${machineType.toLocaleLowerCase('tr-TR')}`} value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} />
      <div className="grid grid-cols-3 gap-2">
        <input className="field" type="number" min={1} required placeholder="Adet" value={v.quantity} onChange={(e) => setV({ ...v, quantity: e.target.value })} />
        <input className="field" type="date" min={today} required value={v.deadline} onChange={(e) => setV({ ...v, deadline: e.target.value })} />
        <input className="field" type="number" min={0} step="0.01" required placeholder="TL/adet" value={v.unit_price} onChange={(e) => setV({ ...v, unit_price: e.target.value })} />
      </div>
      <div className="flex items-center justify-between">
        <span className="tabular text-xs text-slate-500">{total > 0 ? `Toplam ${total.toLocaleString('tr-TR')} TL` : ''}</span>
        <div className="flex gap-2">
          <button type="button" className="btn-ghost !py-1 text-xs" onClick={() => setOpen(false)}>
            Vazgeç
          </button>
          <button className="btn-primary !py-1 text-xs" disabled={pending}>
            {pending ? 'Gönderiliyor…' : 'Talep et ve teklif gönder'}
          </button>
        </div>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </form>
  )
}
