'use client'

import { useActionState } from 'react'
import { loginAction } from '@/app/actions'

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, null)
  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label" htmlFor="vkn">
          Vergi numarası
        </label>
        <input id="vkn" name="vkn" className="field tabular" placeholder="Örn. 1111111111" inputMode="numeric" autoComplete="off" required />
      </div>
      <div>
        <label className="label" htmlFor="name">
          Dükkân ya da kişi adı <span className="font-normal text-slate-400">(yeni kayıtta gerekli)</span>
        </label>
        <input id="name" name="name" className="field" placeholder="Örn. Yıldız Tekstil" />
      </div>
      {state && !state.ok && <p className="text-sm text-red-600">{state.error}</p>}
      <button className="btn-primary w-full" disabled={pending}>
        {pending ? 'Giriş yapılıyor…' : 'Giriş yap'}
      </button>
    </form>
  )
}
