import { ListingForm } from '@/components/ListingForm'
import { Card, PageHeader } from '@/components/ui'
import { today } from '@/lib/dates'
import { requireWorkshopId } from '@/lib/session'
import { loadState } from '@/lib/state'

export default async function NewListingPage() {
  const wid = await requireWorkshopId()
  const s = await loadState()
  const machines = s.machines.filter((m) => m.workshop_id === wid)
  return (
    <>
      <PageHeader title="Boş makine ilan et" subtitle="Hangi makinen hangi tarihler arasında boş? Yazarak anlat ya da formu doldur." />
      <div className="max-w-3xl">
        <Card>
          <ListingForm machines={machines} today={today()} />
        </Card>
      </div>
    </>
  )
}
