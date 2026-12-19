import Link from 'next/link'
import { closeListingAction } from '@/app/actions'
import { ActionButton } from '@/components/ActionButton'
import { RequestFromListing } from '@/components/RequestFromListing'
import { Badge, Card, Empty, FitBadge, PageHeader } from '@/components/ui'
import { MACHINE_TYPES } from '@/lib/config'
import { fmtDate, fmtRange, today } from '@/lib/dates'
import { n0, tl } from '@/lib/format'
import { scoreListingForJob } from '@/lib/matching'
import { requireWorkshopId } from '@/lib/session'
import { loadState, wsName } from '@/lib/state'

export default async function ListingsPage({ searchParams }: { searchParams: Promise<{ tip?: string; yeni?: string; ilan?: string; filtre?: string }> }) {
  const sp = await searchParams
  const wid = await requireWorkshopId()
  const s = await loadState()
  const now = today()

  let listings = s.listings.filter((l) => l.status === 'aktif' && l.end_date >= now)
  if (sp.filtre === 'benim') listings = listings.filter((l) => l.workshop_id === wid)
  if (sp.tip) listings = listings.filter((l) => l.machine_type === sp.tip)
  // Öneriden gelinen ilan en üstte, sonra kendi ilanların, sonra tarihe göre
  const rank = (l: (typeof listings)[number]) => (l.id === sp.ilan ? 2 : l.workshop_id === wid ? 1 : 0)
  listings.sort((a, b) => rank(b) - rank(a) || a.start_date.localeCompare(b.start_date))

  const fresh = sp.yeni ? s.listings.find((l) => l.id === sp.yeni) : undefined
  const freshJobs = fresh
    ? s.jobs
        .filter((j) => (j.status === 'acik' || j.status === 'teklif') && j.workshop_id !== wid)
        .map((j) => ({ j, fit: scoreListingForJob(j, fresh, s.byId.get(wid)) }))
        .filter((x) => x.fit.score > 0)
        .sort((a, b) => b.fit.score - a.fit.score)
    : []

  const q = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams()
    const merged = { tip: sp.tip, filtre: sp.filtre, ...patch }
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v)
    const str = p.toString()
    return str ? `/ilanlar?${str}` : '/ilanlar'
  }

  return (
    <>
      <PageHeader
        title="Boş kapasite"
        subtitle="Ağdaki atölyelerin boş makine ilanları. Kendi ilanların en üstte."
        actions={
          <Link href="/ilanlar/yeni" className="btn-primary">
            Boş makine ilan et
          </Link>
        }
      />

      {fresh && (
        <Card className="mb-6 border-brand-200 bg-brand-50/40" title={`✓ İlanın yayında: ${fresh.machine_type}, ${fmtRange(fresh.start_date, fresh.end_date)}`}>
          {freshJobs.length === 0 ? (
            <p className="text-sm text-slate-600">Şu an bu kapasiteye uyan açık iş yok. Uygun bir iş yazıldığında panelinde öneri olarak göreceksin.</p>
          ) : (
            <>
              <p className="mb-3 text-sm text-slate-600">Bu kapasiteye uyan açık işler:</p>
              <ul className="divide-y divide-slate-100">
                {freshJobs.slice(0, 5).map(({ j, fit }) => (
                  <li key={j.id} className="flex items-center justify-between gap-3 py-2">
                    <div className="min-w-0">
                      <div className="text-sm font-medium">{j.title}</div>
                      <div className="text-xs text-slate-500">
                        {wsName(s, j.workshop_id)} · teslim {fmtDate(j.deadline)} · {tl(j.total_amount)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <FitBadge score={fit.score} label={fit.label} />
                      <Link href={`/isler/${j.id}`} className="btn-secondary !py-1 text-xs">
                        Bu işi yapabilirim →
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-1.5 text-sm">
        <Link href={q({ filtre: undefined })} className={`rounded-full px-3 py-1 ${!sp.filtre ? 'bg-ink text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>
          Tümü
        </Link>
        <Link href={q({ filtre: 'benim' })} className={`rounded-full px-3 py-1 ${sp.filtre === 'benim' ? 'bg-ink text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>
          Benim ilanlarım
        </Link>
        <span className="mx-2 h-4 w-px bg-slate-300" />
        <Link href={q({ tip: undefined })} className={`rounded-full px-3 py-1 text-xs ${!sp.tip ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>
          Tüm tipler
        </Link>
        {MACHINE_TYPES.map((t) => (
          <Link key={t} href={q({ tip: t })} className={`rounded-full px-3 py-1 text-xs ${sp.tip === t ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>
            {t}
          </Link>
        ))}
      </div>

      {listings.length === 0 ? (
        <Empty action={{ href: '/ilanlar/yeni', label: 'Boş makine ilan et' }}>Bu filtrede aktif ilan yok.</Empty>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {listings.map((l) => {
            const mine = l.workshop_id === wid
            const ws = s.byId.get(l.workshop_id)
            return (
              <div key={l.id} className={`card p-4 ${sp.ilan === l.id ? 'ring-2 ring-amber-400' : ''} ${mine ? 'border-brand-200' : ''}`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-semibold">{l.machine_type}</span>
                      {mine && <Badge tone="brand">Senin ilanın</Badge>}
                    </div>
                    <div className="text-sm text-slate-600">
                      {ws?.name} · {ws?.district} · ★ {ws?.rating.toLocaleString('tr-TR')}
                    </div>
                  </div>
                  <Badge tone="green">%{l.credit_ratio} kredi</Badge>
                </div>
                <div className="tabular mt-3 grid grid-cols-3 gap-2 text-sm">
                  <div>
                    <div className="text-xs text-slate-500">Boş</div>
                    <div className="font-medium">{fmtRange(l.start_date, l.end_date)}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Kapasite</div>
                    <div className="font-medium">{l.daily_capacity ? `${n0(l.daily_capacity)} adet/gün` : '—'}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Birim fiyat</div>
                    <div className="font-medium">{l.unit_price ? `${tl(l.unit_price)}/adet` : 'Görüşülür'}</div>
                  </div>
                </div>
                {l.description && <p className="mt-2 text-sm text-slate-600">{l.description}</p>}
                <div className="mt-3 flex justify-end">
                  {mine ? (
                    <ActionButton action={closeListingAction.bind(null, l.id)} className="btn-ghost !py-1 text-xs" confirmLabel="Kapatılsın mı?">
                      İlanı kapat
                    </ActionButton>
                  ) : (
                    <RequestFromListing listingId={l.id} defaultOpen={sp.ilan === l.id} machineType={l.machine_type} endDate={l.end_date} unitPrice={l.unit_price} today={now} />
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}
