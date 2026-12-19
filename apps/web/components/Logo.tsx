import { APP_NAME } from '@/lib/config'

/** Geçici logo: dokuma mekiği silüeti. */
export function Logo({ size = 28, withText = true, light = false }: { size?: number; withText?: boolean; light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="8" fill={light ? '#ffffff' : '#17756a'} />
        <path d="M5 16c4-6 18-6 22 0-4 6-18 6-22 0z" fill="none" stroke={light ? '#17756a' : '#fff'} strokeWidth="2.2" />
        <path d="M3 16h26" stroke={light ? '#f59e0b' : '#fbbf24'} strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      {withText && <span className={`text-lg font-semibold tracking-tight ${light ? 'text-white' : ''}`}>{APP_NAME}</span>}
    </span>
  )
}
