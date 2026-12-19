import Link from 'next/link'
import { Card, PageHeader, Stat } from '@/components/ui'
import { fmtDateShort, tsToDate } from '@/lib/dates'
import { kredi, pct, tl } from '@/lib/format'
import { computeKpis } from '@/lib/kpi'
import { requireWorkshopId } from '@/lib/session'
import { loadState, wsName } from '@/lib/state'

export default async function DashboardPage() {
  await requireWorkshopId()
  const s = await loadState()
  const k = computeKpis(s)
  const recent = s.jobs
    .filter((j) => j.status === 'onaylandi' && j.approved_at)
    .sort((a, b) => b.approved_at!.localeCompare(a.approved_at!))
    .slice(0, 8)

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Kredi dolaşıyor mu, kim ne kazanıyor? Ağın tamamı için." />

      <div className="grid grid-cols-5 gap-4">
        <Stat label="Eşleşme oranı" value={pct(k.matchRate)} hint={`${k.matchedCount} / ${k.jobCount} talep eşleşti`} />
        <Stat label="Kredi devir süresi" value={`${k.turnoverDays.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} gün`} hint="Kazanılan kredi ortalama kaç günde harcanıyor" />
        <Stat label="Değerlendirilen atıl kapasite" value={tl(k.idleValue)} hint="Boş kalacak makinelerde üretilen işin değeri" tone="pos" />
        <Stat label="Kaçınılan finansman maliyeti" value={tl(k.avoided)} hint="90 gün banka kredisi − ödenen komisyon" tone="pos" />
        <Stat label="Temerrüt oranı" value={pct(k.defaultRate, 1)} hint={`${kredi(k.defaulted)} teminat havuzundan karşılandı`} />
      </div>

      <div className="mt-4 grid grid-cols-4 gap-4">
        <Stat label="Toplam kredili hacim" value={kredi(k.creditVolume)} hint={`${k.approvedCount} tamamlanan iş`} />
        <Stat label="Platform komisyonu (nakit)" value={tl(k.commission)} hint="Kredili kısmın %5’i" />
        <Stat label="Teminat havuzu" value={tl(k.pool)} hint="Komisyonun 1 puanı" />
        <Stat label="Aktif ilan / açık iş" value={`${k.activeListings} / ${k.openJobs}`} hint="Şu an eşleşmeyi bekleyen" />
      </div>

      <Card className="mt-6" title="Son tamamlanan işler">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
              <th className="pb-2 font-medium">Onay</th>
              <th className="pb-2 font-medium">İş</th>
              <th className="pb-2 font-medium">Hizmet veren → alan</th>
              <th className="pb-2 text-right font-medium">Tutar</th>
              <th className="pb-2 text-right font-medium">Kredi payı</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {recent.map((j) => (
              <tr key={j.id}>
                <td className="py-2 text-slate-500">{fmtDateShort(tsToDate(j.approved_at!))}</td>
                <td className="py-2">
                  <Link href={`/isler/${j.id}`} className="hover:underline">
                    {j.title}
                  </Link>
                </td>
                <td className="py-2 text-slate-600">
                  {wsName(s, j.provider_id)} → {wsName(s, j.workshop_id)}
                </td>
                <td className="tabular py-2 text-right">{tl(j.total_amount)}</td>
                <td className="tabular py-2 text-right">%{j.credit_ratio}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  )
}
