# Mekik (çalışma adı) · MVP demo

Tekstil atölyeleri boştaki makine kapasitesini birbirine nakit yerine krediyle satar; kazandığı krediyi ağdaki başka bir atölyede harcar.

## Çalıştırma

Uygulama repodaki `apps/web/` klasöründedir; komutlar orada çalıştırılır.

```bash
cd apps/web
npm install
npm run dev          # http://localhost:3000, geliştirme (ilk açılışlar yavaş)
npx next build && npx next start   # sunum için: hızlı production modu
```

Vercel'de projenin kök klasörü (Root Directory) `apps/web` seçilmelidir.

İnternet bağlantısı, veritabanı, API anahtarı ya da ortam değişkeni gerekmez. Veri sunucunun belleğinde tutulur: sunucu açılınca sahte veriyle kurulur, yeniden başlatılınca ya da **Demo verisini sıfırla** ile baştan kurulur. Asistan ve eşleştirme kural tabanlıdır, dış servise gitmez.

> Vercel gibi sunucusuz ortamlarda istekler farklı sunuculara düşebildiği için yapılan değişiklikler kaybolabilir. Sunumda uygulamayı yerelde production modunda çalıştırın.

## Demo verisi

Giriş sayfasında ya da sol alttaki **Demo verisini sıfırla** ile 9 demo atölye, makineleri, ilanları, açık işleri ve son 90 günlük kredi geçmişi yeniden kurulur. Tarihler sıfırlama gününe göre göreli. Komut satırından: `curl -X POST http://localhost:3000/api/demo/reset`

Demo atölyeleri: VKN 1111111111 (A · Yıldız Tekstil) … 9999999999 (Merkez Fason). Kayıtlı olmayan bir VKN + ad ile yeni atölye açılır (yeni üyenin eksi limiti 0).

## 2 dakikalık demo akışı

1. **A · Yıldız Tekstil** → Asistan → "Cuma dikim hattım boş, günde 800 adet tişört çıkarırım." → Onayla ve yayınla.
2. Üstten **B · Deniz Konfeksiyon**'a geç → Asistan → "500 adet tişört dikimi lazım, cumaya. Adet başı 30 TL." → yayınla → Uygun atölyeler: Yıldız Tekstil en üstte → **Teklif gönder**.
3. **A**'ya geç (aynı sayfada kalır) → Kabul et → Teslim ettim. **B**'ye geç → fatura önizlemesi ve nakit etkisi → **Teslimi onayla**: 15.000 kredi A'ya geçer, B eksi limitle öder.
4. **A** → Panel: bakiye 23.500 → **Harcama önerisi**: Nakış Sanat perşembe–cuma boş → karta tıkla → "Bu kapasiteyi talep et".
5. **Dashboard**: eşleşme oranı, kredi devir süresi, değerlendirilen atıl kapasite, kaçınılan finansman maliyeti, temerrüt oranı.

## Yapı

- `lib/config.ts`: tüm oranlar (KDV, tevkifat, komisyon, limit, tavan)
- `lib/credit.ts`: hesaplaşma, bakiye, eksi limit
- `lib/matching.ts`: kural tabanlı eşleştirme puanı (tip 40, tarih 30, kapasite 20, puan 10)
- `lib/ai.ts`, `lib/parse.ts`: kural tabanlı asistan ve öneriler
- `lib/db.ts`: bellek içi demo veritabanı
- `lib/seed.ts`: sahte demo verisi
- `app/actions.ts`: tüm sunucu eylemleri

Demo kısıtları: şifre yok, gerçek ödeme ve e-fatura yok, 48 saat itiraz ve kısmi onay yok.

## Sunum (`/sunum`)

3 dakikalık sunum için tam ekran HTML sunumu. Giriş gerektirmez.

| Tuş | İşlev |
|---|---|
| → / boşluk / Enter | İleri. Demo ekranı 8 saniyede bir kendiliğinden ilerler. |
| ← | Geri |
| F | Tam ekran |
| N | Konuşmacı notu: süre aralığı ve ne söyleneceği |
| T / R | Süre sayacını aç-kapat / sıfırla. 2:30'da sarı, 3:00'te kırmızı olur. |
| S | Gizli soru-cevap ekranları. 1–9 ve 0 ile cevap açılır, Esc ile listeye dönülür. |
| D | Canlı uygulamayı yeni sekmede açar |
| H | Kısayol yardımı |

Metinler `components/pitch/content.ts` dosyasında: konuşmacı notları ve soru-cevaplar.
