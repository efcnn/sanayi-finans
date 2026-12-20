// Demo kuralları. Oranlar pilot için başlangıç önerisidir; tek yerden değiştirilebilir.

export const APP_NAME = 'Mekik'
export const APP_TAGLINE = 'Atıl makine kapasitesi için kredi takası'

export const MACHINE_TYPES = [
  'Kesim',
  'Düz dikiş',
  'Overlok',
  'Reçme',
  'Nakış',
  'Baskı',
  'Ütü-paket',
  'Örme',
] as const

export type MachineType = (typeof MACHINE_TYPES)[number]

export const RULES = {
  /** 1 TL = 1 kredi */
  kdvRate: 0.2,
  /** Fason tekstilde KDV'nin 7/10'unu alıcı kesip devlete öder */
  tevkifatRatio: 0.7,
  /** İş tutarından alınan toplam komisyon (alıcı + satıcı) */
  commissionRate: 0.05,
  buyerCommissionRate: 0.025,
  sellerCommissionRate: 0.025,
  /** Komisyonun teminat havuzuna giden kısmı (iş tutarının %1'i) */
  poolRate: 0.01,
  /** Eksi limit = min(son 90 günde verilen hizmetin %30'u, tavan) */
  limitRatio: 0.3,
  limitWindowDays: 90,
  negativeLimitCap: 100_000,
  /** Artı bakiye tavanı */
  positiveCap: 60_000,
  /** Bu bakiyenin üstünde yapay zekâ harcama önerisi getirir */
  spendSuggestThreshold: 15_000,
  /** Her iş %100 krediyle ödenir (hizmet bedelinin tamamı defterden; nakit yalnızca KDV payı ve komisyon) */
  minCreditRatio: 100,
  maxCreditRatio: 100,
  /** Kaçınılan finansman maliyeti için banka tarafı varsayımı */
  financeAnnualRate: 0.36,
  financeDays: 90,
} as const

export const JOB_STATUS_LABEL: Record<string, string> = {
  acik: 'Açık',
  teklif: 'Teklif var',
  kabul: 'Kabul edildi · üretimde',
  teslim: 'Teslim edildi',
  onaylandi: 'Onaylandı',
  iptal: 'İptal',
}

export const JOB_STATUS_STEPS = ['acik', 'teklif', 'kabul', 'teslim', 'onaylandi'] as const
