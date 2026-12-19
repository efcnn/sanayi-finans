'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const ITEMS = [
  { href: '/', label: 'Panel', icon: '▦' },
  { href: '/asistan', label: 'Asistan', icon: '✦' },
  { href: '/isler', label: 'İşler', icon: '▤' },
  { href: '/ilanlar', label: 'Boş kapasite', icon: '◷' },
  { href: '/makineler', label: 'Makinelerim', icon: '⚙' },
  { href: '/defter', label: 'Kredi defteri', icon: '≡' },
  { href: '/dashboard', label: 'Dashboard', icon: '◔' },
]

export function NavLinks({ todo }: { todo: number }) {
  const path = usePathname()
  return (
    <nav className="space-y-0.5 px-3">
      {ITEMS.map((it) => {
        const active = it.href === '/' ? path === '/' : path.startsWith(it.href)
        return (
          <Link
            key={it.href}
            href={it.href}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${active ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <span className="w-4 text-center opacity-70">{it.icon}</span>
            <span className="flex-1">{it.label}</span>
            {it.href === '/' && todo > 0 && <span className="rounded-full bg-amber-500 px-1.5 text-[11px] font-bold text-white">{todo}</span>}
          </Link>
        )
      })}
    </nav>
  )
}
