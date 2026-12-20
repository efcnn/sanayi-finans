import type { NextConfig } from 'next'

// Sabit HTML çıktısı (out/): sunucu gerekmez, GitHub Pages'te ya da internetsiz çalışır.
// GitHub Pages alt klasörü NEXT_PUBLIC_BASE_PATH ile verilir (ör. /sanayi-finans).
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  basePath,
}

export default nextConfig
