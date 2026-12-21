// Sunum metinleri. Rakamlar proje özetindeki kaynaklardan; varsayımlar "varsayım" diye işaretli.

import { settlement } from '@/lib/credit'

/** Demo senaryosundaki iş: 500 adet tişört dikimi, 15.000 TL, %100 kredi */
export const DEMO_JOB = settlement(15_000, 100)
/** A’nın C’de harcadığı nakış işi: 600 adet × 14 TL */
export const DEMO_SPEND = settlement(8_400, 100)

/** Asansör cümlesi: [hedef kullanıcı] için, [sorun] sorununu [çözüm] ile çözerek [sonuç] sağlıyoruz. */
export const ELEVATOR = {
  user: 'Tekstil atölyeleri',
  problem: 'bir yanda boş makine, öbür yanda yetişmeyen sipariş',
  solution: 'yapay zekâ eşleştirmeli kredi takası',
  result: 'nakit kullanmadan iki tarafa da iş',
}

/** Takım + adım slaytı. Ad ve görevleri buraya yazın. */
/** photoFocus: yüzün fotoğraftaki yeri (x% y%), photoZoom: yuvarlak içinde yakınlaştırma */
export const TEAM: { name: string; role: string; photo?: string; photoFocus?: string; photoZoom?: number }[] = [
  { name: 'Efe Can Özgercik', role: 'Matematik Mühendisliği', photo: '/team/efe-can-ozgercik.jpg', photoFocus: '50% 45%', photoZoom: 1.6 },
  { name: 'Hakkı Talha Özaslan', role: 'Matematik Mühendisliği', photo: '/team/hakki-talha-ozaslan.jpg', photoFocus: '52% 38%', photoZoom: 2 },
  { name: 'Mustafa Emre Yavuz', role: 'Matematik Mühendisliği', photo: '/team/mustafa-emre-yavuz.jpg', photoFocus: '61% 37%', photoZoom: 3.5 },
  { name: 'Akif Duran', role: 'İşletme', photo: '/team/akif-duran.jpg', photoFocus: '48% 50%', photoZoom: 1.5 },
  { name: 'Sami Kuş', role: 'Matematik Mühendisliği', photo: '/team/sami-kus.jpg', photoFocus: '50% 44%', photoZoom: 2.6 },
]

/**
 * Kanıt slaytı: Sardex (kredi defteri) + Xometry (yapay zekâ eşleştirme) = Mekik.
 * Sardex rakamları 2020 yatırım turu haberlerinden (~6.000 kullanıcı, 12 bölge); Xometry Nasdaq: XMTR.
 */
export const PROOF: { tag: string; name: string; what: string; detail: string; highlight?: boolean }[] = [
  {
    tag: 'İtalya · 2009',
    name: 'Sardex',
    what: 'Nakitsiz kredi defteri: 1\u00a0Sardex\u00a0=\u00a01\u00a0€',
    detail: '2008 krizinden sonra Sardinya’da kuruldu. Nakit bulamayan işletmeler eksi limitle birbirine iş ve kapasite satıyor. ~6.000 işletme; İtalya’da 12 bölgeye yayıldı (Venetex, Piemex, Liberex).',
  },
  {
    tag: 'ABD · Nasdaq',
    name: 'Xometry',
    what: 'Boş kapasiteyi yapay zekâyla eşleştirme',
    detail: 'CNC, 3D baskı ve sac işleme atölyelerini sipariş sahipleriyle yapay zekâ destekli anlık fiyatlama ve eşleştirmeyle buluşturuyor. Halka açık, milyar dolarlık şirket.',
  },
  {
    tag: 'Türkiye · tekstil',
    name: 'Mekik',
    what: 'İkisini birleştiriyoruz',
    detail: 'Yapay zekâ boş makineyi buluyor, kredi defteri ödemeyi yapıyor. Para çıkmadan iş dönüyor; biz aradan küçük bir komisyon alıyoruz.',
    highlight: true,
  },
]

