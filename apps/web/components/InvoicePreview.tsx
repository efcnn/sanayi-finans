import { RULES } from '@/lib/config'
import type { Settlement } from '@/lib/credit'
import { kredi, tl } from '@/lib/format'

function Row({ k, v, strong, muted }: { k: string; v: string; strong?: boolean; muted?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 py-1 ${strong ? 'font-semibold' : ''} ${muted ? 'text-slate-500' : ''}`}>
      <span>{k}</span>
      <span className="tabular">{v}</span>
    </div>
  )
}

/** Tevkifatlı e-fatura önizlemesi ve iki tarafın nakit etkisi. Gerçek e-fatura kesilmez. */
export function InvoicePreview({ st, seller, buyer, title, final }: { st: Settlement; seller: string; buyer: string; title: string; final?: boolean }) {
  return (
    <div className="space-y-4 text-sm">
      <div className="rounded-lg border border-slate-200">
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">e-Fatura {final ? '' : 'önizlemesi'}</span>
          <span className="text-xs text-slate-400">Tevkifatlı · demo</span>
        </div>
        <div className="px-4 py-3">
          <div className="mb-2 grid grid-cols-2 gap-2 text-xs text-slate-500">
            <div>
              Satıcı
              <div className="font-medium text-slate-800">{seller}</div>
            </div>
            <div>
              Alıcı
              <div className="font-medium text-slate-800">{buyer}</div>
            </div>
          </div>
          <Row k={`Hizmet: ${title}`} v={tl(st.matrah)} />
          <Row k={`KDV %${RULES.kdvRate * 100}`} v={tl(st.kdv)} />
          <Row k="KDV tevkifatı (7/10, alıcı öder)" v={`− ${tl(st.tevkifat)}`} muted />
          <div className="mt-1 border-t border-slate-200 pt-1">
            <Row k="Satıcıya ödenecek toplam" v={tl(st.invoicePayable)} strong />
          </div>
          <div className="mt-2 rounded-md bg-slate-50 px-3 py-2 text-xs text-slate-600">
            Ödeme: <b>{kredi(st.credit)}</b> defterden (%{st.ratio}) + <b>{tl(st.invoicePayable - st.credit)}</b> nakit (hizmetin TL payı ve satıcının KDV payı)
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-slate-200 p-3">
          <div className="mb-1 text-xs font-semibold text-slate-500">Alıcının nakit etkisi</div>
          <Row k="Krediden düşen" v={kredi(st.buyer.creditOut)} />
          <Row k="Bugün TL (satıcıya)" v={tl(st.buyer.cashToSellerToday)} />
          <Row k="Komisyon %2,5 (TL)" v={tl(st.buyer.commissionCash)} />
          <div className="border-t border-slate-100">
            <Row k="Bugün ödenecek TL" v={tl(st.buyer.cashTodayTotal)} strong />
          </div>
          <Row k="Beyannamede: tevkifat" v={tl(st.buyer.tevkifatToState)} muted />
          <Row k="İndirilecek KDV" v={tl(st.buyer.deductibleKdv)} muted />
        </div>
        <div className="rounded-lg border border-slate-200 p-3">
          <div className="mb-1 text-xs font-semibold text-slate-500">Satıcının nakit etkisi</div>
          <Row k="Krediye eklenen" v={kredi(st.seller.creditIn)} />
          <Row k="Tahsil edilen TL" v={tl(st.seller.cashFromBuyer)} />
          <Row k="Komisyon %2,5 (TL)" v={`− ${tl(st.seller.commissionCash)}`} />
          <Row k="Beyannamede: KDV (3/10)" v={`− ${tl(st.seller.kdvToState)}`} muted />
          <div className="border-t border-slate-100">
            <Row k="Net kalan TL" v={tl(st.seller.netCash)} strong />
          </div>
        </div>
      </div>
      <p className="text-xs text-slate-500">
        Banka kredisiyle 90 gün finansman maliyeti (politika faizi %{RULES.financeAnnualRate * 100}): <b>{tl(st.bankFinanceCost)}</b>. Platformda alıcı komisyonu: <b>{tl(st.buyerCommission)}</b>. KDV ve tevkifat oranları mali müşavire teyit ettirilecek.
      </p>
    </div>
  )
}
