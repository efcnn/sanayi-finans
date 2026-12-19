export type Workshop = {
  id: string
  vkn: string
  name: string
  district: string | null
  specialty: string | null
  rating: number
  is_demo: boolean
  demo_order: number | null
  created_at: string
}

export type Machine = {
  id: string
  workshop_id: string
  type: string
  quantity: number | null
  daily_capacity: number | null
  brand_model: string | null
  description: string | null
  created_at: string
}

export type Listing = {
  id: string
  workshop_id: string
  machine_id: string | null
  machine_type: string
  start_date: string
  end_date: string
  daily_capacity: number | null
  unit_price: number | null
  credit_ratio: number
  description: string | null
  status: 'aktif' | 'kapali'
  created_at: string
}

export type JobStatus = 'acik' | 'teklif' | 'kabul' | 'teslim' | 'onaylandi' | 'iptal'

export type Job = {
  id: string
  workshop_id: string
  job_type: string
  title: string
  quantity: number
  deadline: string
  unit_price: number | null
  total_amount: number
  description: string | null
  status: JobStatus
  provider_id: string | null
  listing_id: string | null
  credit_ratio: number | null
  created_at: string
  accepted_at: string | null
  delivered_at: string | null
  approved_at: string | null
}

export type Offer = {
  id: string
  job_id: string
  provider_id: string
  listing_id: string | null
  initiated_by: 'talep' | 'saglayici'
  credit_ratio: number
  message: string | null
  status: 'bekliyor' | 'kabul' | 'red'
  created_at: string
}

export type LedgerEntry = {
  id: string
  job_id: string | null
  from_workshop: string | null
  to_workshop: string | null
  kind: 'hizmet' | 'komisyon' | 'teminat' | 'temerrut'
  credit_amount: number
  cash_amount: number
  note: string | null
  created_at: string
}

export type ActionResult = { ok: true; message?: string; redirectTo?: string } | { ok: false; error: string }
