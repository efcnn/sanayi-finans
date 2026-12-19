import { revalidatePath } from 'next/cache'
import { resetDemoData } from '@/lib/db'

/** Demo verisini sıfırlar. Sunum öncesi: curl -X POST <site>/api/demo/reset */
export async function POST() {
  try {
    const result = await resetDemoData()
    revalidatePath('/', 'layout')
    return Response.json({ ok: true, ...result })
  } catch (e) {
    return Response.json({ ok: false, error: (e as Error).message }, { status: 500 })
  }
}