/**
 * Büyüme yol haritası (Takım + adım slaytı).
 * Varsayım: atölye başına ayda 2 iş × 15.000 TL; net gelir = %5 komisyon − 1 puan teminat = %4.
 */
export const GROWTH: { phase: string; size: string; where: string; goal: string; volume: string; revenue: string }[] = [
  {
    phase: 'Pilot',
    size: '30 atölye',
    where: 'Görüştüğümüz atölyeler ve tedarik zincirleri, tek bölge',
    goal: 'Kredi dolaşıyor mu, temerrüt düşük mü?',
    volume: '0,9 mn TL/ay iş',
    revenue: '~432 bin TL/yıl',
  },
  {
    phase: 'Bölge',
    size: '300 atölye',
    where: 'Aynı tekstil kümesinde yoğun ağ: kesim, dikim, nakış, baskı, ütü-paket',
    goal: 'Her iş, ağ içinde harcanacak yer buluyor',
    volume: '9 mn TL/ay iş',
    revenue: '~4,3 mn TL/yıl',
  },
  {
    phase: 'Türkiye',
    size: '1.000 atölye',
    where: 'Yeni tekstil merkezleri; üyelik paketi ve işlem verisinden finans skoru',
    goal: 'Komisyona ek gelir kalemleri',
    volume: '30 mn TL/ay iş',
    revenue: '~14,4 mn TL/yıl',
  },
]

/** Konuşmacı notları: açılış + 6 slaytın her biri için süre ve söylenecekler. N tuşuyla açılır. */
export const NOTES: { time: string; text: string }[] = [
  {
    time: '0:00–0:10',
    text: 'Jüriye bak, asansör cümlesini ezberden ve yavaş söyle: "Biz Mekik’iz. Tekstil atölyeleri için, bir yanda boş makine, öbür yanda yetişmeyen sipariş sorununu yapay zekâ eşleştirmeli kredi takasıyla çözerek nakit kullanmadan iki tarafa da iş sağlıyoruz." Kısa dur, → ile Problem’e geç.',
  },
  {
    time: '0:10–0:45',
    text: '"Bu fikre bir arkadaşımızın babasıyla konuşarak ulaştık. Kendisinin bir tekstil atölyesi var. Onunla birlikte 15 atölyeyle görüştük: 5’inde makineler boşta bekliyor, 10’u gelen siparişleri yetiştiremiyor. Nakit yoksa iş devredilmiyor: makine boş kalıyor, müşteri kaçıyor." Sonra → ile iki rakamı aç: "Tekstilde makinelerin üçte biri boş. Geçen yıl sektörde 466 konkordato ve iflas yaşandı." Kaynakları okuma.',
  },
  {
    time: '0:45–1:10',
    text: '"Nasıl mı? Atölyeler birbirine nakit yerine krediyle iş yaptırıyor. İşi yapan kredi kazanıyor, kazandığını ağdaki başka bir atölyede harcıyor." → Üç adım: "Boş makineni yaz, yapay zekâ eşleştirsin, teslimde kredi el değiştirsin." → Kredi kuralları: "Bir kredi bir lira. Nakdi olmayan, geçmiş işleriyle kazandığı limitle ödüyor. Kredi nakde çevrilmiyor, ağın içinde dönüyor. Yeni üyeye limit yok; limit yaptığı işle büyüyor." Abartma: "Batma riskini bitirmiyoruz, azaltıyoruz."',
  },
  {
    time: '1:10–1:40',
    text: 'Her adımı sol tık / → ile sen ilerlet (6 adım). Sadece sonucu anlat: "B’nin nakdi yok ama eksi limitle ödüyor; A’nın boş hattı 15 bin liralık işe döndü; A kazandığını C’nin boş nakışında harcıyor. Hiç nakit dönmedi."',
  },
  {
    time: '1:40–1:52',
    text: '"Bu da şu an Vercel’de canlı çalışan ürünümüzün arayüzü: asistan, boş kapasite ilanları, yüzde 98 yapay zekâ eşleşmesi ve kredi defteri uçtan uca hazır."',
  },
  {
    time: '1:52–2:15',
    text: 'Jüri cümlesi: "Diğerleri atölyeleri buluşturuyor ama ödeme yine nakit. Mekik’te iş, nakit olmadan el değiştiriyor." → Alternatifler: "Klasik fasonda işi devretmek nakit ister; barter her sektöre dağılır; ilan uygulamalarında ödeme yine nakit." → "Gelirimiz her işten yüzde 5 komisyon; eşleştirme ücretsiz."',
  },
  {
    time: '2:15–2:30',
    text: '"İki kanıtlanmış modeli birleştiriyoruz." → "Sardex, İtalya’da 2009’dan beri nakitsiz kredi defteri işletiyor: 1 Sardex = 1 Euro, bugün 12 bölgede. Xometry, ABD’de boş kapasiteyi yapay zekâyla eşleştiren, halka açık milyar dolarlık bir şirket. Biz ikisini birleştiriyoruz: para çıkmadan iş dönüyor, biz aradan küçük bir komisyon alıyoruz."',
  },
  {
    time: '2:30–2:48',
    text: '"Görüştüğümüz 8–10 atölyeyle başlayıp 30 atölyelik pilot yapıyoruz; hedef kredinin dolaştığını görmek. Sonra aynı tekstil kümesinde 300 atölye, ardından Türkiye’de 1.000 atölye. Her atölye kendi tedarik zincirini getiriyor; 1.000 atölyede yıllık yaklaşık 14 milyon TL net gelir."',
  },
  {
    time: '2:48–3:00',
    text: 'Takımı tanıt ve kapat: "Dördümüz matematik mühendisliğinden, biri işletmeden; beş kişilik bir ekibiz. Mekik: nakit kullanmadan iki tarafa da iş. Teşekkürler." Jüriye bak, soruyu bekle.',
  },
]

