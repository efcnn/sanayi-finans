'use client'

import { Fragment, useCallback, useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { asset } from '@/lib/nav'
import { DEMO_JOB, DEMO_SPEND, ELEVATOR, GROWTH, NOTES, PROOF, QAS, TEAM } from './content'

// 1600×900 sahne; pencereye göre ölçeklenir. Yazılar 3 saniyede okunacak büyüklükte.
const W = 1600
const H = 900

const fmt = (v: number) => Math.round(v).toLocaleString('tr-TR')

// ---------------------------------------------------------------- ortak parçalar

function Mark({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" rx="8" fill="#17756a" />
      <path d="M5 16c4-6 18-6 22 0-4 6-18 6-22 0z" fill="none" stroke="#fff" strokeWidth="2.2" />
      <path d="M3 16h26" stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}

function Kicker({ children }: { children: ReactNode }) {
  return <div className="text-[22px] font-semibold uppercase tracking-[0.18em] text-brand-200">{children}</div>
}

function Reveal({ show, children, delay = 0 }: { show: boolean; children: ReactNode; delay?: number }) {
  return (
    <div className="transition-all duration-700" style={{ opacity: show ? 1 : 0, transform: show ? 'none' : 'translateY(18px)', transitionDelay: show ? `${delay}ms` : '0ms' }}>
      {children}
    </div>
  )
}

// ---------------------------------------------------------------- ana ekranlar

// Açılış: logo + asansör cümlesi
function SlideCover() {
  return (
    <div className="flex h-full flex-col items-center justify-center px-[140px] text-center">
      <div className="flex items-center gap-5">
        <Mark size={88} />
        <span className="text-[72px] font-semibold tracking-tight text-white">Mekik</span>
      </div>
      <p className="mt-14 max-w-[1320px] text-[50px] font-semibold leading-[1.28] text-white">
        <span className="text-brand-100">{ELEVATOR.user}</span> için, <span className="text-red-300">{ELEVATOR.problem}</span> sorununu{' '}
        <span className="text-amber-300">{ELEVATOR.solution}</span> ile çözerek <span className="text-emerald-300">{ELEVATOR.result}</span> sağlıyoruz.
      </p>
    </div>
  )
}

// 1 · Problem: açılış hikâyesi (adım 0), sonra rakamlar tek tek (adım 1–2)
function SlideProblem({ step }: { step: number }) {
  const stats = [
    { big: '%70,4', label: 'Tekstilde kapasite kullanımı', sub: 'Makinelerin yaklaşık üçte biri boş · Ağustos 2026' },
    { big: '466', label: 'Tekstilde konkordato ve iflas', sub: 'Nakit sıkışıklığı atölyeleri kapatıyor · 2025' },
  ]
  return (
    <div className="flex h-full flex-col justify-center px-[120px]">
      <Kicker>1 · Problem</Kicker>
      <h2 className="mt-6 text-[56px] font-semibold leading-[1.15] text-white">
        Görüştüğümüz atölyelerde makineler boş duruyor.
        <br />
        <span className="text-brand-100">Aynı gün yan atölye, gelen siparişleri yetiştiremiyor.</span>
      </h2>
      <p className="mt-6 text-[44px] font-semibold text-white">
        <span className="rounded-2xl bg-amber-400 px-4 text-ink">Nakit</span> yoksa iş devredilmez: makine boş kalır, müşteri kaçar.
      </p>
      <div className="mt-12 grid grid-cols-2 gap-8">
        {stats.map((s, i) => (
          <Reveal key={s.big} show={step >= i + 1} delay={0}>
            <div className="rounded-3xl bg-white/[0.07] p-9 ring-1 ring-white/10">
              <div className="tabular text-[96px] font-bold leading-none text-amber-300">{s.big}</div>
              <div className="mt-5 text-[28px] font-medium leading-snug text-white">{s.label}</div>
              <div className="mt-3 text-[20px] text-brand-200">{s.sub}</div>
            </div>
          </Reveal>
        ))}
      </div>
      <p className="mt-10 text-[17px] text-brand-200/80">Kaynak: TCMB / Dünya (kapasite, Ağustos 2026), TGSD (2025 konkordato ve iflas).</p>
    </div>
  )
}

function SlideSolution({ step }: { step: number }) {
  const steps = [
    { n: '1', t: 'Boş makineni yaz', d: 'Hangi makine, hangi gün boş: tek mesaj yeter' },
    { n: '2', t: 'Yapay zekâ eşleştirir', d: 'Makine tipi, tarih, adet ve teslim puanına göre' },
    { n: '3', t: 'Teslimde kredi geçer', d: 'İşi yapan kredi kazanır, yaptıran krediyle öder' },
  ]
  const credit = [
    { b: '1 kredi = 1 TL', d: 'İş, TL fiyatıyla krediye yazılır' },
    { b: 'Nakit gerekmez', d: 'Nakdi olmayan, geçmiş işleriyle kazandığı eksi limitle öder' },
    { b: 'Ağda harcanır', d: 'Kazanılan kredi başka atölyenin boş makinesinde kullanılır; nakde çevrilmez' },
    { b: 'Limit güvenle büyür', d: 'Yeni üyeye limit yok; son 90 günde verdiği hizmetin %30’u kadar' },
  ]
  return (
    <div className="flex h-full flex-col justify-center px-[120px]">
      <div className="flex items-center gap-5">
        <Kicker>2 · Çözüm</Kicker>
        <span className="flex items-center gap-3">
          <Mark size={40} />
          <span className="text-[32px] font-semibold text-white">Mekik</span>
        </span>
      </div>
      <p className="mt-6 max-w-[1360px] text-[46px] font-semibold leading-[1.2] text-white">
        Atölyeler birbirine <span className="text-amber-300">nakit yerine krediyle</span> iş yaptırır.
        <br />
        <span className="text-brand-100">İşi yapan kredi kazanır, ağdaki başka atölyede harcar.</span>
      </p>
      <div className="mt-9 grid grid-cols-3 gap-8">
        {steps.map((s, i) => (
          <Reveal key={s.n} show={step >= 1} delay={i * 220}>
            <div className="flex gap-5 rounded-3xl bg-white/[0.07] p-6 ring-1 ring-white/10">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-amber-400 text-[28px] font-bold text-ink">{s.n}</div>
              <div>
                <div className="text-[29px] font-semibold text-white">{s.t}</div>
                <div className="mt-2 text-[21px] leading-snug text-brand-100">{s.d}</div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal show={step >= 2}>
        <div className="mt-6 rounded-3xl bg-white/[0.05] p-6 ring-1 ring-amber-400/40">
          <div className="text-[18px] font-semibold uppercase tracking-[0.16em] text-amber-300">Kredi nasıl işler?</div>
          <div className="mt-3 grid grid-cols-4 gap-6">
            {credit.map((c) => (
              <div key={c.b}>
                <div className="text-[24px] font-semibold text-white">{c.b}</div>
                <div className="mt-1 text-[17px] leading-snug text-brand-100">{c.d}</div>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-4 text-[24px] leading-snug text-brand-100">
          Batma riskini bitirmiyoruz, <span className="font-semibold text-white">azaltıyoruz</span>: nakit beklemeden boş makine işe, iş gelire döner.
        </p>
      </Reveal>
    </div>
  )
}

// ---------------------------------------------------------------- demo simülasyonu

const DEMO_STEPS = [
  'A boş hattını WhatsApp’tan söyler',
  'B kapasitesi yetmeyen işi yazar',
  'Yapay zekâ eşleştirir',
  'B teslimi onaylar, kredi geçer',
  'A kazandığı krediyi C’de harcar',
  'Sonuç',
]

const CARD = { y: 600, w: 300, h: 200, x: { B: 70, A: 410, C: 750 } as const }
const center = (k: 'A' | 'B' | 'C') => ({ x: CARD.x[k] + CARD.w / 2, y: CARD.y + 34 })

function Coin({ from, to, amount, k }: { from: 'A' | 'B' | 'C'; to: 'A' | 'B' | 'C'; amount: number; k: string }) {
  const a = center(from)
  const b = center(to)
  return (
    <div
      key={k}
      className="pointer-events-none absolute left-0 top-0 z-20"
      style={
        {
        '--x0': `${a.x - 95}px`,
        '--y0': `${a.y - 30}px`,
        '--x1': `${b.x - 95}px`,
        '--y1': `${b.y - 30}px`,
        animation: 'coinMove 1.6s cubic-bezier(.5,0,.25,1) forwards',
        } as CSSProperties
      }
    >
      <div className="tabular flex h-[60px] w-[190px] items-center justify-center rounded-full bg-amber-400 text-[24px] font-bold text-ink shadow-[0_10px_30px_rgba(251,191,36,.45)]">
        +{fmt(amount)} kredi
      </div>
    </div>
  )
}

function WsCard({ k, name, role, balance, flash, glow, note }: { k: 'A' | 'B' | 'C'; name: string; role: string; balance: number; flash: boolean; glow: boolean; note?: string }) {
  return (
    <div
      className={`absolute rounded-3xl bg-white p-5 transition-all duration-500 ${glow ? 'ring-[6px] ring-amber-400' : 'ring-1 ring-white/20'}`}
      style={{ left: CARD.x[k], top: CARD.y, width: CARD.w, height: CARD.h }}
    >
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-600 text-[20px] font-bold text-white">{k}</span>
        <div className="min-w-0">
          <div className="truncate text-[22px] font-semibold text-ink">{name}</div>
          <div className="text-[16px] text-slate-500">{role}</div>
        </div>
      </div>
      <div className="mt-5 text-[15px] font-medium uppercase tracking-wide text-slate-400">Kredi bakiyesi</div>
      <div className={`tabular text-[38px] font-bold transition-colors duration-500 ${flash ? 'text-amber-500' : balance < 0 ? 'text-red-600' : 'text-emerald-700'}`}>{fmt(balance)}</div>
      {note && <div className="text-[15px] text-slate-500">{note}</div>}
    </div>
  )
}

function Bubble({ who, text, mine, voice, show }: { who: string; text: string; mine?: boolean; voice?: boolean; show: boolean }) {
  if (!show) return null
  return (
    <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`} style={{ animation: 'enter .45s ease-out both' }}>
      <div className={`max-w-[92%] rounded-2xl px-4 py-3 shadow-sm ${mine ? 'rounded-tr-sm bg-[#d9fdd3]' : 'rounded-tl-sm bg-white'}`}>
        <div className={`text-[15px] font-semibold ${mine ? 'text-emerald-800' : 'text-brand-700'}`}>{who}</div>
        {voice && (
          <div className="my-1 flex items-center gap-2 text-[15px] text-slate-500">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-[13px] text-white">▶</span>
            <span className="h-1 w-28 rounded bg-slate-300" />
            <span>0:04 · sesli mesaj</span>
          </div>
        )}
        <div className="text-[19px] leading-snug text-ink">{text}</div>
      </div>
    </div>
  )
}

function EventCard({ step }: { step: number }) {
  const box = 'rounded-3xl bg-white/[0.08] p-8 ring-1 ring-white/15'
  const chip = 'rounded-full bg-white/10 px-4 py-1.5 text-[19px] text-brand-50'
  const cards: ReactNode[] = [
    <div key="0" className={box}>
      <div className="text-[20px] font-semibold uppercase tracking-wider text-amber-300">Boş kapasite ilanı · otomatik</div>
      <div className="mt-3 text-[44px] font-semibold text-white">Düz dikiş · Cuma · günde 800 adet</div>
      <div className="mt-4 flex gap-3">
        <span className={chip}>Yıldız Tekstil</span>
      </div>
    </div>,
    <div key="1" className={box}>
      <div className="text-[20px] font-semibold uppercase tracking-wider text-amber-300">İş talebi · yapay zekâ yapılandırdı</div>
      <div className="mt-3 text-[44px] font-semibold text-white">500 adet tişört dikimi · teslim Cuma</div>
      <div className="mt-4 flex gap-3">
        <span className={chip}>Deniz Konfeksiyon</span>
        <span className={chip}>15.000 TL</span>
        <span className={chip}>Nakdi yok</span>
      </div>
    </div>,
    <div key="2" className={box}>
      <div className="text-[20px] font-semibold uppercase tracking-wider text-amber-300">✦ En uygun boş kapasite</div>
      <div className="mt-3 flex items-baseline gap-5">
        <span className="text-[48px] font-semibold text-white">Yıldız Tekstil</span>
        <span className="rounded-full bg-emerald-400 px-4 py-1 text-[24px] font-bold text-ink">99 / 100</span>
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <span className={chip}>Makine tipi uyuyor</span>
        <span className={chip}>Teslimden önce boş</span>
        <span className={chip}>800 ≥ 500 adet</span>
        <span className={chip}>Teslim puanı 4,7</span>
      </div>
    </div>,
    <div key="3" className={box}>
      <div className="text-[20px] font-semibold uppercase tracking-wider text-amber-300">Teslim onaylandı → kredi defteri</div>
      <div className="mt-3 text-[44px] font-semibold text-white">B → A: {fmt(DEMO_JOB.credit)} kredi</div>
      <div className="mt-3 text-[24px] text-brand-100">B’nin nakdi yok: geçmiş işleriyle kazandığı eksi limitle ödedi (limit 21.600).</div>
    </div>,
    <div key="4" className={`${box} ring-2 ring-amber-400/70`}>
      <div className="text-[20px] font-semibold uppercase tracking-wider text-amber-300">✦ Yapay zekâ harcama önerisi</div>
      <div className="mt-3 text-[40px] font-semibold leading-tight text-white">“Bakiyen 23.500 kredi. Nakış Sanat’ın nakış makinesi perşembe boş.”</div>
      <div className="mt-3 text-[24px] text-brand-100">A, 600 adet logo nakışını C’de yaptırır: {fmt(DEMO_SPEND.credit)} kredi.</div>
    </div>,
    <div key="5" className={box}>
      <div className="text-[20px] font-semibold uppercase tracking-wider text-amber-300">Sonuç</div>
      <div className="mt-4 grid grid-cols-3 gap-6">
        {[
          ['23.400 TL', 'iş döndü'],
          ['2', 'boş makine doldu'],
          ['0 TL', 'nakit el değiştirdi'],
        ].map(([a, b]) => (
          <div key={b}>
            <div className="tabular text-[56px] font-bold text-amber-300">{a}</div>
            <div className="text-[22px] text-brand-100">{b}</div>
          </div>
        ))}
      </div>
    </div>,
  ]
  return (
    <div key={step} style={{ animation: 'enter .5s ease-out both' }}>
      {cards[step]}
    </div>
  )
}

function SlideDemo({ step }: { step: number }) {
  const bal = {
    A: step >= 4 ? 23_500 - DEMO_SPEND.credit : step >= 3 ? 8_500 + DEMO_JOB.credit : 8_500,
    B: step >= 3 ? 4_000 - DEMO_JOB.credit : 4_000,
    C: step >= 4 ? 9_200 + DEMO_SPEND.credit : 9_200,
  }
  return (
    <div className="relative h-full">
      <div className="absolute left-[70px] top-[44px] flex items-center gap-5">
        <Kicker>3 · Demo · simülasyon</Kicker>
        <span className="text-[22px] text-brand-100">
          {step + 1}/{DEMO_STEPS.length} · {DEMO_STEPS[step]}
        </span>
      </div>
      <div className="absolute left-[70px] top-[120px] w-[980px]">
        <EventCard step={step} />
      </div>

      {/* hizmet ve kredi okları */}
      <div className="absolute text-[16px] text-brand-200" style={{ left: 370, top: CARD.y - 34, width: 40, textAlign: 'center' }}>⇄</div>
      <div className="absolute text-[16px] text-brand-200" style={{ left: 710, top: CARD.y - 34, width: 40, textAlign: 'center' }}>⇄</div>

      <WsCard k="B" name="Deniz Konfeksiyon" role="Kapasitesi yetmiyor" balance={bal.B} flash={step === 3} glow={step === 1} note={step >= 3 ? 'eksi limit içinde' : undefined} />
      <WsCard k="A" name="Yıldız Tekstil" role="Dikim hattı boş" balance={bal.A} flash={step === 3 || step === 4} glow={step === 0 || step === 2} />
      <WsCard k="C" name="Nakış Sanat" role="Nakış makinesi boş" balance={bal.C} flash={step === 4} glow={step === 4} />
      <div className="absolute rounded-2xl bg-white/[0.06] px-5 py-3 text-[18px] text-brand-100 ring-1 ring-white/10" style={{ left: 70, top: CARD.y + CARD.h + 22, width: 980 }}>
        Tek kredi defteri: teslim onayıyla aktarım · eksi limit · teminat havuzu · 1 kredi = 1 TL, nakde çevrilmez
      </div>

      {step === 3 && <Coin k="ba" from="B" to="A" amount={DEMO_JOB.credit} />}
      {step === 4 && <Coin k="ac" from="A" to="C" amount={DEMO_SPEND.credit} />}

      {/* WhatsApp benzeri akış */}
      <div className="absolute flex flex-col overflow-hidden rounded-[28px] ring-1 ring-white/20" style={{ left: 1110, top: 110, width: 430, height: 740 }}>
        <div className="flex items-center gap-3 bg-brand-800 px-5 py-4">
          <Mark size={36} />
          <div>
            <div className="text-[19px] font-semibold text-white">Mekik Asistan</div>
            <div className="text-[14px] text-brand-200">WhatsApp</div>
          </div>
        </div>
        <div className="flex flex-1 flex-col justify-end gap-3 bg-[#ece5dd] p-4">
          <Bubble show={step >= 0} who="Yıldız Tekstil" mine voice text="Cuma dikim hattım boş, günde 800 adet tişört çıkarırım." />
          <Bubble show={step >= 1} who="Deniz Konfeksiyon" mine text="500 adet tişört dikimi lazım, cumaya." />
          <Bubble show={step >= 2} who="Mekik" text="Yıldız Tekstil cuma boş, günde 800 adet. Teklif gönderildi ✓" />
          <Bubble show={step >= 3} who="Mekik" text="Teslim onaylandı. 15.000 kredi Yıldız Tekstil’e geçti." />
          <Bubble show={step >= 4} who="Mekik → Yıldız Tekstil" text="Bakiyen 23.500 kredi. Nakış Sanat perşembe boş, kullanalım mı?" />
          <Bubble show={step >= 4} who="Yıldız Tekstil" mine text="Evet, 600 adet logo nakışı." />
        </div>
      </div>
    </div>
  )
}

// 3b · Çalışan MVP ekran görüntüsü (3 · Demo ile 4 · Fark arasında)
function SlideMvp() {
  return (
    <div className="flex h-full flex-col justify-center px-[90px] py-[44px]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-5">
          <Kicker>3 · Canlı MVP · çalışan ürün</Kicker>
          <span className="rounded-full bg-emerald-400/20 px-4 py-1 text-[18px] font-semibold text-emerald-300 ring-1 ring-emerald-400/40">
            Şu an canlıda çalışıyor
          </span>
        </div>
        <a
          href={asset('/')}
          target="_blank"
          rel="noopener"
          className="flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-[20px] font-bold text-ink shadow-md transition hover:bg-amber-300"
        >
          Uygulamayı aç <span aria-hidden>↗</span>
        </a>
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_rgba(0,0,0,0.45)] ring-2 ring-white/25">
        <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-100 px-4 py-2.5">
          <div className="flex gap-1.5">
            <span className="h-3 w-3 rounded-full bg-red-400" />
            <span className="h-3 w-3 rounded-full bg-amber-400" />
            <span className="h-3 w-3 rounded-full bg-emerald-400" />
          </div>
          <div className="ml-2 rounded-md bg-white px-4 py-1 text-[14px] font-medium text-slate-500 ring-1 ring-slate-200">
            rubella-mekik.vercel.app
          </div>
          <div className="ml-auto text-[14px] font-medium text-slate-500">
            Asistan · Boş kapasite · Yapay zekâ eşleşme · Kredi defteri · Dashboard
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset('/mvp-panel.png')} alt="Mekik çalışan MVP arayüzü" className="block max-h-[680px] w-full object-cover object-top" />
      </div>
    </div>
  )
}

// 4 · Fark: alternatiflerle karşılaştırma (adım 1), sonra gelir modeli (adım 2)
function SlideDiff({ step }: { step: number }) {
  const others = [
    { n: 'Klasik fason', d: 'İşi devretmek nakit ister; nakdi olmayan işi kimseye veremez' },
    { n: 'Klasik barter', d: 'Her sektörden stok takası, dolar cinsinden borç, iki taraftan %4' },
    { n: 'İlan uygulamaları', d: 'Atölyeyi müşteriyle buluşturur, ödeme yine nakit' },
  ]
  return (
    <div className="flex h-full flex-col justify-center px-[120px]">
      <Kicker>4 · Fark</Kicker>
      <p className="mt-6 text-[50px] font-semibold leading-[1.18] text-white">
        Diğerleri atölyeleri buluşturuyor, ödeme yine nakit.
        <br />
        <span className="text-amber-300">Mekik’te iş, nakit olmadan el değiştiriyor.</span>
      </p>
      <Reveal show={step >= 1}>
        <div className="mt-12 grid grid-cols-[1fr_1fr_1fr_1.25fr] gap-6">
          {others.map((o) => (
            <div key={o.n} className="rounded-3xl bg-white/[0.07] p-7 ring-1 ring-white/10">
              <div className="text-[28px] font-semibold text-white">{o.n}</div>
              <div className="mt-3 text-[21px] leading-snug text-brand-200">{o.d}</div>
            </div>
          ))}
          <div className="rounded-3xl bg-emerald-400/15 p-7 ring-2 ring-emerald-400">
            <div className="text-[28px] font-semibold text-white">Mekik</div>
            <div className="mt-3 text-[21px] leading-snug text-brand-50">Tek sektör, TL · yapay zekâ boş kapasiteyi bulur · teslimde kredi geçer, nakit gerekmez</div>
          </div>
        </div>
      </Reveal>
      <Reveal show={step >= 2}>
        <div className="mt-8 flex items-center gap-10 rounded-3xl bg-white/[0.06] px-9 py-6 ring-1 ring-white/10">
          <div className="text-[24px] text-brand-200">Gelir modeli</div>
          <div className="tabular text-[52px] font-bold text-emerald-300">%5</div>
          <div className="text-[24px] leading-snug text-white">her işten komisyon · alıcı %2,5 + satıcı %2,5</div>
          <div className="ml-auto text-[22px] text-brand-100">Eşleştirme ücretsiz</div>
        </div>
      </Reveal>
    </div>
  )
}

// 5 · Kanıt: başlık (adım 0), Sardex + Xometry = Mekik (adım 1)
function SlideProof({ step }: { step: number }) {
  return (
    <div className="flex h-full flex-col justify-center px-[120px]">
      <Kicker>5 · Kanıt</Kicker>
      <h2 className="mt-6 text-[56px] font-semibold leading-tight text-white">
        İki kanıtlanmış modeli <span className="text-amber-300">birleştiriyoruz.</span>
      </h2>
      <Reveal show={step >= 1}>
        <div className="mt-12 grid grid-cols-[1fr_auto_1fr_auto_1fr] items-stretch gap-4">
          {PROOF.map((p, i) => (
            <Fragment key={p.name}>
              {i > 0 && <div className="flex items-center text-[56px] font-bold text-amber-300">{i === 1 ? '+' : '='}</div>}
              <div className={`flex flex-col rounded-3xl p-7 ${p.highlight ? 'bg-emerald-400/15 ring-2 ring-emerald-400' : 'bg-white/[0.07] ring-1 ring-white/10'}`}>
                <div className="text-[18px] font-semibold uppercase tracking-wider text-amber-300">{p.tag}</div>
                <div className="mt-2 text-[36px] font-bold leading-tight text-white">{p.name}</div>
                <div className="mt-2 text-[23px] font-semibold leading-snug text-brand-50">{p.what}</div>
                <div className="mt-3 text-[18px] leading-snug text-brand-100">{p.detail}</div>
              </div>
            </Fragment>
          ))}
        </div>
        <p className="mt-6 text-[16px] text-brand-200/80">
          İlham: İsviçre’de WIR 1934’ten beri KOBİ’ler arası kredi defteri işletiyor. Kaynak: Sardex yatırım turu duyurusu (2020), Xometry yatırımcı ilişkileri.
        </p>
      </Reveal>
    </div>
  )
}

// 6 · Gelecek planı (büyüme yol haritası)
function SlideGrowth() {
  return (
    <div className="flex h-full flex-col justify-center px-[120px]">
      <div className="flex items-center gap-5">
        <Kicker>6 · Gelecek planı</Kicker>
        <span className="flex items-center gap-3">
          <Mark size={40} />
          <span className="text-[32px] font-semibold text-white">Mekik</span>
        </span>
      </div>
      <h2 className="mt-6 text-[48px] font-semibold leading-tight text-white">
        Görüştüğümüz 8–10 atölyeyle başlıyoruz, <span className="text-amber-300">ağı zincir zincir büyütüyoruz.</span>
      </h2>

      <div className="mt-10 grid grid-cols-[1fr_auto_1fr_auto_1fr] items-stretch gap-4">
        {GROWTH.map((g, i) => (
          <Fragment key={g.phase}>
            {i > 0 && <div className="flex items-center text-[38px] text-amber-300">→</div>}
            <div className={`flex flex-col rounded-3xl p-7 ${i === 0 ? 'bg-emerald-400/15 ring-2 ring-emerald-400' : 'bg-white/[0.07] ring-1 ring-white/10'}`}>
              <div className="flex items-baseline justify-between">
                <span className="text-[19px] font-semibold uppercase tracking-wider text-amber-300">
                  {i + 1} · {g.phase}
                  {i === 0 && <span className="ml-2 text-emerald-300">sonraki adım</span>}
                </span>
              </div>
              <div className="tabular mt-2 text-[44px] font-bold leading-tight text-white">{g.size}</div>
              <div className="mt-2 text-[19px] leading-snug text-brand-100">{g.where}</div>
              <div className="mt-3 text-[19px] leading-snug text-white">Hedef: {g.goal}</div>
              <div className="mt-auto flex justify-between gap-3 border-t border-white/10 pt-4 text-[19px]">
                <span className="text-brand-200">{g.volume}</span>
                <span className="tabular font-semibold text-emerald-300">{g.revenue}</span>
              </div>
            </div>
          </Fragment>
        ))}
      </div>
      <p className="mt-6 text-[17px] text-brand-200/80">
        Büyüme motoru: her atölye kendi tedarik zincirini ağa getirir; kredi yalnızca ağ içinde harcanır. Varsayım: atölye başına ayda 2 iş × 15.000 TL, net gelir %4 (%5 komisyon − 1 puan teminat).
      </p>
    </div>
  )
}

// 7 · Takım (en son slayt)
function SlideTeam() {
  return (
    <div className="flex h-full flex-col justify-center px-[120px]">
      <div className="flex items-center gap-5">
        <Kicker>7 · Ekibimiz</Kicker>
        <span className="flex items-center gap-3">
          <Mark size={40} />
          <span className="text-[32px] font-semibold text-white">Mekik</span>
        </span>
      </div>

      <div className="mt-10 grid gap-6" style={{ gridTemplateColumns: `repeat(${Math.min(TEAM.length, 5)}, minmax(0, 1fr))` }}>
        {TEAM.map((m) => {
          const words = m.name.trim().split(/\s+/)
          const initials = (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : '')).toLocaleUpperCase('tr-TR')
          return (
            <div key={m.name} className="flex flex-col items-center rounded-3xl bg-white/[0.07] p-7 text-center ring-1 ring-white/10">
              {m.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <div className="h-28 w-28 overflow-hidden rounded-full ring-2 ring-amber-400">
                  <img
                    src={asset(m.photo)}
                    alt={m.name}
                    className="h-full w-full object-cover"
                    style={{ transform: `scale(${m.photoZoom ?? 1})`, transformOrigin: m.photoFocus ?? '50% 50%' }}
                  />
                </div>
              ) : (
                <div className="flex h-28 w-28 items-center justify-center rounded-full bg-amber-400 text-[30px] font-bold text-ink">{initials}</div>
              )}
              <div className="mt-5 text-[25px] font-semibold leading-tight text-white">{m.name}</div>
              <div className="mt-2 text-[18px] leading-snug text-brand-100">{m.role}</div>
            </div>
          )
        })}
      </div>

      <div className="mt-14 flex items-center justify-between gap-8">
        <div className="text-[40px] font-semibold text-amber-300">Teşekkürler · Sorular?</div>
        <a
          href={asset('/')}
          target="_blank"
          rel="noopener"
          className="flex items-center gap-3 rounded-2xl bg-amber-400 px-8 py-4 text-[26px] font-bold text-ink shadow-[0_10px_30px_rgba(251,191,36,.35)] transition hover:bg-amber-300"
        >
          Canlı demoyu gör <span aria-hidden>↗</span>
        </a>
      </div>
    </div>
  )
}

// Açılış + hackathon iskeleti: Problem · Çözüm · Demo · Canlı MVP · Fark · Kanıt · Gelecek planı · Ekibimiz
const SLIDES: { steps: number; render: (step: number) => ReactNode }[] = [
  { steps: 1, render: () => <SlideCover /> },
  { steps: 3, render: (s) => <SlideProblem step={s} /> },
  { steps: 3, render: (s) => <SlideSolution step={s} /> },
  { steps: DEMO_STEPS.length, render: (s) => <SlideDemo step={s} /> },
  { steps: 1, render: () => <SlideMvp /> },
  { steps: 3, render: (s) => <SlideDiff step={s} /> },
  { steps: 2, render: (s) => <SlideProof step={s} /> },
  { steps: 1, render: () => <SlideGrowth /> },
  { steps: 1, render: () => <SlideTeam /> },
]
const DEMO_INDEX = 3

// ---------------------------------------------------------------- soru-cevap (gizli)

function QaIndex({ open }: { open: (i: number) => void }) {
  return (
    <div className="flex h-full flex-col px-[100px] py-[70px]">
      <Kicker>Soru-cevap · hazır cevaplar</Kicker>
      <div className="mt-8 grid flex-1 grid-cols-2 gap-5">
        {QAS.map((q, i) => (
          <button key={q.q} onClick={() => open(i)} className="flex items-center gap-5 rounded-2xl bg-white/[0.07] px-7 text-left ring-1 ring-white/10 transition hover:bg-white/[0.12]">
            <span className="tabular text-[30px] font-bold text-amber-300">{(i + 1) % 10}</span>
            <span className="text-[27px] font-medium text-white">{q.q}</span>
          </button>
        ))}
      </div>
      <div className="mt-6 text-[18px] text-brand-200">Rakam tuşu ile aç · Esc ile sunuma dön</div>
    </div>
  )
}

function QaAnswer({ qa, i }: { qa: (typeof QAS)[number]; i: number }) {
  return (
    <div className="flex h-full flex-col justify-center px-[120px]" style={{ animation: 'enter .4s ease-out both' }}>
      <div className="text-[24px] font-semibold text-brand-200">
        Soru {i + 1} · {qa.q}
      </div>
      <p className="mt-6 text-[60px] font-semibold leading-[1.15] text-white">{qa.a}</p>
      <ul className="mt-12 space-y-5">
        {qa.points.map((p) => (
          <li key={p} className="flex gap-5 text-[29px] leading-snug text-brand-50">
            <span className="mt-3 h-3 w-3 shrink-0 rounded-full bg-amber-400" />
            {p}
          </li>
        ))}
      </ul>
      {qa.note && <p className="mt-10 text-[20px] text-brand-200">{qa.note}</p>}
    </div>
  )
}

// ---------------------------------------------------------------- kabuk

export function Pitch() {
  const [scale, setScale] = useState(1)
  const [slide, setSlide] = useState(0)
  const [step, setStep] = useState(0)
  const [qa, setQa] = useState<null | -1 | number>(null) // null: sunum, -1: liste, n: cevap
  const [notes, setNotes] = useState(false)
  const [timerOn, setTimerOn] = useState(false)
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [now, setNow] = useState(0)
  const [help, setHelp] = useState(true)

  useEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / W, window.innerHeight / H))
    fit()
    window.addEventListener('resize', fit)
    const t = setTimeout(() => setHelp(false), 5000)
    return () => {
      window.removeEventListener('resize', fit)
      clearTimeout(t)
    }
  }, [])

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(t)
  }, [])

  const next = useCallback(() => {
    setStartedAt((s) => s ?? Date.now())
    if (step < SLIDES[slide].steps - 1) setStep(step + 1)
    else if (slide < SLIDES.length - 1) {
      setSlide(slide + 1)
      setStep(0)
    }
  }, [slide, step])

  const prev = useCallback(() => {
    if (step > 0) setStep(step - 1)
    else if (slide > 0) {
      setSlide(slide - 1)
      setStep(SLIDES[slide - 1].steps - 1)
    }
  }, [slide, step])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key
      if (qa !== null) {
        if (k === 'Escape' || k.toLowerCase() === 's') setQa(qa === -1 || k.toLowerCase() === 's' ? null : -1)
        else if (/^[0-9]$/.test(k)) {
          const i = k === '0' ? 9 : Number(k) - 1
          if (i < QAS.length) setQa(i)
        } else if ((k === 'ArrowRight' || k === 'PageDown') && qa >= 0 && qa < QAS.length - 1) setQa(qa + 1)
        else if ((k === 'ArrowLeft' || k === 'PageUp') && qa > 0) setQa(qa - 1)
        return
      }
      if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(k)) {
        e.preventDefault()
        next()
      } else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(k)) {
        e.preventDefault()
        prev()
      } else if (k === 'Home') {
        setSlide(0)
        setStep(0)
      } else if (k.toLowerCase() === 's') setQa(-1)
      else if (k.toLowerCase() === 'n') setNotes((v) => !v)
      else if (k.toLowerCase() === 't') setTimerOn((v) => !v)
      else if (k.toLowerCase() === 'r') setStartedAt(null)
      else if (k.toLowerCase() === 'f') {
        if (document.fullscreenElement) document.exitFullscreen()
        else document.documentElement.requestFullscreen().catch(() => {})
      } else if (k.toLowerCase() === 'd') window.open('/', '_blank')
      else if (k === '?' || k.toLowerCase() === 'h') setHelp((v) => !v)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev, qa])

  const elapsed = startedAt ? Math.max(0, Math.floor((now - startedAt) / 1000)) : 0
  const mm = Math.floor(elapsed / 60)
  const ss = String(elapsed % 60).padStart(2, '0')

  const isInteractive = (target: EventTarget | null) =>
    target instanceof Element && Boolean(target.closest('a, button, input, textarea, select'))

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      if (isInteractive(e.target)) return
      if (window.getSelection()?.toString()) return
      if (qa !== null) {
        if (qa >= 0 && qa < QAS.length - 1) setQa(qa + 1)
        return
      }
      next()
    },
    [next, qa],
  )

  const handleContextMenu = useCallback(
    (e: React.MouseEvent) => {
      if (isInteractive(e.target)) return
      e.preventDefault()
      if (qa !== null) {
        if (qa >= 0) setQa(-1)
        else setQa(null)
        return
      }
      prev()
    },
    [prev, qa],
  )

  return (
    <div
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      className="fixed inset-0 flex cursor-pointer select-none items-center justify-center overflow-hidden bg-[#0b2f2b]"
    >
      <style>{`
        @keyframes enter { from { opacity: 0; transform: translateY(16px) } to { opacity: 1; transform: none } }
        @keyframes coinMove {
          0% { transform: translate(var(--x0), var(--y0)) scale(.6); opacity: 0 }
          15% { opacity: 1; transform: translate(var(--x0), calc(var(--y0) - 60px)) scale(1) }
          85% { opacity: 1; transform: translate(var(--x1), calc(var(--y1) - 60px)) scale(1) }
          100% { opacity: 0; transform: translate(var(--x1), var(--y1)) scale(.7) }
        }
      `}</style>
      <div
        className="relative shrink-0 overflow-hidden"
        style={{
          width: W,
          height: H,
          transform: `scale(${scale})`,
          background: 'radial-gradient(1200px 700px at 85% 0%, #17756a 0%, #0e4a44 45%, #0b2f2b 100%)',
        }}
      >
        {qa === null ? (
          <div key={slide} className="h-full" style={{ animation: 'enter .5s ease-out both' }}>
            {SLIDES[slide].render(step)}
          </div>
        ) : qa === -1 ? (
          <QaIndex open={setQa} />
        ) : (
          <QaAnswer key={qa} qa={QAS[qa]} i={qa} />
        )}

        {/* ilerleme */}
        {qa === null && (
          <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-2">
            {SLIDES.map((_, i) => (
              <span key={i} className={`h-2 rounded-full transition-all ${i === slide ? 'w-10 bg-amber-400' : 'w-2 bg-white/25'}`} />
            ))}
          </div>
        )}
        {slide === DEMO_INDEX && qa === null && (
          <a href={asset("/")} target="_blank" className="absolute bottom-5 right-8 text-[16px] text-brand-200 hover:text-white">
            Canlı uygulamayı aç ↗
          </a>
        )}

        {timerOn && (
          <div className={`tabular absolute right-8 top-6 rounded-xl px-4 py-2 text-[26px] font-bold ${elapsed >= 180 ? 'bg-red-500 text-white' : elapsed >= 150 ? 'bg-amber-400 text-ink' : 'bg-white/10 text-white'}`}>
            {mm}:{ss}
          </div>
        )}

        {notes && qa === null && (
          <div className="absolute inset-x-8 bottom-14 rounded-2xl bg-black/80 p-6 text-[22px] leading-snug text-white">
            <span className="mr-3 font-bold text-amber-300">{NOTES[slide]?.time}</span>
            {NOTES[slide]?.text}
          </div>
        )}

        {help && (
          <div className="absolute left-8 top-6 rounded-xl bg-black/50 px-5 py-3 text-[17px] leading-relaxed text-white">
            Sol tık / → / boşluk: ileri · Sağ tık / ←: geri · F: tam ekran · S: soru-cevap · N: konuşmacı notu · T: süre · R: süreyi sıfırla · D: canlı uygulama · H: bu yardım
          </div>
        )}
      </div>
    </div>
  )
}
