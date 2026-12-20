'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { spendSuggestionAction } from '@/app/actions'
import type { SpendSuggestion } from '@/lib/ai'
import { AiBadge } from './ui'

/** Bakiyesi şişen atölyeye kimin kapasitesinin ne zaman boş olduğunu önerir. */
export function SpendSuggestionCard() {
  const [data, setData] = useState<SpendSuggestion | null | undefined>(undefined)

  useEffect(() => {
    spendSuggestionAction()
      .then(setData)
      .catch(() => setData(null))
  }, [])

  if (!data) return null
  return (
    <section className="rounded-xl border border-amber-300 bg-gradient-to-br from-amber-50 to-white p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-amber-900">✦ Harcama önerisi {data.nearCap && '· bakiye tavana yaklaşıyor'}</h2>
        <AiBadge source={data.source} />
      </div>
      <p className="mt-2 text-[15px] leading-relaxed text-slate-800">{data.message}</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {data.listings.map((l) => (
          <Link key={l.id} href={`/ilanlar?ilan=${l.id}`} className="rounded-lg border border-amber-200 bg-white p-2.5 text-xs transition hover:border-amber-400">
            <div className="font-semibold text-slate-800">{l.workshop}</div>
            <div className="text-slate-600">
              {l.machine_type} · {l.range}
            </div>
            <div className="mt-0.5 text-slate-500">
              {l.capacity ? `günde ${l.capacity.toLocaleString('tr-TR')} adet` : 'kapasite belirtilmemiş'}
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
