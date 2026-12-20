'use client'

import { ListingForm } from '@/components/ListingForm'
import { Card, PageHeader } from '@/components/ui'
import { today } from '@/lib/dates'
import { useApp } from '@/lib/useApp'

export default function NewListingPage() {
  const app = useApp()
  if (!app) return null
  const { wid } = app
  const { s } = app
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
