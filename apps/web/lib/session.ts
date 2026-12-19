import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { db } from './db'
import type { Workshop } from './types'

export const SESSION_COOKIE = 'mekik_ws'

/** Demo oturumu: çerezde yalnızca atölye kimliği tutulur, şifre yok. */
export async function currentWorkshopId(): Promise<string | null> {
  const c = await cookies()
  return c.get(SESSION_COOKIE)?.value ?? null
}

export async function currentWorkshop(): Promise<Workshop | null> {
  const wid = await currentWorkshopId()
  if (!wid) return null
  const { data } = await db().from('workshops').select('*').eq('id', wid).maybeSingle()
  return (data as Workshop | null) ?? null
}

export async function requireWorkshopId(): Promise<string> {
  const ws = await currentWorkshop()
  if (!ws) redirect('/giris')
  return ws.id
}

export async function setSession(workshopId: string) {
  const c = await cookies()
  c.set(SESSION_COOKIE, workshopId, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30 })
}

export async function clearSession() {
  const c = await cookies()
  c.delete(SESSION_COOKIE)
}
