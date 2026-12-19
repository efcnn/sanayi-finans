import Link from 'next/link'
import type { ReactNode } from 'react'
import { JOB_STATUS_LABEL } from '@/lib/config'

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
    </div>
  )
}

export function Card({ children, className = '', title, actions }: { children: ReactNode; className?: string; title?: ReactNode; actions?: ReactNode }) {
  return (
    <section className={`card ${className}`}>
      {title && (
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-3">
          <h2 className="text-sm font-semibold text-slate-800">{title}</h2>
          {actions}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  )
}

const TONES = {
  slate: 'bg-slate-100 text-slate-700',
  brand: 'bg-brand-100 text-brand-800',
  amber: 'bg-amber-100 text-amber-800',
  blue: 'bg-sky-100 text-sky-800',
  green: 'bg-emerald-100 text-emerald-800',
  red: 'bg-red-100 text-red-700',
  violet: 'bg-violet-100 text-violet-800',
} as const

export function Badge({ children, tone = 'slate' }: { children: ReactNode; tone?: keyof typeof TONES }) {
  return <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ${TONES[tone]}`}>{children}</span>
}

const STATUS_TONE: Record<string, keyof typeof TONES> = {
  acik: 'blue',
  teklif: 'amber',
  kabul: 'violet',
  teslim: 'brand',
  onaylandi: 'green',
  iptal: 'slate',
}

export function StatusBadge({ status }: { status: string }) {
  return <Badge tone={STATUS_TONE[status] ?? 'slate'}>{JOB_STATUS_LABEL[status] ?? status}</Badge>
}

export function FitBadge({ score, label }: { score: number; label: string }) {
  const tone = score >= 80 ? 'green' : score >= 55 ? 'brand' : score > 0 ? 'amber' : 'slate'
  return (
    <Badge tone={tone}>
      {label}
      {score > 0 && <span className="tabular opacity-70">· {score}</span>}
    </Badge>
  )
}

export function AiBadge({ source }: { source: 'ai' | 'kural' }) {
  return source === 'ai' ? <Badge tone="violet">✦ Yapay zekâ</Badge> : <Badge tone="slate">Kural tabanlı</Badge>
}

export function Stat({ label, value, hint, tone }: { label: string; value: ReactNode; hint?: ReactNode; tone?: 'pos' | 'neg' }) {
  return (
    <div className="card p-4">
      <div className="text-xs font-medium text-slate-500">{label}</div>
      <div className={`tabular mt-1 text-2xl font-semibold ${tone === 'pos' ? 'text-emerald-700' : tone === 'neg' ? 'text-red-700' : ''}`}>{value}</div>
      {hint && <div className="mt-1 text-xs text-slate-500">{hint}</div>}
    </div>
  )
}

export function Empty({ children, action }: { children: ReactNode; action?: { href: string; label: string } }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500">
      {children}
      {action && (
        <div className="mt-3">
          <Link href={action.href} className="btn-secondary">
            {action.label}
          </Link>
        </div>
      )}
    </div>
  )
}

export function DL({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
      {items.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-slate-500">{k}</dt>
          <dd className="tabular font-medium">{v}</dd>
        </div>
      ))}
    </dl>
  )
}
