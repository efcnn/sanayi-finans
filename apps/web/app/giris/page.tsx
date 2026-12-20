'use client'

import { useEffect, useState } from 'react'
import { loginAsAction } from '@/app/actions'
import { Logo } from '@/components/Logo'
import { APP_TAGLINE } from '@/lib/config'
import { db } from '@/lib/db'
import type { Workshop } from '@/lib/types'
import { LoginForm } from './LoginForm'
import { ResetDemoButton } from '@/components/ResetDemoButton'

export default function LoginPage() {
  const [demos, setDemos] = useState<Workshop[]>([])
  useEffect(() => {
    db()
      .from('workshops')
      .select('*')
      .eq('is_demo', true)
      .order('demo_order')
      .then(({ data }) => setDemos((data ?? []) as Workshop[]))
  }, [])

  return (
    <main className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <section className="hidden flex-col justify-between bg-brand-700 p-12 text-white lg:flex">
        <Logo light size={36} />
        <div>
          <h1 className="text-4xl font-semibold leading-tight">
            Boş makine,
            <br />
            dolu sipariş defteri.
          </h1>
          <p className="mt-4 max-w-md text-brand-100">
            Atölyeler boştaki makine kapasitesini birbirine nakit yerine krediyle satar; kazandığı krediyi ağdaki başka bir atölyede harcar.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-brand-100">
            <li>① Makinelerini gir, boş günlerini ilan et</li>
            <li>② Kapasitesi yetmeyen atölye işini yazar, yapay zekâ eşleştirir</li>
            <li>③ Teslim onaylanınca kredi defterde el değiştirir</li>
          </ul>
        </div>
        <p className="text-xs text-brand-200">{APP_TAGLINE} · Demo sürümü</p>
      </section>

      <section className="flex items-center justify-center p-6">
        <div className="w-full max-w-lg">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h2 className="text-2xl font-semibold">Giriş</h2>
          <p className="mt-1 text-sm text-slate-500">Demo modunda şifre yok; vergi numarası yeterli. Numara kayıtlı değilse yeni atölye açılır.</p>
          <div className="mt-6">
            <LoginForm />
          </div>

          <div className="mt-10">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-700">Demo atölyeleriyle hızlı giriş</h3>
              <ResetDemoButton compact />
            </div>
            {demos.length === 0 ? (
              <p className="text-sm text-slate-500">Demo verisi yok. Sağ üstteki “Demo verisini sıfırla” ile yükleyin.</p>
            ) : (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {demos.map((w, i) => (
                  <form key={w.id} action={loginAsAction.bind(null, w.id)}>
                    <button className="card w-full p-3 text-left transition hover:border-brand-500 hover:bg-brand-50">
                      <div className="flex items-center gap-1.5 text-sm font-medium">
                        {i < 3 && <span className="rounded bg-brand-600 px-1.5 text-[10px] font-bold text-white">{'ABC'[i]}</span>}
                        <span className="truncate">{w.name}</span>
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {w.specialty} · {w.district}
                      </div>
                      <div className="tabular mt-1 text-[11px] text-slate-400">VKN {w.vkn}</div>
                    </button>
                  </form>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
