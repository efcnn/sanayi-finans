import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  approveDeliveryAction,
  cancelJobAction,
  markDeliveredAction,
  respondOfferAction,
  sendOfferAction,
} from '@/app/actions'
import { ActionButton } from '@/components/ActionButton'
import { ApplyForm } from '@/components/ApplyForm'
import { InvoicePreview } from '@/components/InvoicePreview'
import { Badge, Card, DL, Empty, FitBadge, StatusBadge } from '@/components/ui'
import { JOB_STATUS_LABEL, JOB_STATUS_STEPS } from '@/lib/config'
import { accountOf, settlement } from '@/lib/credit'
import { fmtDate, fmtRange, relativeDay, tsToDate } from '@/lib/dates'
import { kredi, n0, tl } from '@/lib/format'
import { matchesForJob, workshopFitForJob } from '@/lib/matching'
import { requireWorkshopId } from '@/lib/session'
import { loadState, wsName } from '@/lib/state'

export default async function JobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const wid = await requireWorkshopId()
  const s = await loadState()
  const job = s.jobs.find((j) => j.id === id)
  if (!job) notFound()

  const isOwner = job.workshop_id === wid
  const isProvider = job.provider_id === wid
  const open = job.status === 'acik' || job.status === 'teklif'
  const offers = s.offers.filter((o) => o.job_id === job.id).sort((a, b) => b.created_at.localeCompare(a.created_at))
  const pendingOffers = offers.filter((o) => o.status === 'bekliyor')
  const myOffer = offers.find((o) => o.provider_id === wid && o.status === 'bekliyor')
  const matches = isOwner && open ? matchesForJob(s, job) : []
  const fit = !isOwner ? workshopFitForJob(s, wid, job) : null

  const previewRatio = job.credit_ratio ?? myOffer?.credit_ratio ?? pendingOffers[0]?.credit_ratio ?? matches[0]?.listing.credit_ratio ?? 100
  const st = settlement(job.total_amount, previewRatio)
  const buyerAcc = accountOf(job.workshop_id, s.ledger, s.jobs)
  const ledger = s.ledger.filter((e) => e.job_id === job.id)
  const stepIdx = JOB_STATUS_STEPS.indexOf(job.status as (typeof JOB_STATUS_STEPS)[number])

  const myListings = s.listings
    .filter((l) => l.workshop_id === wid && l.status === 'aktif' && l.machine_type === job.job_type)
    .map((l) => ({ id: l.id, label: `${l.machine_type} · ${fmtRange(l.start_date, l.end_date)}${l.daily_capacity ? ` · günde ${n0(l.daily_capacity)}` : ''}`, ratio: l.credit_ratio }))

  return (
    <>
      <div className="mb-2 text-sm">
        <Link href="/isler" className="text-slate-500 hover:underline">
          ← İşler
        </Link>
      </div>
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">{job.title}</h1>
            <StatusBadge status={job.status} />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {isOwner ? 'Sizin talebiniz' : `${wsName(s, job.workshop_id)} talebi`} · {job.job_type} · teslim {fmtDate(job.deadline)} ({relativeDay(job.deadline)})
          </p>
        </div>
        {isOwner && open && (
          <ActionButton action={cancelJobAction.bind(null, job.id)} className="btn-danger" confirmLabel="İptal edilsin mi?">
            İşi iptal et
          </ActionButton>
        )}
      </div>

      {job.status !== 'iptal' && (
        <ol className="mb-6 grid grid-cols-5 gap-2">
          {JOB_STATUS_STEPS.map((k, i) => (
            <li key={k} className={`rounded-lg border px-3 py-2 text-xs font-medium ${i < stepIdx ? 'border-brand-200 bg-brand-50 text-brand-700' : i === stepIdx ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 bg-white text-slate-400'}`}>
              <span className="tabular mr-1 opacity-70">{i + 1}.</span>
              {JOB_STATUS_LABEL[k]}
            </li>
          ))}
        </ol>
      )}

      <div className="grid grid-cols-[1.15fr_1fr] gap-6">
        <div className="space-y-6">
          <Card title="İş bilgileri">
            <DL
              items={[
                ['Talep eden', `${wsName(s, job.workshop_id)}`],
                ['İş tipi', job.job_type],
                ['Adet', `${n0(job.quantity)} adet`],
                ['Teslim', fmtDate(job.deadline)],
                ['Birim fiyat', job.unit_price ? `${tl(job.unit_price)}/adet` : '—'],
                ['Toplam (KDV hariç)', tl(job.total_amount)],
                ...(job.provider_id ? ([['Üstlenen', wsName(s, job.provider_id)], ['Kredi oranı', `%${job.credit_ratio} kredi + %${100 - (job.credit_ratio ?? 100)} TL`]] as [string, string][]) : []),
              ]}
            />
            {job.description && <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{job.description}</p>}
          </Card>

          {/* ---- İş sahibi: teklifler ve uygun kapasiteler ---- */}
          {isOwner && open && (
            <>
              <Card title={<>Gelen ve giden teklifler {pendingOffers.length > 0 && <Badge tone="amber">{pendingOffers.length} bekliyor</Badge>}</>}>
                {offers.length === 0 ? (
                  <Empty>Henüz teklif yok. Aşağıdaki uygun atölyelere teklif gönderebilirsiniz.</Empty>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {offers.map((o) => (
                      <li key={o.id} className="flex items-center justify-between gap-3 py-2.5">
                        <div className="min-w-0 text-sm">
                          <div className="font-medium">{wsName(s, o.provider_id)}</div>
                          <div className="text-xs text-slate-500">
                            {o.initiated_by === 'talep' ? 'Siz teklif gönderdiniz' : 'Atölye başvurdu'} · %{o.credit_ratio} kredi
                            {o.message && ` · “${o.message}”`}
                          </div>
                        </div>
                        {o.status === 'bekliyor' && o.initiated_by === 'saglayici' ? (
                          <div className="flex gap-2">
                            <ActionButton action={respondOfferAction.bind(null, o.id, true)} className="btn-primary !py-1 text-xs">
                              Kabul et
                            </ActionButton>
                            <ActionButton action={respondOfferAction.bind(null, o.id, false)} className="btn-secondary !py-1 text-xs">
                              Reddet
                            </ActionButton>
                          </div>
                        ) : (
                          <Badge tone={o.status === 'bekliyor' ? 'amber' : o.status === 'kabul' ? 'green' : 'slate'}>{o.status === 'bekliyor' ? 'Yanıt bekleniyor' : o.status === 'kabul' ? 'Kabul' : 'Reddedildi'}</Badge>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              <Card title="✦ Uygun boş kapasiteler" actions={<span className="text-xs text-slate-400">makine tipi · tarih · kapasite · teslim puanı</span>}>
                {matches.length === 0 ? (
                  <Empty>Şu an bu işe uygun boş kapasite ilanı yok. Yeni ilan geldiğinde panelinizde öneri olarak görünecek.</Empty>
                ) : (
                  <ul className="space-y-3">
                    {matches.map((m) => {
                      const sent = offers.some((o) => o.provider_id === m.listing.workshop_id && o.status === 'bekliyor')
                      return (
                        <li key={m.listing.id} className="rounded-lg border border-slate-200 p-3">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="text-sm font-semibold">
                                {m.provider?.name} <span className="font-normal text-slate-500">· {m.provider?.district}</span>
                              </div>
                              <div className="text-xs text-slate-600">
                                {fmtRange(m.listing.start_date, m.listing.end_date)} · {m.listing.daily_capacity ? `günde ${n0(m.listing.daily_capacity)} adet` : 'kapasite belirtilmemiş'} · %{m.listing.credit_ratio} kredi
                                {m.listing.unit_price ? ` · ${tl(m.listing.unit_price)}/adet` : ''}
                              </div>
                            </div>
                            <FitBadge score={m.fit.score} label={m.fit.label} />
                          </div>
                          <ul className="mt-2 flex flex-wrap gap-1.5">
                            {m.fit.reasons.map((r) => (
                              <li key={r} className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600">
                                {r}
                              </li>
                            ))}
                          </ul>
                          <div className="mt-2 flex justify-end">
                            {sent ? (
                              <Badge tone="amber">Teklif gönderildi</Badge>
                            ) : (
                              <ActionButton action={sendOfferAction.bind(null, job.id, m.listing.id)} className="btn-primary !py-1 text-xs">
                                Teklif gönder
                              </ActionButton>
                            )}
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </Card>
            </>
          )}

          {/* ---- Diğer atölyeler: uygunluk ve başvuru ---- */}
          {!isOwner && open && fit && (
            <Card title="Bu iş size uygun mu?" actions={<FitBadge score={fit.score} label={fit.label} />}>
              <ul className="mb-4 flex flex-wrap gap-1.5">
                {fit.reasons.map((r) => (
                  <li key={r} className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600">
                    {r}
                  </li>
                ))}
              </ul>
              {(() => {
                const incoming = pendingOffers.find((o) => o.provider_id === wid && o.initiated_by === 'talep')
                if (incoming)
                  return (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                      <p className="text-sm font-medium text-amber-900">
                        {wsName(s, job.workshop_id)} bu işi size teklif etti (%{incoming.credit_ratio} kredi).
                      </p>
                      <div className="mt-2 flex gap-2">
                        <ActionButton action={respondOfferAction.bind(null, incoming.id, true)}>Kabul et, üretime al</ActionButton>
                        <ActionButton action={respondOfferAction.bind(null, incoming.id, false)} className="btn-secondary">
                          Reddet
                        </ActionButton>
                      </div>
                    </div>
                  )
                if (myOffer) return <p className="text-sm text-amber-700">Teklifiniz iş sahibine iletildi (%{myOffer.credit_ratio} kredi). Yanıt bekleniyor.</p>
                return (
                  <>
                    {myListings.length === 0 && fit.score > 0 && (
                      <p className="mb-3 text-xs text-slate-500">
                        İpucu: önce <Link href="/ilanlar/yeni" className="text-brand-700 underline">boş kapasite ilanı</Link> verirseniz uygunluk puanınız artar.
                      </p>
                    )}
                    <ApplyForm jobId={job.id} listings={myListings} defaultRatio={100} />
                  </>
                )
              })()}
            </Card>
          )}

          {/* ---- Üretim, teslim, onay ---- */}
          {job.status === 'kabul' && (
            <Card title="Üretimde">
              <p className="text-sm text-slate-700">
                {wsName(s, job.provider_id)} işi {job.accepted_at ? fmtDate(tsToDate(job.accepted_at)) : ''} tarihinde kabul etti. Teslim tarihi {fmtDate(job.deadline)}.
              </p>
              {isProvider && (
                <div className="mt-3">
                  <ActionButton action={markDeliveredAction.bind(null, job.id)}>Teslim ettim</ActionButton>
                </div>
              )}
              {isOwner && <p className="mt-2 text-xs text-slate-500">Atölye teslim edince onayınız istenecek; kredi ancak onayla el değiştirir.</p>}
            </Card>
          )}

          {job.status === 'teslim' && (
            <Card title="Teslim edildi · onay bekleniyor">
              <p className="text-sm text-slate-700">
                {wsName(s, job.provider_id)} {job.delivered_at ? fmtDate(tsToDate(job.delivered_at)) : ''} tarihinde teslim etti.
              </p>
              {isOwner && (
                <div className="mt-3 space-y-3">
                  <div className={`rounded-lg p-3 text-sm ${buyerAcc.available >= st.credit ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-800'}`}>
                    Kredili kısım <b>{kredi(st.credit)}</b> · kullanılabilir krediniz <b>{kredi(buyerAcc.available)}</b> (bakiye {kredi(buyerAcc.balance)} + eksi limit {kredi(buyerAcc.limit)})
                    {buyerAcc.available >= st.credit ? ' ✓' : ' — yetersiz'}
                  </div>
                  <ActionButton action={approveDeliveryAction.bind(null, job.id)}>Teslimi onayla, krediyi aktar</ActionButton>
                  <p className="text-xs text-slate-500">Pilotta 48 saat itiraz süresi ve kısmi onay olacak; demoda onay anında aktarılır.</p>
                </div>
              )}
              {isProvider && <p className="mt-2 text-sm text-slate-500">İş sahibi onaylayınca {kredi(st.credit)} hesabınıza geçer.</p>}
            </Card>
          )}

          {job.status === 'onaylandi' && (
            <Card title="✓ Tamamlandı · kredi defterine yazıldı">
              <ul className="divide-y divide-slate-100 text-sm">
                {ledger.map((e) => (
                  <li key={e.id} className="flex items-center justify-between gap-3 py-2">
                    <div>
                      <div className="font-medium">
                        {e.kind === 'hizmet' ? `${wsName(s, e.from_workshop)} → ${wsName(s, e.to_workshop)}` : e.kind === 'teminat' ? 'Teminat havuzu' : `Komisyon · ${wsName(s, e.from_workshop)}`}
                      </div>
                      <div className="text-xs text-slate-500">{e.note}</div>
                    </div>
                    <div className="tabular text-right">
                      {e.credit_amount > 0 && <div className="font-semibold text-brand-700">{kredi(e.credit_amount)}</div>}
                      {e.cash_amount > 0 && <div className="text-xs text-slate-500">{tl(e.cash_amount)} nakit</div>}
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card title={job.status === 'onaylandi' ? 'e-Fatura (demo)' : `Fatura önizlemesi ve nakit etkisi · %${previewRatio} kredi`}>
            <InvoicePreview
              st={st}
              seller={job.provider_id ? wsName(s, job.provider_id) : isOwner ? 'Eşleşecek atölye' : wsName(s, wid)}
              buyer={wsName(s, job.workshop_id)}
              title={job.title}
              final={job.status === 'onaylandi'}
            />
          </Card>
          {(isOwner || isProvider) && job.status !== 'onaylandi' && (
            <Card title="Alıcının kredi durumu">
              <DL
                items={[
                  ['Bakiye', kredi(buyerAcc.balance)],
                  ['Son 90 günde verdiği hizmet', tl(buyerAcc.provided90)],
                  ['Eksi limit', `${kredi(buyerAcc.limit)} = min(%30 × ${tl(buyerAcc.provided90)}, ${kredi(100000)})`],
                  ['Kullanılabilir', kredi(buyerAcc.available)],
                ]}
              />
            </Card>
          )}
        </div>
      </div>
    </>
  )
}
