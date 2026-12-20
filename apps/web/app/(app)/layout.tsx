'use client'

import Link from 'next/link'
import { Suspense } from 'react'
import { logoutAction } from '@/app/actions'
import { Logo } from '@/components/Logo'
import { NavLinks } from '@/components/NavLinks'
import { ResetDemoButton } from '@/components/ResetDemoButton'
import { WorkshopSwitcher } from '@/components/WorkshopSwitcher'
import { accountOf } from '@/lib/credit'
import { kredi } from '@/lib/format'
import { useApp } from '@/lib/useApp'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const app = useApp()
  if (!app) return <div className="grid min-h-screen place-items-center text-sm text-slate-400">Yükleniyor…</div>
  const { s, ws } = app
  const acc = accountOf(ws.id, s.ledger, s.jobs)

  // Yanıt bekleyen işlemler (rozet için)
  const todo =
    s.offers.filter((o) => {
      if (o.status !== 'bekliyor') return false
      const job = s.jobs.find((j) => j.id === o.job_id)
      return o.initiated_by === 'talep' ? o.provider_id === ws.id : job?.workshop_id === ws.id
    }).length +
    s.jobs.filter((j) => (j.status === 'kabul' && j.provider_id === ws.id) || (j.status === 'teslim' && j.workshop_id === ws.id)).length

  const demos = s.workshops.filter((w) => w.is_demo || w.id === ws.id).sort((a, b) => (a.demo_order ?? 99) - (b.demo_order ?? 99))

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col border-r border-slate-200 bg-white">
        <div className="px-5 py-5">
          <Logo />
        </div>
        <NavLinks todo={todo} />
        <div className="mt-auto space-y-2 border-t border-slate-100 p-3">
          <Link
            href="/sunum"
            className="flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            ▶ Slayta geç
          </Link>
          <ResetDemoButton />
          <form action={logoutAction}>
            <button className="w-full rounded-md px-2 py-1 text-left text-xs font-medium text-slate-500 hover:bg-slate-100">⎋ Çıkış</button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-8 py-3 backdrop-blur">
          <WorkshopSwitcher current={ws.id} options={demos.map((w) => ({ id: w.id, name: w.name, specialty: w.specialty ?? '' }))} />
          <div className="flex items-center gap-3 text-sm">
            <span className="text-slate-500">Bakiye</span>
            <span className={`tabular rounded-lg px-2.5 py-1 font-semibold ${acc.balance < 0 ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>{kredi(acc.balance)}</span>
            <span className="text-slate-500">Eksi limit</span>
            <span className="tabular rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-700">{kredi(acc.limit)}</span>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-8 py-8">
          <Suspense>{children}</Suspense>
        </main>
      </div>
    </div>
  )
}
