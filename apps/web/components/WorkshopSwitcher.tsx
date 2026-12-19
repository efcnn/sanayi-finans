'use client'

import { usePathname } from 'next/navigation'
import { useRef } from 'react'
import { switchWorkshopAction } from '@/app/actions'

/** Sunumda A, B, C arasında hızlı geçiş. */
export function WorkshopSwitcher({ current, options }: { current: string; options: { id: string; name: string; specialty: string }[] }) {
  const ref = useRef<HTMLFormElement>(null)
  const path = usePathname()
  // İş detayında başka atölyeye geçince aynı sayfada kal; diğer kişisel sayfalarda da kal
  return (
    <form ref={ref} action={switchWorkshopAction} className="flex items-center gap-2">
      <input type="hidden" name="back" value={path} />
      <span className="text-xs font-medium text-slate-500">Atölye</span>
      <select
        name="workshop_id"
        defaultValue={current}
        key={current}
        onChange={() => ref.current?.requestSubmit()}
        className="rounded-lg border border-slate-300 bg-white py-1.5 pl-3 pr-8 text-sm font-semibold focus:border-brand-500"
      >
        {options.map((o, i) => (
          <option key={o.id} value={o.id}>
            {i < 3 ? `${'ABC'[i]} · ` : ''}
            {o.name} — {o.specialty}
          </option>
        ))}
      </select>
      <span className="text-[11px] text-slate-400">demo geçişi</span>
    </form>
  )
}
