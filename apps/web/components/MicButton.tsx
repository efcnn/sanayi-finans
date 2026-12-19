'use client'

import { useState } from 'react'

/** Sesli mesaj: demoda yalnızca görsel. Tıklayınca kısa bir not gösterir, kayıt almaz. */
export function MicButton() {
  const [note, setNote] = useState(false)
  return (
    <span className="relative inline-flex">
      <button
        type="button"
        onClick={() => {
          setNote(true)
          setTimeout(() => setNote(false), 2500)
        }}
        title="Sesli mesaj (yakında)"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-white shadow-sm transition hover:bg-brand-700"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <rect x="9" y="2" width="6" height="12" rx="3" />
          <path d="M5 10a7 7 0 0 0 14 0M12 17v5" />
        </svg>
      </button>
      {note && (
        <span className="absolute bottom-12 right-0 w-56 rounded-lg bg-slate-900 px-3 py-2 text-xs text-white shadow-lg">
          Sesli mesaj demoda kapalı. Yazarak gönderebilirsin; WhatsApp sesli mesajı pilotta gelecek.
        </span>
      )}
    </span>
  )
}
