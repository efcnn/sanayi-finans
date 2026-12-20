// Sahte demo verisi. Tarihler sıfırlama anına göre göreli kurulur.
// Senaryo: A = Yıldız Tekstil (dikim hattı boş kalıyor), B = Deniz Konfeksiyon (kapasitesi yetmiyor),
// C = Nakış Sanat (nakış makinesi perşembe boş).

import type { DemoDb } from './db'
import { addDays, nextWeekday, today } from './dates'
import { approvalRows } from './ledger'

type WsKey = 'yildiz' | 'deniz' | 'nakis' | 'ekin' | 'usta' | 'renk' | 'pak' | 'gunes' | 'merkez' | 'kaya'

const WORKSHOPS: { key: WsKey; vkn: string; name: string; district: string; specialty: string; rating: number; demo: boolean }[] = [
  { key: 'yildiz', vkn: '1111111111', name: 'Yıldız Tekstil', district: 'Bağcılar', specialty: 'Dikim', rating: 4.7, demo: true },
  { key: 'deniz', vkn: '2222222222', name: 'Deniz Konfeksiyon', district: 'Merter', specialty: 'Konfeksiyon', rating: 4.5, demo: true },
  { key: 'nakis', vkn: '3333333333', name: 'Nakış Sanat Atölyesi', district: 'Güngören', specialty: 'Nakış', rating: 4.8, demo: true },
  { key: 'ekin', vkn: '4444444444', name: 'Ekin Kesimhane', district: 'Zeytinburnu', specialty: 'Kesim', rating: 4.4, demo: true },
  { key: 'usta', vkn: '5555555555', name: 'Usta Overlok', district: 'Bağcılar', specialty: 'Overlok, reçme', rating: 4.6, demo: true },
  { key: 'renk', vkn: '6666666666', name: 'Renk Baskı', district: 'Esenler', specialty: 'Baskı', rating: 4.3, demo: true },
  { key: 'pak', vkn: '7777777777', name: 'Pak Ütü Paket', district: 'Merter', specialty: 'Ütü-paket', rating: 4.5, demo: true },
  { key: 'gunes', vkn: '8888888888', name: 'Güneş Örme', district: 'Bayrampaşa', specialty: 'Örme', rating: 4.2, demo: true },
  { key: 'merkez', vkn: '9999999999', name: 'Merkez Fason', district: 'Güngören', specialty: 'Dikim, overlok', rating: 4.1, demo: true },
  { key: 'kaya', vkn: '1010101010', name: 'Kaya Fason (ayrıldı)', district: 'Esenler', specialty: 'Dikim', rating: 3.2, demo: false },
]

const MACHINES: [WsKey, string, number | null, number | null, string | null, string | null][] = [
  ['yildiz', 'Düz dikiş', 12, 800, 'Juki DDL-8700', 'Tişört dikim hattı, 12 makine'],
  ['yildiz', 'Overlok', 4, 600, 'Pegasus M900', null],
  ['yildiz', 'Reçme', 2, 500, 'Yamato VC', null],
  ['deniz', 'Düz dikiş', 8, 500, 'Brother S-7200', null],
  ['deniz', 'Overlok', 3, 400, 'Siruba 757', null],
  ['deniz', 'Ütü-paket', 1, 600, null, 'Buharlı ütü masası'],
  ['nakis', 'Nakış', 2, 450, 'Tajima 6 kafa', 'Logo ve göğüs nakışı'],
  ['nakis', 'Nakış', 1, 80, 'Barudan tek kafa', 'Numune işleri'],
  ['ekin', 'Kesim', 1, 2000, 'Eastman otomatik kesim', null],
  ['ekin', 'Kesim', 2, 800, null, 'Pastal masası, 12 m'],
  ['usta', 'Overlok', 10, 1200, 'Yamato AZ8000', null],
  ['usta', 'Reçme', 6, 900, 'Kansai Special', null],
  ['renk', 'Baskı', 1, 1500, 'M&R serigrafi, 8 renk', null],
  ['renk', 'Baskı', 1, 400, null, 'Dijital transfer baskı'],
  ['pak', 'Ütü-paket', 6, 2500, null, 'Buharlı ütü ve paketleme bandı'],
  ['gunes', 'Örme', 4, 300, 'Stoll düz örme', null],
  ['merkez', 'Düz dikiş', 6, 400, 'Juki DDL-9000', null],
  ['merkez', 'Overlok', 2, 300, null, null],
]

