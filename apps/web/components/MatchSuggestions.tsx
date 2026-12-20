'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { matchSuggestionsAction } from '@/app/actions'
import type { MatchSuggestion } from '@/lib/ai'
import { AiBadge, Card, FitBadge } from './ui'
import { jobHref } from '@/lib/nav'

export function MatchSuggestions() {
  const [items, setItems] = useState<MatchSuggestion[] | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    matchSuggestionsAction()
      .then(setItems)
      .catch(() => setError(true))
  }, [])

  return (
    <Card title="✦ Yapay zekâ eşleşme önerileri" actions={<span className="text-xs text-slate-400">ilanların ve taleplerin üzerinden</span>}>
      {error && <p className="text-sm text-red-600">Öneriler yüklenemedi.</p>}
      {!items && !error && (
        <div className="space-y-3">
          {[0, 1].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-lg bg-slate-100" />
          ))}
          <p className="text-xs text-slate-400">Uygun eşleşmeler aranıyor…</p>
        </div>
      )}
      {items && items.length === 0 && (
        <p className="text-sm text-slate-500">
          Şu an güçlü bir eşleşme yok. Boş makinenizi <Link className="text-brand-700 underline" href="/ilanlar/yeni">ilan edin</Link> ya da bir{' '}
          <Link className="text-brand-700 underline" href="/isler/yeni">iş yazın</Link>; uygun atölyeler burada belirir.
        </p>
      )}
      {items && items.length > 0 && (
        <ul className="space-y-3">
          {items.map((m) => (
            <li key={m.jobId + m.listingId} className="rounded-lg border border-slate-200 p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-slate-500">
                    {m.kind === 'talebime-ilan' ? 'Talebiniz için boş kapasite' : 'Boş kapasitenize uygun iş'} · {m.counterparty}
                  </div>
                  <div className="truncate text-sm font-semibold">{m.jobTitle}</div>
                </div>
                <div className="flex shrink-0 gap-1">
                  <FitBadge score={m.score} label={m.label} />
                </div>
              </div>
              <p className="mt-1.5 text-sm text-slate-700">{m.reason}</p>
              <div className="mt-2 flex items-center justify-between">
                <AiBadge source={m.source} />
                <Link href={jobHref(m.jobId)} className="btn-secondary !py-1 text-xs">
                  {m.kind === 'talebime-ilan' ? 'Teklif gönder →' : 'Bu işi yapabilirim →'}
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