export type QA = { q: string; a: string; points: string[]; note?: string }

/** Soru-cevap için gizli ekranlar (S tuşu). */
export const QAS: QA[] = [
  {
    q: 'Tanışınca telefona kaçmazlar mı?',
    a: 'Eşleştirmeyi telefona taşıyabilirler, krediyi taşıyamazlar.',
    points: [
      'Nakdi olmayan B, eksi limitini yalnızca platformda kullanabilir.',
      'Zincir telefonla kurulmaz: "B’ye iş yaptım, karşılığını C ödesin" ancak ortak defterle olur.',
      'Dışarıda yapılan iş limite yazılmaz; platformda kalmanın değeri her işlemle artar.',
      'Kabul edilen kayıp: parası olan iki tanıdığın telefonla anlaşması. Hedefimiz nakdi olmayan atölye.',
    ],
  },
  {
    q: 'KDV ne olacak?',
    a: 'KDV’yi gizlemiyoruz, otomatikleştiriyoruz.',
    points: [
      'Her iş faturalı; teslim onaylanınca tevkifatlı e-fatura kesilir (demoda önizleme).',
      'Fason tekstilde KDV’nin 7/10’unu alıcı devlete öder (2021’de 5/10’dan 7/10’a çıktı).',
      'KDV dahil tutar kredi defterinde mahsup edilir; nakit yalnızca devlete gider.',
      'Ekranda her işin nakit etkisi görünür: bugün ödenecek, beyannamede ödenecek ve indirilecek tutar.',
    ],
    note: 'Güncel KDV ve tevkifat oranları mali müşavire teyit ettirilecek.',
  },
  {
    q: 'Bu e-para mı? Hukuken ne?',
    a: 'Kredi nakde çevrilmiyor, platform fon tutmuyor.',
    points: [
      'Türkiye’de barter için özel kanun yok; ilişki üyelik sözleşmesiyle kurulur.',
      'Kredi bir cari hesap kaydıdır; Yargıtay barter çekini Çek Kanunu kapsamında saymıyor.',
      'Krediyi nakit karşılığı satan üyelikten çıkarılır (WIR kuralı).',
      '6493 sayılı Kanun kapsamı için pilottan önce hukuki görüş alınacak.',
    ],
  },
  {
    q: 'Türk Barter, Fason Ara gibi rakiplerden farkınız?',
    a: 'Onlar ya her sektörden stok takası ya ilan panosu; biz tek sektörde bozulan kapasite ve finansman.',
    points: [
      'Klasik barter firmaları: her sektör, borç dolar cinsinden, iki taraftan %4 komisyon.',
      'Fason Ara: atölyeyi müşteriyle buluşturan ilan uygulaması, ödeme nakit.',
      'Banka ve faktoring: faizli nakit kredi.',
      'Biz: TL, tek sektör ve tek bölge (yoğun ağ), gerçek zamanlı eşleştirme, işlem verisine dayalı limit, WhatsApp kadar kolay.',
    ],
  },
  {
    q: 'Batan üye olursa? Temerrüt?',
    a: 'Yeni üyeye limit yok; limit geçmişle büyür, açığı teminat havuzu kapatır.',
    points: [
      'Eksi limit = min(son 90 günde verdiği hizmetin %30’u, tavan). Açıklanabilir kural.',
      'Komisyonun 1 puanı teminat havuzuna gider; batan üyenin borcu diğer üyelere yıkılmaz.',
      'Bakiye trendinden erken uyarı; ileride işlem geçmişinden risk skoru.',
    ],
  },
  {
    q: 'Kredi birikir, harcanacak yer kalmazsa?',
    a: 'Zincirin her halkası ağda: kesim, dikim, overlok, nakış, baskı, ütü-paket.',
    points: [
      'Artı bakiye tavanı var (Sardex’te cironun yaklaşık %10’u).',
      'Bakiyesi şişen atölyeye yapay zekâ kimin kapasitesinin ne zaman boş olduğunu önerir.',
      'Kredinin birikip ölü kalmasını önleyen ana mekanizma bu öneri.',
    ],
  },
  {
    q: 'Nasıl para kazanıyorsunuz? Ölçek?',
    a: 'Eşleştirme ücretsiz; gelir, her işin tutarından %5 komisyon (alıcı %2,5 + satıcı %2,5).',
    points: [
      '30 atölye (pilot): ayda 0,9 milyon TL iş hacmi → yıllık ~432 bin TL net gelir.',
      '300 atölye: 9 milyon TL/ay → ~4,3 milyon TL/yıl. 1.000 atölye: 30 milyon TL/ay → ~14,4 milyon TL/yıl.',
      'Sonra: üyelik (yüksek limit, öncelikli eşleşme); atölyenin açık rızasıyla işlem verisinden banka ve faktoring skoru.',
    ],
    note: 'Varsayım: atölye başına ayda 2 iş × 15.000 TL (her iş %100 kredi); net = %5 − 1 puan teminat. Pilotun amacı gelir değil, kredinin dolaştığını kanıtlamak.',
  },
  {
    q: 'Fason işin bir kısmı faturasız yapılıyor.',
    a: 'Faturalı geçmiş = kredi limiti = ileride banka skoru.',
    points: [
      'Faturasız işe aracılık edilmez; ilk hedef kayıtlı atölyeler.',
      'Faturalı çalışmanın ödülü somut: platformdaki limit büyür.',
      'Bu en büyük benimseme riskimiz; açıkça söylüyoruz.',
    ],
  },
  {
    q: 'Yapay zekâ tam olarak ne yapıyor?',
    a: 'İlan düzenlemek değil, krediyi dolaştırmak.',
    points: [
      'Okur: WhatsApp’a yazılan mesajdan makine tipi, boş gün, adet ve fiyatı çıkarır; uygulama indirmek gerekmez.',
      'Eşleştirir: makine tipi, tarih, adet ve teslim puanına göre en uygun boş kapasiteyi bulur. Cuma boş kalan makine cumartesi satılamaz.',
      'Önerir: bakiyesi şişen atölyeye nerede harcayacağını söyler.',
    ],
  },
]
