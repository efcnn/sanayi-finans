import { JobForm } from '@/components/JobForm'
import { Card, PageHeader } from '@/components/ui'
import { today } from '@/lib/dates'
import { requireWorkshopId } from '@/lib/session'

export default async function NewJobPage() {
  await requireWorkshopId()
  return (
    <>
      <PageHeader title="İş yaz" subtitle="Kapasiten yetmiyorsa işi yaz; yapay zekâ boş makinesi olan atölyeleri bulsun." />
      <div className="max-w-3xl">
        <Card>
          <JobForm today={today()} />
        </Card>
      </div>
    </>
  )
}
