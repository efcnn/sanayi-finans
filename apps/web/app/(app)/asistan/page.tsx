'use client'

import { Chat } from '@/components/Chat'
import { PageHeader } from '@/components/ui'
import { useApp } from '@/lib/useApp'

export default function AssistantPage() {
  const app = useApp()
  if (!app) return null
  const { wid } = app
  const { s } = app
  const ws = s.byId.get(wid)!
  return (
    <>
      <PageHeader title="Asistan" subtitle={`WhatsApp’a yazar gibi: boş makineni ya da yaptırmak istediğin işi anlat.`} />
      <Chat workshopName={ws.name} />
    </>
  )
}
