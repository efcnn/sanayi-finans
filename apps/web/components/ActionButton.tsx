'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import type { ActionResult } from '@/lib/types'

/** Sunucu eylemini çağırır, sonucu butonun altında gösterir. */
export function ActionButton({
  action,
  children,
  className = 'btn-primary',
  confirmLabel,
}: {
  action: () => Promise<ActionResult>
  children: React.ReactNode
  className?: string
  /** Verilirse ilk tıklamada onay ister (tarayıcı penceresi açmadan). */
  confirmLabel?: string
}) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [armed, setArmed] = useState(false)
  const [result, setResult] = useState<ActionResult | null>(null)

  function run() {
    if (confirmLabel && !armed) {
      setArmed(true)
      setTimeout(() => setArmed(false), 4000)
      return
    }
    setArmed(false)
    start(async () => {
      const r = await action()
      setResult(r)
      if (r.ok && r.redirectTo) router.push(r.redirectTo)
      else router.refresh()
    })
  }

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button type="button" className={className} disabled={pending} onClick={run}>
        {pending ? 'İşleniyor…' : armed ? confirmLabel : children}
      </button>
      {result && !result.ok && <span className="max-w-sm text-xs text-red-600">{result.error}</span>}
      {result && result.ok && result.message && <span className="max-w-sm text-xs text-emerald-700">{result.message}</span>}
    </div>
  )
}
