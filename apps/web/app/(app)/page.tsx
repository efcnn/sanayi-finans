import Link from 'next/link'
import { respondOfferAction } from '@/app/actions'
import { ActionButton } from '@/components/ActionButton'
import { MatchSuggestions } from '@/components/MatchSuggestions'
import { SpendSuggestionCard } from '@/components/SpendSuggestionCard'
import { Badge, Card, Empty, PageHeader, Stat, StatusBadge } from '@/components/ui'
import { accountOf } from '@/lib/credit'
import { fmtDate } from '@/lib/dates'
import { kredi, n0, tl } from '@/lib/format'
import { requireWorkshopId } from '@/lib/session'
import { loadState, wsName } from '@/lib/state'

export default async function PanelPage() {
  const wid = await requireWorkshopId()
  const s = await loadState()
  const ws = s.byId.get(wid)!
  const acc = accountOf(wid, s.ledger, s.jobs)

  const offersToMe = s.offers
    .filter((o) => o.status === 'bekliyor')
    .map((o) => ({ o, job: s.jobs.find((j) => j.id === o.job_id)! }))
    .filter(({ o, job }) => job && (o.initiated_by === 'talep' ? o.provider_id === wid : job.workshop_id === wid))
  const toDeliver = s.jobs.filter((j) => j.status === 'kabul' && j.provider_id === wid)
  const toApprove = s.jobs.filter((j) => j.status === 'teslim' && j.workshop_id === wid)
  const myListings = s.listings.filter((l) => l.workshop_id === wid && l.status === 'aktif')
  const myOpenJobs = s.jobs.filter((j) => j.workshop_id === wid && ['acik', 'teklif', 'kabul', 'teslim'].includes(j.status))
  const todoCount = offersToMe.length + toDeliver.length + toApprove.length

  return (
    <>
      <PageHeader
        title={`Merhaba, ${ws.name}`}
        subtitle={`${ws.specialty ?? 'Atölye'} · ${ws.district ?? ''} · VKN ${ws.vkn}`}
        actions={
          <>
            <Link href="/asistan" className="btn-secondary">
              ✦ Asistana yaz
            </Link>
            <Link href="/ilanlar/yeni" className="btn-secondary">
              Boş makine ilan et
            </Link>
            <Link href="/isler/yeni" className="btn-primary">
              İş yaz
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-4 gap-4">
        <Stat label="Kredi bakiyesi" value={kredi(acc.balance)} tone={acc.balance < 0 ? 'neg' : 'pos'} hint="1 kredi = 1 TL, nakde çevrilmez" />
        <Stat
          label="Kullanılabilir kredi"
          value={kredi(Math.max(0, acc.available))}
          hint={acc.isNew ? 'Yeni üyeye eksi limit yok' : `Eksi limit ${kredi(acc.limit)}`}
        />
        <Stat label="Aktif boş kapasite ilanım" value={myListings.length} hint={<Link className="text-brand-700 hover:underline" href="/ilanlar">İlanlara git →</Link>} />
        <Stat label="Süren işlerim" value={myOpenJobs.length} hint={<Link className="text-brand-700 hover:underline" href="/isler?filtre=benim">İşlerime git →</Link>} />
      </div>

      <div className="mt-6 grid grid-cols-[1.4fr_1fr] gap-6">
        <div className="space-y-6">
          <SpendSuggestionCard />
          <MatchSuggestions />
        </div>

        <Card title={<>Bekleyen işlemler {todoCount > 0 && <Badge tone="amber">{todoCount}</Badge>}</>}>
          {todoCount === 0 ? (
            <Empty>Şu an yanıt bekleyen bir şey yok.</Empty>
          ) : (
            <ul className="space-y-3">
              {offersToMe.map(({ o, job }) => (
                <li key={o.id} className="rounded-lg border border-amber-200 bg-amber-50/50 p-3">
                  <div className="text-xs font-medium text-amber-700">{o.initiated_by === 'talep' ? 'Size iş teklifi geldi' : 'İşinize teklif geldi'}</div>
                  <Link href={`/isler/${job.id}`} className="mt-0.5 block text-sm font-semibold hover:underline">
                    {job.title}
                  </Link>
                  <div className="mt-0.5 text-xs text-slate-600">
                    {o.initiated_by === 'talep' ? wsName(s, job.workshop_id) : wsName(s, o.provider_id)} · {tl(job.total_amount)} · %{o.credit_ratio} kredi · teslim {fmtDate(job.deadline)}
                  </div>
                  {o.message && <p className="mt-1 text-xs italic text-slate-600">“{o.message}”</p>}
                  <div className="mt-2 flex gap-2">
                    <ActionButton action={respondOfferAction.bind(null, o.id, true)} className="btn-primary !py-1 text-xs">
                      Kabul et
                    </ActionButton>
                    <ActionButton action={respondOfferAction.bind(null, o.id, false)} className="btn-secondary !py-1 text-xs">
                      Reddet
                    </ActionButton>
                  </div>
                </li>
              ))}
              {toDeliver.map((j) => (
                <li key={j.id} className="rounded-lg border border-violet-200 bg-violet-50/50 p-3">
                  <div className="text-xs font-medium text-violet-700">Üretimde · teslim edince bildir</div>
                  <Link href={`/isler/${j.id}`} className="mt-0.5 block text-sm font-semibold hover:underline">
                    {j.title}
                  </Link>
                  <div className="mt-0.5 text-xs text-slate-600">
                    {wsName(s, j.workshop_id)} · {n0(j.quantity)} adet · teslim {fmtDate(j.deadline)}
                  </div>
                </li>
              ))}
              {toApprove.map((j) => (
                <li key={j.id} className="rounded-lg border border-brand-200 bg-brand-50/50 p-3">
                  <div className="text-xs font-medium text-brand-700">Teslim edildi · onayınızı bekliyor</div>
                  <Link href={`/isler/${j.id}`} className="mt-0.5 block text-sm font-semibold hover:underline">
                    {j.title}
                  </Link>
                  <div className="mt-0.5 text-xs text-slate-600">
                    {wsName(s, j.provider_id)} · {tl(j.total_amount)} · %{j.credit_ratio} kredi
                  </div>
                </li>
              ))}
            </ul>
          )}

          {myOpenJobs.length > 0 && (
            <div className="mt-6">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Taleplerim</h3>
              <ul className="divide-y divide-slate-100">
                {myOpenJobs.map((j) => (
                  <li key={j.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                    <Link href={`/isler/${j.id}`} className="truncate hover:underline">
                      {j.title}
                    </Link>
                    <StatusBadge status={j.status} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      </div>
    </>
  )
}
