import { Badge, Card, PageHeader, Stat } from '@/components/ui'
import { RULES } from '@/lib/config'
import { accountOf, poolBalance } from '@/lib/credit'
import { fmtDateShort, tsToDate } from '@/lib/dates'
import { kredi, tl } from '@/lib/format'
import { requireWorkshopId } from '@/lib/session'
import { loadState, wsName } from '@/lib/state'

const KIND_LABEL: Record<string, string> = { hizmet: 'Hizmet', komisyon: 'Komisyon', teminat: 'Teminat', temerrut: 'Temerrüt' }

export default async function LedgerPage() {
  const wid = await requireWorkshopId()
  const s = await loadState()
  const acc = accountOf(wid, s.ledger, s.jobs)
  const pool = poolBalance(s.ledger)
  const mine = s.ledger.filter((e) => e.from_workshop === wid || e.to_workshop === wid).sort((a, b) => b.created_at.localeCompare(a.created_at))
  const accounts = s.workshops
    .map((w) => ({ w, a: accountOf(w.id, s.ledger, s.jobs) }))
    .sort((x, y) => y.a.balance - x.a.balance)

  const rules: [string, string][] = [
    ['1 TL = 1 kredi', 'Kredi TL’ye sabit; döviz yok, nakde çevrilmez.'],
    ['Onayla aktarım', 'Kredi yalnızca iş sahibi teslimi onaylayınca el değiştirir.'],
    ['Hibrit ödeme', `Satıcı kredi kabul oranını seçer (%${RULES.minCreditRatio}–%${RULES.maxCreditRatio}); kalanı TL ödenir.`],
    ['Eksi limit', `Yeni üyeye limit yok; limit = min(son ${RULES.limitWindowDays} günde verilen hizmetin %${RULES.limitRatio * 100}’u, ${kredi(RULES.negativeLimitCap)}).`],
    ['Artı bakiye tavanı', `${kredi(RULES.positiveCap)}; ${kredi(RULES.spendSuggestThreshold)} üstünde yapay zekâ harcama önerisi getirir.`],
    ['Komisyon', `Kredili kısmın %${RULES.commissionRate * 100}’i, nakit (alıcı %2,5 + satıcı %2,5). 1 puanı teminat havuzuna gider.`],
    ['Teminat havuzu', 'Temerrüt havuzdan karşılanır; batan üyenin borcu diğer üyelere yıkılmaz.'],
  ]

  return (
    <>
      <PageHeader title="Kredi defteri" subtitle="Her hareket tek defterde. Bakiye = kazanılan kredi − harcanan kredi." />

      <div className="grid grid-cols-4 gap-4">
        <Stat label="Bakiyeniz" value={kredi(acc.balance)} tone={acc.balance < 0 ? 'neg' : 'pos'} />
        <Stat label="Eksi limitiniz" value={kredi(acc.limit)} hint={acc.isNew ? 'Yeni üye: geçmiş hizmet yok' : `min(%30 × ${tl(acc.provided90)}, ${kredi(RULES.negativeLimitCap)})`} />
        <Stat label="Kullanılabilir" value={kredi(Math.max(0, acc.available))} hint="bakiye + eksi limit" />
        <div className="card p-4">
          <div className="text-xs font-medium text-slate-500">Artı bakiye tavanı</div>
          <div className="tabular mt-1 text-2xl font-semibold">%{Math.round(acc.capUsage * 100)}</div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
            <div className={`h-full rounded-full ${acc.nearCap ? 'bg-amber-500' : 'bg-brand-500'}`} style={{ width: `${Math.min(100, acc.capUsage * 100)}%` }} />
          </div>
          <div className="mt-1 text-xs text-slate-500">tavan {kredi(RULES.positiveCap)}</div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-[1.3fr_1fr] gap-6">
        <Card title="Hareketleriniz">
          {mine.length === 0 ? (
            <p className="text-sm text-slate-500">Henüz hareket yok.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
                  <th className="pb-2 font-medium">Tarih</th>
                  <th className="pb-2 font-medium">Açıklama</th>
                  <th className="pb-2 text-right font-medium">Kredi</th>
                  <th className="pb-2 text-right font-medium">Nakit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mine.map((e) => {
                  const incoming = e.to_workshop === wid
                  return (
                    <tr key={e.id}>
                      <td className="py-2 text-slate-500">{fmtDateShort(tsToDate(e.created_at))}</td>
                      <td className="py-2">
                        <div className="flex items-center gap-1.5">
                          <Badge tone={e.kind === 'hizmet' ? 'brand' : e.kind === 'temerrut' ? 'red' : 'slate'}>{KIND_LABEL[e.kind]}</Badge>
                          <span className="truncate">{e.kind === 'hizmet' ? (incoming ? `${wsName(s, e.from_workshop)} ödedi` : `${wsName(s, e.to_workshop)} hizmeti`) : ''}</span>
                        </div>
                        <div className="text-xs text-slate-500">{e.note}</div>
                      </td>
                      <td className={`tabular py-2 text-right font-semibold ${e.credit_amount === 0 ? 'text-slate-300' : incoming ? 'text-emerald-700' : 'text-red-700'}`}>
                        {e.credit_amount === 0 ? '—' : `${incoming ? '+' : '−'}${kredi(e.credit_amount)}`}
                      </td>
                      <td className="tabular py-2 text-right text-slate-600">{e.cash_amount ? tl(e.cash_amount) : '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </Card>

        <div className="space-y-6">
          <Card title="Ağdaki bakiyeler" actions={<span className="text-xs text-slate-500">Teminat havuzu: <b className="tabular">{tl(pool)}</b></span>}>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
                  <th className="pb-2 font-medium">Atölye</th>
                  <th className="pb-2 text-right font-medium">Bakiye</th>
                  <th className="pb-2 text-right font-medium">Limit</th>
                  <th className="pb-2 pl-3 font-medium">Durum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {accounts.map(({ w, a }) => {
                  const usage = a.balance < 0 && a.limit > 0 ? -a.balance / a.limit : 0
                  return (
                    <tr key={w.id} className={w.id === wid ? 'bg-brand-50/50' : ''}>
                      <td className="py-1.5">{w.name}</td>
                      <td className={`tabular py-1.5 text-right font-medium ${a.balance < 0 ? 'text-red-700' : 'text-emerald-700'}`}>{kredi(a.balance)}</td>
                      <td className="tabular py-1.5 text-right text-slate-500">{kredi(a.limit)}</td>
                      <td className="py-1.5 pl-3">
                        {!w.is_demo && a.balance === 0 && a.isNew ? (
                          <Badge>Yeni / pasif</Badge>
                        ) : usage >= 0.9 ? (
                          <Badge tone="red">Limit dolmak üzere</Badge>
                        ) : a.nearCap ? (
                          <Badge tone="amber">Tavana yakın</Badge>
                        ) : a.balance >= RULES.spendSuggestThreshold ? (
                          <Badge tone="violet">Harcama önerisi</Badge>
                        ) : (
                          <Badge tone="green">Normal</Badge>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </Card>

          <Card title="Kredi kuralları (pilot önerisi)">
            <dl className="space-y-2 text-sm">
              {rules.map(([k, v]) => (
                <div key={k}>
                  <dt className="font-medium">{k}</dt>
                  <dd className="text-slate-600">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>
      </div>
    </>
  )
}