// sağlayıcı, alıcı, iş tipi, başlık, adet, birim fiyat, kredi oranı (her zaman 100), kaç gün önce onaylandı
const HISTORY: [WsKey, WsKey, string, string, number, number, number, number][] = [
  ['deniz', 'merkez', 'Düz dikiş', '1.000 adet gömlek dikimi', 1000, 24, 100, 78],
  ['deniz', 'gunes', 'Düz dikiş', '1.100 adet hırka dikimi', 1100, 20, 100, 56],
  ['deniz', 'renk', 'Düz dikiş', '1.300 adet tişört dikimi', 1300, 20, 100, 31],
  ['ekin', 'deniz', 'Kesim', '5.000 adet kesim', 5000, 4, 100, 62],
  ['usta', 'deniz', 'Overlok', '2.000 adet sweatshirt overloğu', 2000, 9, 100, 47],
  ['pak', 'deniz', 'Ütü-paket', '4.000 adet ütü-paket', 4000, 3.5, 100, 26],
  ['nakis', 'deniz', 'Nakış', '1.000 adet logo nakışı', 1000, 16, 100, 12],
  ['yildiz', 'renk', 'Düz dikiş', '800 adet tişört dikimi', 800, 20, 100, 80],
  ['yildiz', 'ekin', 'Düz dikiş', '480 adet önlük dikimi', 480, 25, 100, 51],
  ['yildiz', 'pak', 'Düz dikiş', '700 adet tişört dikimi', 700, 20, 100, 21],
  ['usta', 'yildiz', 'Overlok', '1.200 adet overlok', 1200, 10, 100, 66],
  ['ekin', 'yildiz', 'Kesim', '2.750 adet kesim', 2750, 4, 100, 41],
  ['nakis', 'yildiz', 'Nakış', '750 adet göğüs nakışı', 750, 14, 100, 16],
  ['nakis', 'gunes', 'Nakış', '600 adet nakış', 600, 12, 100, 36],
  ['renk', 'nakis', 'Baskı', '1.500 adet serigrafi baskı', 1500, 6, 100, 29],
  ['pak', 'nakis', 'Ütü-paket', '2.000 adet ütü-paket', 2000, 3, 100, 9],
  ['usta', 'ekin', 'Overlok', '1.000 adet overlok', 1000, 8, 100, 23],
  ['pak', 'usta', 'Ütü-paket', '2.000 adet ütü-paket', 2000, 3.5, 100, 19],
  ['renk', 'usta', 'Baskı', '2.000 adet baskı', 2000, 5, 100, 34],
  ['merkez', 'renk', 'Düz dikiş', '1.100 adet tişört dikimi', 1100, 20, 100, 70],
  ['merkez', 'pak', 'Düz dikiş', '900 adet pantolon dikimi', 900, 20, 100, 44],
  ['merkez', 'usta', 'Düz dikiş', '750 adet dikim', 750, 20, 100, 30],
  ['merkez', 'nakis', 'Overlok', '1.500 adet overlok', 1500, 8, 100, 14],
  ['gunes', 'merkez', 'Örme', '800 adet triko örme', 800, 20, 100, 60],
  ['gunes', 'ekin', 'Örme', '700 adet kazak örme', 700, 20, 100, 38],
  ['gunes', 'usta', 'Örme', '400 adet hırka örme', 400, 20, 100, 15],
  ['renk', 'merkez', 'Baskı', '3.500 adet baskı', 3500, 6, 100, 48],
  ['renk', 'gunes', 'Baskı', '2.000 adet baskı', 2000, 6, 100, 20],
  ['ekin', 'merkez', 'Kesim', '4.250 adet kesim', 4250, 4, 100, 25],
  ['usta', 'merkez', 'Overlok', '1.000 adet overlok', 1000, 9, 100, 7],
  ['nakis', 'kaya', 'Nakış', '250 adet nakış', 250, 10, 100, 85],
]

const TABLES = ['ledger_entries', 'offers', 'jobs', 'listings', 'machines', 'workshops']

