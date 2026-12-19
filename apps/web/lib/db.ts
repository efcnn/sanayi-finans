import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let client: SupabaseClient | null = null

/** Sunucu tarafı Supabase istemcisi. Anahtar tarayıcıya gönderilmez. */
export function db(): SupabaseClient {
  if (client) return client
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL ve SUPABASE_KEY ortam değişkenleri eksik (.env.local)')
  client = createClient(url, key, { auth: { persistSession: false } })
  return client
}

/** Supabase numeric alanları string dönebilir; sayıya çevir. */
export function num(v: unknown): number {
  if (v === null || v === undefined || v === '') return 0
  return typeof v === 'number' ? v : Number(v)
}

export function numOrNull(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null
  return typeof v === 'number' ? v : Number(v)
}
