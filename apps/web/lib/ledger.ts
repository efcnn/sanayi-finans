import { settlement } from './credit'

type JobLike = { id: string; workshop_id: string; provider_id: string; total_amount: number; credit_ratio: number; title: string }

/** Teslim onayında kredi defterine yazılacak satırlar. */
export function approvalRows(job: JobLike, createdAt?: string) {
  const st = settlement(job.total_amount, job.credit_ratio)
  const at = createdAt ? { created_at: createdAt } : {}
  return [
    {
      job_id: job.id,
      from_workshop: job.workshop_id,
      to_workshop: job.provider_id,
      kind: 'hizmet',
      credit_amount: st.credit,
      cash_amount: st.tlPart,
      note: `${job.title} · %${st.ratio} kredi`,
      ...at,
    },
    {
      job_id: job.id,
      from_workshop: job.workshop_id,
      to_workshop: null,
      kind: 'komisyon',
      credit_amount: 0,
      cash_amount: st.buyerCommission,
      note: 'Alıcı komisyonu (%2,5, nakit)',
      ...at,
    },
    {
      job_id: job.id,
      from_workshop: job.provider_id,
      to_workshop: null,
      kind: 'komisyon',
      credit_amount: 0,
      cash_amount: st.sellerCommission,
      note: 'Satıcı komisyonu (%2,5, nakit)',
      ...at,
    },
    {
      job_id: job.id,
      from_workshop: null,
      to_workshop: null,
      kind: 'teminat',
      credit_amount: 0,
      cash_amount: st.pool,
      note: 'Komisyonun 1 puanı teminat havuzuna',
      ...at,
    },
  ]
}
