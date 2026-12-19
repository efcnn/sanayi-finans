import { deleteMachineAction } from '@/app/actions'
import { ActionButton } from '@/components/ActionButton'
import { MachineForm } from '@/components/MachineForm'
import { Card, Empty, PageHeader } from '@/components/ui'
import { n0 } from '@/lib/format'
import { requireWorkshopId } from '@/lib/session'
import { loadState } from '@/lib/state'

export default async function MachinesPage() {
  const wid = await requireWorkshopId()
  const s = await loadState()
  const machines = s.machines.filter((m) => m.workshop_id === wid)
  const busyTypes = new Set(s.listings.filter((l) => l.workshop_id === wid && l.status === 'aktif').map((l) => l.machine_id))

  return (
    <>
      <PageHeader title="Makinelerim" subtitle="Makineleri tek tek girin. Boş kalacağı günleri “Boş kapasite” sayfasından ilan edersiniz." />
      <div className="grid grid-cols-[1fr_380px] gap-6">
        <Card title={`Kayıtlı makineler (${machines.length})`}>
          {machines.length === 0 ? (
            <Empty>Henüz makine yok. Sağdaki formdan ilk makinenizi ekleyin.</Empty>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
                  <th className="pb-2 font-medium">Tip</th>
                  <th className="pb-2 font-medium">Adet</th>
                  <th className="pb-2 font-medium">Günlük kapasite</th>
                  <th className="pb-2 font-medium">Marka / model</th>
                  <th className="pb-2 font-medium">Açıklama</th>
                  <th />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {machines.map((m) => (
                  <tr key={m.id} className="align-top">
                    <td className="py-2.5 font-medium">
                      {m.type}
                      {busyTypes.has(m.id) && <div className="text-[11px] font-normal text-brand-700">ilanda</div>}
                    </td>
                    <td className="tabular py-2.5">{m.quantity ?? <span className="text-slate-300">—</span>}</td>
                    <td className="tabular py-2.5">{m.daily_capacity ? `${n0(m.daily_capacity)} adet/gün` : <span className="text-slate-300">—</span>}</td>
                    <td className="py-2.5">{m.brand_model ?? <span className="text-slate-300">—</span>}</td>
                    <td className="py-2.5 text-slate-600">{m.description ?? <span className="text-slate-300">—</span>}</td>
                    <td className="py-2.5 text-right">
                      <ActionButton action={deleteMachineAction.bind(null, m.id)} className="btn-ghost !px-2 !py-1 text-xs" confirmLabel="Silinsin mi?">
                        Sil
                      </ActionButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
        <Card title="Makine ekle">
          <MachineForm />
        </Card>
      </div>
    </>
  )
}
