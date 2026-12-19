import Link from 'next/link'
import { Card, Empty, FitBadge, PageHeader, StatusBadge } from '@/components/ui'
import { MACHINE_TYPES } from '@/lib/config'
import { fmtDate } from '@/lib/dates'
import { n0, tl } from '@/lib/format'
import { workshopFitForJob } from '@/lib/matching'
import { requireWorkshopId } from '@/lib/session'
import { loadState, wsName } from '@/lib/state'

const TABS = [
  { key: 'acik', label: 'Açık işler' },
  { key: 'benim', label: 'Benim işlerim' },
  { key: 'yaptigim', label: 'Üstlendiklerim' },
  { key: 'tumu', label: 'Tüm işler' },
]

export default async function JobsPage({ searchParams }: { searchParams: Promise<{ filtre?: string; tip?: string }> }) {
  const sp = await searchParams
  const tab = sp.filtre ?? 'acik'
  const wid = await requireWorkshopId()
  const s = await loadState()

  let jobs = s.jobs.filter((j) => j.status !== 'iptal' || tab !== 'acik')
  if (tab === 'acik') jobs = jobs.filter((j) => j.status === 'acik' || j.status === 'teklif')
  if (tab === 'benim') jobs = jobs.filter((j) => j.workshop_id === wid)
  if (tab === 'yaptigim') jobs = jobs.filter((j) => j.provider_id === wid || s.offers.some((o) => o.job_id === j.id && o.provider_id === wid))
  if (sp.tip) jobs = jobs.filter((j) => j.job_type === sp.tip)

  const rows = jobs
    .map((j) => ({ j, fit: workshopFitForJob(s, wid, j), offered: s.offers.some((o) => o.job_id === j.id && o.provider_id === wid && o.status === 'bekliyor') }))
    .sort((a, b) => {
      if (tab === 'acik') return b.fit.score - a.fit.score || a.j.deadline.localeCompare(b.j.deadline)
      return b.j.created_at.localeCompare(a.j.created_at)
    })

  const link = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams()
    const merged = { filtre: sp.filtre, tip: sp.tip, ...patch }
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v)
    return `/isler?${p.toString()}`
  }

  return (
    <>
      <PageHeader
        title="İşler"
        subtitle="Her atölye tüm işleri görür; liste size uygunluğa göre sıralanır."
        actions={
          <Link href="/isler/yeni" className="btn-primary">
            İş yaz
          </Link>
        }
      />
      <div className="mb-4 flex flex-wrap items-center gap-1.5 text-sm">
        {TABS.map((t) => (
          <Link key={t.key} href={link({ filtre: t.key })} className={`rounded-full px-3 py-1 ${tab === t.key ? 'bg-ink text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>
            {t.label}
          </Link>
        ))}
        <span className="mx-2 h-4 w-px bg-slate-300" />
        {MACHINE_TYPES.map((t) => (
          <Link key={t} href={link({ tip: sp.tip === t ? undefined : t })} className={`rounded-full px-2.5 py-1 text-xs ${sp.tip === t ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>
            {t}
          </Link>
        ))}
      </div>

      <Card>
        {rows.length === 0 ? (
          <Empty action={{ href: '/isler/yeni', label: 'İş yaz' }}>Bu filtrede iş yok.</Empty>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
                <th className="pb-2 font-medium">İş</th>
                <th className="pb-2 font-medium">Talep eden</th>
                <th className="pb-2 text-right font-medium">Adet</th>
                <th className="pb-2 font-medium pl-4">Teslim</th>
                <th className="pb-2 text-right font-medium">Tutar</th>
                <th className="pb-2 font-medium pl-4">Durum</th>
                <th className="pb-2 font-medium">Size uygunluk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map(({ j, fit, offered }) => (
                <tr key={j.id} className="hover:bg-slate-50">
                  <td className="py-2.5">
                    <Link href={`/isler/${j.id}`} className="font-medium hover:underline">
                      {j.title}
                    </Link>
                    <div className="text-xs text-slate-500">{j.job_type}</div>
                  </td>
                  <td className="py-2.5">{j.workshop_id === wid ? <span className="font-medium text-brand-700">Siz</span> : wsName(s, j.workshop_id)}</td>
                  <td className="tabular py-2.5 text-right">{n0(j.quantity)}</td>
                  <td className="py-2.5 pl-4">{fmtDate(j.deadline)}</td>
                  <td className="tabular py-2.5 text-right">{tl(j.total_amount)}</td>
                  <td className="py-2.5 pl-4">
                    <StatusBadge status={j.status} />
                  </td>
                  <td className="py-2.5">
                    {j.workshop_id === wid ? (
                      <span className="text-xs text-slate-400">—</span>
                    ) : offered ? (
                      <span className="text-xs font-medium text-amber-700">Teklif verdiniz</span>
                    ) : (
                      <span title={fit.reasons.join(' · ')}>
                        <FitBadge score={fit.score} label={fit.label} />
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </>
  )
}
