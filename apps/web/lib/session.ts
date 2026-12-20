import { db } from './db'
import type { Workshop } from './types'

export const SESSION_KEY = 'mekik_ws'

/** Demo oturumu: tarayıcıda yalnızca atölye kimliği tutulur, şifre yok. */
export async function currentWorkshopId(): Promise<string | null> {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(SESSION_KEY)
}

export async function currentWorkshop(): Promise<Workshop | null> {
  const wid = await currentWorkshopId()
  if (!wid) return null
  const { data } = await db().from('workshops').select('*').eq('id', wid).maybeSingle()
  return (data as Workshop | null) ?? null
}

export async function setSession(workshopId: string) {
  localStorage.setItem(SESSION_KEY, workshopId)
}

export async function clearSession() {
  localStorage.removeItem(SESSION_KEY)
}
