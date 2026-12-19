// Sunum metinleri. Rakamlar proje özetindeki kaynaklardan; varsayımlar "varsayım" diye işaretli.

import { settlement } from '@/lib/credit'

/** Demo senaryosundaki iş: 500 adet tişört dikimi, 15.000 TL, %100 kredi */
export const DEMO_JOB = settlement(15_000, 100)
/** A’nın C’de harcadığı nakış işi: 600 adet × 14 TL */
export const DEMO_SPEND = settlement(8_400, 100)

/** Konuşmacı notları: her ana ekran için süre ve söylenecekler. N tuşuyla açılır. */
export const NOTES: { time: string; text: string }[] = [
  {
    time: '0:00–0:15',
    text: 'Jüriye bak, soruyla aç. "Babamın atölyesinde makineler boş. Komşusu siparişi kapasite yok diye geri çeviriyor." Kısa dur. → "Aradaki tek eksik: nakit."',
  },
  {
    time: '0:15–0:45',
    text: 'Üç rakamı tek tek söyle, her birinden sonra yarım saniye dur. "Makinelerin üçte biri boş. 100 lira kâra 130 lira finansman gideri. Faiz yüzde 36." Kaynakları okuma.',
  },
  {
    time: '0:45–1:05',
    text: 'Asansör cümlesini ezberden, yavaş söyle. Sonra üç adımı tek nefeste: "Boş makineni yaz, yapay zekâ eşleştirsin, teslimde kredi el değiştirsin."',
  },
  {
    time: '1:05–2:00',
    text: 'Demo kendiliğinden ilerler (→ ile hızlandır). Sadece sonucu anlat: "B’nin nakdi yok ama eksi limitle ödüyor; A’nın boş hattı 15 bin liralık işe döndü; A kazandığını C’nin boş nakışında harcıyor. Hiç nakit dönmedi."',
  },
  {
    time: '2:00–2:30',
    text: 'Jüri cümlesi: "Eşleştirmeyi bedava veriyoruz çünkü telefona kaçabilir; krediyi satıyoruz çünkü kredi telefona kaçamaz." Sonra: "B bankadan 1.332 lira faiz öderdi, bizde 375 lira komisyon."',
  },
  {
    time: '2:30–2:50',
    text: '"Bu model yeni değil: İsviçre’de WIR 1934’ten, Sardinya’da Sardex 2009’dan beri çalışıyor ve krizde büyüyor. Türkiye tekstili şu an o krizde."',
  },
  {
    time: '2:50–3:00',
    text: 'Sonraki adımı söyle ve sus: "Babamın çevresindeki atölyelerle 30 atölyelik pilot. Teşekkürler." Jüriye bak, soruyu bekle.',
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
    q: 'İşçi maaşı, elektrik krediyle ödenmez.',
    a: 'Hibrit ödeme: satıcı kredi oranını %30–100 arasında kendisi seçer.',
    points: [
      'Kalan kısım TL ödenir; maaş ve elektrik gibi nakit giderler karşılanır.',
      'Boş saatte maaş zaten ödeniyorsa, boş makineyi doldurmanın ek maliyeti düşük (sektörden doğrulanacak).',
    ],
  },
  {
    q: 'Nasıl para kazanıyorsunuz? Ölçek?',
    a: 'Eşleştirme ücretsiz; gelir, işin kredili kısmından %5 komisyon (alıcı %2,5 + satıcı %2,5).',
    points: [
      '30 atölye (pilot): ayda 0,9 milyon TL kredili hacim → yıllık ~432 bin TL net gelir.',
      '300 atölye: 9 milyon TL/ay → ~4,3 milyon TL/yıl. 1.000 atölye: 30 milyon TL/ay → ~14,4 milyon TL/yıl.',
      'Sonra: üyelik (yüksek limit, öncelikli eşleşme); atölyenin açık rızasıyla işlem verisinden banka ve faktoring skoru.',
    ],
    note: 'Varsayım: atölye başına ayda 2 iş × 15.000 TL, tamamı kredili; net = %5 − 1 puan teminat. Pilotun amacı gelir değil, kredinin dolaştığını kanıtlamak.',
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
