import type { Metadata } from 'next'
import './globals.css'
import { APP_NAME, APP_TAGLINE } from '@/lib/config'

export const metadata: Metadata = {
  title: `${APP_NAME} · ${APP_TAGLINE}`,
  description: 'Tekstil atölyeleri boştaki makine kapasitesini birbirine krediyle satar.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  )
}