function ts(date: string, hour = 10): string {
  return `${date}T${String(hour).padStart(2, '0')}:00:00+03:00`
}

async function insert(dbc: DemoDb, table: string, rows: object[]) {
  if (!rows.length) return
  const { error } = await dbc.from(table).insert(rows)
  if (error) throw new Error(`${table}: ${error.message}`)
}

export async function seedDatabase(dbc: DemoDb) {
  for (const t of TABLES) {
    const { error } = await dbc.from(t).delete().not('id', 'is', null)
    if (error) throw new Error(`${t} silinemedi: ${error.message}`)
  }

  const T = today()
  const id: Record<WsKey, string> = {} as Record<WsKey, string>
  // Sabit kimlikler: sunucu yeniden başlasa da tarayıcıdaki oturum geçerli kalır
  WORKSHOPS.forEach((w) => (id[w.key] = `00000000-0000-4000-8000-${w.vkn.padStart(12, '0')}`))

  await insert(
    dbc,
    'workshops',
    WORKSHOPS.map((w, i) => ({
      id: id[w.key],
      vkn: w.vkn,
      name: w.name,
      district: w.district,
      specialty: w.specialty,
      rating: w.rating,
      is_demo: w.demo,
      demo_order: w.demo ? i + 1 : null,
      created_at: ts(addDays(T, -120)),
    })),
  )

  const machineRows = MACHINES.map(([k, type, quantity, daily_capacity, brand_model, description]) => ({
    id: crypto.randomUUID(),
    workshop_id: id[k],
    type,
    quantity,
    daily_capacity,
    brand_model,
    description,
    created_at: ts(addDays(T, -100)),
  }))
  await insert(dbc, 'machines', machineRows)
  const machineOf = (k: WsKey, type: string) => machineRows.find((m) => m.workshop_id === id[k] && m.type === type)?.id ?? null

  // Geçmiş: onaylanmış işler + kredi defteri
  const jobRows: object[] = []
  const ledgerRows: object[] = []
  for (const [p, b, type, title, qty, price, ratio, ago] of HISTORY) {
    const jid = crypto.randomUUID()
    const date = addDays(T, -ago)
    const total = qty * price
    jobRows.push({
      id: jid,
      workshop_id: id[b],
      job_type: type,
      title,
      quantity: qty,
      deadline: date,
      unit_price: price,
      total_amount: total,
      description: null,
      status: 'onaylandi',
      provider_id: id[p],
      credit_ratio: ratio,
      created_at: ts(addDays(date, -6)),
      accepted_at: ts(addDays(date, -5)),
      delivered_at: ts(addDays(date, -1)),
      approved_at: ts(date, 15),
    })
    ledgerRows.push(
      ...approvalRows({ id: jid, workshop_id: id[b], provider_id: id[p], total_amount: total, credit_ratio: ratio, title }, ts(date, 15)),
    )
  }
  // Kaya Fason üyelikten çıktı; eksi bakiyesi teminat havuzundan kapatıldı
  ledgerRows.push({
    job_id: null,
    from_workshop: null,
    to_workshop: id.kaya,
    kind: 'temerrut',
    credit_amount: 2500,
    cash_amount: 0,
    note: 'Üyelikten çıkış: eksi bakiye teminat havuzundan karşılandı',
    created_at: ts(addDays(T, -10)),
  })

  // Aktif boş kapasite ilanları
  const thursday = nextWeekday(T, 4)
  const listingRows = [
    { k: 'nakis', type: 'Nakış', s: thursday, e: addDays(thursday, 1), cap: 450, price: 14, ratio: 100, d: '6 kafalı nakış makinesi perşembe ve cuma boş. Logo, göğüs nakışı.' },
    { k: 'ekin', type: 'Kesim', s: addDays(T, 1), e: addDays(T, 5), cap: 2000, price: 4.5, ratio: 100, d: 'Otomatik kesim makinesi hafta içi boş.' },
    { k: 'usta', type: 'Overlok', s: addDays(T, 2), e: addDays(T, 6), cap: 1200, price: 9, ratio: 100, d: '10 overlok makinesi, sweatshirt ve tişört.' },
    { k: 'renk', type: 'Baskı', s: addDays(T, 3), e: addDays(T, 8), cap: 1500, price: 6, ratio: 100, d: 'Serigrafi 8 renk, numune hızlı.' },
    { k: 'pak', type: 'Ütü-paket', s: T, e: addDays(T, 4), cap: 2500, price: 3, ratio: 100, d: 'Ütü ve paket bandı bu hafta boş.' },
    { k: 'merkez', type: 'Düz dikiş', s: addDays(T, 5), e: addDays(T, 10), cap: 400, price: 30, ratio: 100, d: '6 makinelik küçük hat.' },
    { k: 'gunes', type: 'Örme', s: addDays(T, 7), e: addDays(T, 14), cap: 300, price: 20, ratio: 100, d: 'Düz örme makineleri gelecek hafta boş.' },
  ].map((l) => ({
    id: crypto.randomUUID(),
    workshop_id: id[l.k as WsKey],
    machine_id: machineOf(l.k as WsKey, l.type),
    machine_type: l.type,
    start_date: l.s,
    end_date: l.e,
    daily_capacity: l.cap,
    unit_price: l.price,
    credit_ratio: l.ratio,
    description: l.d,
    status: 'aktif',
    created_at: ts(addDays(T, -1), 9),
  }))
  await insert(dbc, 'listings', listingRows)
  const listingOf = (k: WsKey) => listingRows.find((l) => l.workshop_id === id[k])!.id

  // Açık ve süren işler
  const open = (k: WsKey, type: string, title: string, qty: number, price: number, deadline: number, extra: object = {}) => {
    const row = {
      id: crypto.randomUUID(),
      workshop_id: id[k],
      job_type: type,
      title,
      quantity: qty,
      deadline: addDays(T, deadline),
      unit_price: price,
      total_amount: qty * price,
      description: null as string | null,
      status: 'acik',
      created_at: ts(addDays(T, -1), 11),
      ...extra,
    }
    jobRows.push(row)
    return row.id
  }
  open('gunes', 'Overlok', '1.200 adet sweatshirt overloğu', 1200, 9, 6, { description: 'Kumaş bizden, 3 iplik overlok.' })
  open('ekin', 'Nakış', '800 adet logo nakışı', 800, 14, 8, { description: 'Tek renk göğüs logosu.' })
  open('merkez', 'Ütü-paket', '3.000 adet tişört ütü-paketi', 3000, 3, 5)
  open('renk', 'Düz dikiş', '400 adet önlük dikimi', 400, 28, 12, { description: 'Cepli iş önlüğü, numune hazır.' })
  const kesimJob = open('renk', 'Kesim', '2.000 adet kesim', 2000, 4.5, 6, { status: 'teklif' })
  const bodyJob = open('deniz', 'Overlok', '900 adet body overloğu', 900, 9, 4, {
    status: 'kabul',
    provider_id: id.usta,
    listing_id: listingOf('usta'),
    credit_ratio: 100,
    accepted_at: ts(addDays(T, -1), 14),
  })
  const hirkaJob = open('gunes', 'Ütü-paket', '1.500 adet hırka ütü-paketi', 1500, 4, 1, {
    status: 'teslim',
    provider_id: id.pak,
    listing_id: listingOf('pak'),
    credit_ratio: 100,
    accepted_at: ts(addDays(T, -3), 10),
    delivered_at: ts(addDays(T, -1), 17),
  })
  await insert(dbc, 'jobs', jobRows)
  await insert(dbc, 'ledger_entries', ledgerRows)

  await insert(dbc, 'offers', [
    { job_id: kesimJob, provider_id: id.ekin, listing_id: listingOf('ekin'), initiated_by: 'saglayici', credit_ratio: 100, message: 'Çarşamba kesebiliriz, kalıp bizde var.', status: 'bekliyor', created_at: ts(T, 9) },
    { job_id: bodyJob, provider_id: id.usta, listing_id: listingOf('usta'), initiated_by: 'talep', credit_ratio: 100, message: null, status: 'kabul', created_at: ts(addDays(T, -2), 10) },
    { job_id: hirkaJob, provider_id: id.pak, listing_id: listingOf('pak'), initiated_by: 'talep', credit_ratio: 100, message: null, status: 'kabul', created_at: ts(addDays(T, -4), 10) },
  ])

  return { workshops: WORKSHOPS.length, jobs: jobRows.length, ledger: ledgerRows.length }
}
