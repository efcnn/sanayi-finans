// Gemini REST çağrısı. Hata olursa null döner; çağıran taraf kural tabanlı yedeğe geçer.

const DEFAULT_MODEL = 'gemini-2.5-flash-lite'

export function geminiModel(): string {
  return process.env.GEMINI_MODEL || DEFAULT_MODEL
}

function apiKey(): string | undefined {
  // Önce projeye özel ad: Windows ortam değişkenlerinde büyük/küçük harf ayrımı yok, sistemdeki GEMINI_API_KEY .env değerini gölgeleyebiliyor
  const raw = process.env.MEKIK_GEMINI_API_KEY || process.env.GEMINI_API_KEY || process.env.gemini_api_key
  // .env içinde tırnak ya da boşluk kalmışsa temizle
  return raw?.replace(/["'\s]/g, '') || undefined
}

export async function geminiJSON<T>(prompt: string, timeoutMs = 12_000): Promise<T | null> {
  const key = apiKey()
  if (!key) return null
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeoutMs)
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel()}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
        }),
        signal: ctrl.signal,
        cache: 'no-store',
      },
    )
    if (!res.ok) {
      console.warn(`[gemini] ${res.status}: ${(await res.text()).slice(0, 200)}`)
      return null
    }
    const body = await res.json()
    const text: string | undefined = body?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('')
    if (!text) return null
    return JSON.parse(text) as T
  } catch (e) {
    console.warn('[gemini] hata:', (e as Error).message)
    return null
  } finally {
    clearTimeout(timer)
  }
}
