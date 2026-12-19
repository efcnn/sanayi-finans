import { Chat } from '@/components/Chat'
import { PageHeader } from '@/components/ui'
import { requireWorkshopId } from '@/lib/session'
import { loadState } from '@/lib/state'

export default async function AssistantPage() {
  const wid = await requireWorkshopId()
  const s = await loadState()
  const ws = s.byId.get(wid)!
  return (
    <>
      <PageHeader title="Asistan" subtitle={`WhatsApp’a yazar gibi: boş makineni ya da yaptırmak istediğin işi anlat.`} />
      <Chat workshopName={ws.name} />
    </>
  )
}
