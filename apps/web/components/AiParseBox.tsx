'use client'

import { useState, useTransition } from 'react'
import { parseMessageAction } from '@/app/actions'
import type { Parsed } from '@/lib/parse'
import { MicButton } from './MicButton'

const SAMPLES = {
  ilan: ['Cuma dikim hattım boş, günde 800 adet tişört çıkarırım.', 'Perşembe ve cuma overlok makinelerim boşta, günde 1000 adet, adet başı 9 TL. %70 kredi kabul ederim.'],
  talep: ['500 adet tişört dikimi lazım, cumaya. Adet başı 30 TL.', '800 adet logo nakışı gerek, haftaya teslim, toplam 11.000 TL.'],
}

export function AiParseBox({ kind, onParsed }: { kind: 'ilan' | 'talep'; onParsed: (p: Parsed) => void }) {
  const [text, setText] = useState('')
  const [pending, start] = useTransition()
  const [info, setInfo] = useState<string | null>(null)

  function run() {
    if (!text.trim()) return
    start(async () => {
      const p = await parseMessageAction(text)
      setInfo(p.kind !== kind && p.kind !== 'belirsiz' ? `Not: mesaj ${p.kind === 'ilan' ? 'boş kapasite ilanı' : 'iş talebi'} gibi görünüyor; yine de bu forma aktarıldı.` : null)
      onParsed(p)
    })
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600">
        {kind === 'ilan' ? 'Boş makineni WhatsApp’a yazar gibi anlat.' : 'Yaptırmak istediğin işi WhatsApp’a yazar gibi anlat.'} Yapay zekâ formu doldurur, sen kontrol edip yayınlarsın.
      </p>
      <div className="flex flex-wrap gap-1.5">
        {SAMPLES[kind].map((s) => (
          <button key={s} type="button" onClick={() => setText(s)} className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-left text-xs text-slate-600 hover:border-brand-500">
            {s}
          </button>
        ))}
      </div>
      <div className="flex items-end gap-2">
        <textarea
          className="field min-h-24"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={kind === 'ilan' ? 'Örn. Cuma dikim hattım boş, günde 800 adet tişört çıkarırım.' : 'Örn. 500 adet tişört dikimi lazım, cumaya.'}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              run()
            }
          }}
        />
        <MicButton />
      </div>
      {info && <p className="text-xs text-amber-700">{info}</p>}
      <button type="button" className="btn-primary" disabled={pending || !text.trim()} onClick={run}>
        {pending ? 'Yapay zekâ okuyor…' : '✦ Formu doldur'}
      </button>
    </div>
  )
}
