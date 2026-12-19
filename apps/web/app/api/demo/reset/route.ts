import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { seedDatabase } from '@/lib/seed'

/** Demo verisini sıfırlar. Sunum öncesi: curl -X POST <site>/api/demo/reset */
export async function POST() {
  try {
    const result = await seedDatabase(db())
    revalidatePath('/', 'layout')
    return Response.json({ ok: true, ...result })
  } catch (e) {
    return Response.json({ ok: false, error: (e as Error).message }, { status: 500 })
  }
}
