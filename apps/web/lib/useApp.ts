'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { CHANGE_EVENT } from './db'
import { currentWorkshop } from './session'
import { loadState, type State } from './state'
import type { Workshop } from './types'

export type App = { s: State; ws: Workshop; wid: string }

/** Tarayıcıdaki demo verisini ve oturumu okur; veri değişince yeniden okur. Oturum yoksa girişe yollar. */
export function useApp(): App | null {
  const router = useRouter()
  const [app, setApp] = useState<App | null>(null)
  useEffect(() => {
    let alive = true
    const load = async () => {
      const ws = await currentWorkshop()
      if (!alive) return
      if (!ws) {
        router.replace('/giris')
        return
      }
      const s = await loadState()
      if (alive) setApp({ s, ws, wid: ws.id })
    }
    load()
    window.addEventListener(CHANGE_EVENT, load)
    return () => {
      alive = false
      window.removeEventListener(CHANGE_EVENT, load)
    }
  }, [router])
  return app
}

/** Adres çubuğundaki sorgu parametreleri. */
export function useQuery(): Record<string, string | undefined> {
  const sp = useSearchParams()
  return Object.fromEntries(sp.entries())
}
