'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { resetDemoAction } from '@/app/actions'

export function ResetDemoButton({ compact = false }: { compact?: boolean }) {
  const router = useRouter()
  const [armed, setArmed] = useState(false)
  const [pending, start] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function click() {
    if (!armed) {
      setArmed(true)
      setTimeout(() => setArmed(false), 4000)
      return
    }
    start(async () => {
      const r = await resetDemoAction()
      if (!r.ok) setError(r.error)
      else router.push(r.redirectTo ?? '/giris')
      router.refresh()
    })
  }

  return (
    <span className="inline-flex flex-col">
      <button
        type="button"
        onClick={click}
        disabled={pending}
        className={`${compact ? 'text-xs' : 'w-full text-xs'} rounded-md px-2 py-1 font-medium transition ${armed ? 'bg-red-600 text-white' : 'text-slate-500 hover:bg-slate-100'}`}
      >
        {pending ? 'Sıfırlanıyor…' : armed ? 'Emin misin? Tekrar tıkla' : '↺ Demo verisini sıfırla'}
      </button>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </span>
  )
}
