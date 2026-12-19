import type { Metadata } from 'next'
import { Pitch } from '@/components/pitch/Pitch'

export const metadata: Metadata = { title: 'Mekik · Sunum' }

/** 3 dakikalık sunum. Giriş gerektirmez. Kısayollar: → ileri, S soru-cevap, N not, T süre, F tam ekran. */
export default function PitchPage() {
  return <Pitch />
}
