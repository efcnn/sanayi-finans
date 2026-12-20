'use client'

import { JobForm } from '@/components/JobForm'
import { Card, PageHeader } from '@/components/ui'
import { today } from '@/lib/dates'
import { useApp } from '@/lib/useApp'

export default function NewJobPage() {
  const app = useApp()
  if (!app) return null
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
