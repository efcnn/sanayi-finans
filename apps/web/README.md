# Mekik (çalışma adı) · MVP demo

Tekstil atölyeleri boştaki makine kapasitesini birbirine nakit yerine krediyle satar; kazandığı krediyi ağdaki başka bir atölyede harcar.

## İki sürüm

Uygulamanın iki sürümü var. Ekranlar, demo atölyeleri ve akış ikisinde de aynı; fark verinin nerede tutulduğu ve yapay zekâ çağrısı.

| | İnternetsiz sürüm (varsayılan) | API'ye bağlı sürüm |
|---|---|---|
| Nerede | `mekik-mvp` dalının son hali | `5206f9e` commit'i |
| Veri | Sunucunun belleğinde | Supabase veritabanında |
| Asistan ve öneriler | Kural tabanlı | Gemini; yanıt gelmezse kural tabanlı |
| İnternet | Gerekmez | Gerekir |
| Anahtar / `.env.local` | Gerekmez | Gerekir |
| Sunumda | **Bunu kullanın** | Yalnızca istenirse |

## Gereksinimler

- Node.js 20.9 veya üstü (`node -v` ile kontrol edin), npm, git
- Uygulama repodaki `apps/web/` klasöründedir; bütün komutlar orada çalıştırılır.

İlk kez indirmek için:

```bash
git clone https://github.com/efcnn/sanayi-finans.git
cd sanayi-finans
git switch mekik-mvp
cd apps/web
```

## A) İnternetsiz sürümü açma

Veritabanı, API anahtarı ya da ortam değişkeni gerekmez.

```bash
cd apps/web
npm install

# Sunum için (hızlı): önce derle, sonra başlat
npx next build
npx next start

# Ya da geliştirme modu (kod değişince kendini yeniler, ilk açılışlar yavaş)
npm run dev
```

Tarayıcıda açın:

- Uygulama: http://localhost:3000
- Sunum: http://localhost:3000/sunum

Veri sunucunun belleğinde durur: sunucu açılınca sahte veriyle kurulur. Sunucuyu kapatıp açmak ya da **Demo verisini sıfırla** veriyi baştan kurar. Durdurmak için terminalde `Ctrl + C`.

> Vercel gibi sunucusuz ortamlarda istekler farklı sunuculara düşebildiği için bu sürümde yapılan değişiklikler kaybolabilir. Sunumda uygulamayı kendi bilgisayarınızda production modunda (`next build` + `next start`) çalıştırın. `/sunum` sayfası Vercel'de de sorunsuz çalışır.

## B) API'ye bağlı sürümü açma (Supabase + Gemini)

Bu sürüm `5206f9e` commit'inde duruyor. Ayrı bir yerel dala alın:

```bash
git switch -c mekik-api 5206f9e
cd apps/web
npm install
```

`apps/web/.env.local` dosyasını oluşturun (git'e girmez, anahtarlar kimseyle paylaşılmamalı):

```bash
SUPABASE_URL=https://<proje-kimliği>.supabase.co
SUPABASE_KEY=<Supabase publishable key>
MEKIK_GEMINI_API_KEY=<Gemini API anahtarı>
GEMINI_MODEL=gemini-2.5-flash-lite
```

| Değişken | Nereden alınır |
|---|---|
| `SUPABASE_URL`, `SUPABASE_KEY` | Supabase'deki `mekik-demo` projesi: Project Settings → API. Tablolar yalnızca o projede var, şema repoda yok; değerleri proje sahibinden isteyin. |
| `MEKIK_GEMINI_API_KEY` | Google AI Studio → API keys. Yoksa `GEMINI_API_KEY` okunur. |
| `GEMINI_MODEL` | İsteğe bağlı. Varsayılan `gemini-2.5-flash-lite`; sunumda örneğin `gemini-2.5-flash`. |

Sonra A'daki gibi başlatın (`npx next build` + `npx next start` ya da `npm run dev`) ve giriş sayfasında bir kez **Demo verisini sıfırla**'ya basın.

Bilinmesi gerekenler:

- Gemini yanıt vermezse (anahtar yok, kredi bitti, zaman aşımı) uygulama kural tabanlı çalışmaya devam eder; kartlarda "Kural tabanlı" rozeti görünür. 20 Aralık 2026 itibarıyla mevcut anahtarın kredisi bitmişti.
- Windows'ta sistemde `GEMINI_API_KEY` adlı başka bir ortam değişkeni varsa `.env` değerini gölgeleyebilir; bu yüzden `MEKIK_GEMINI_API_KEY` adını kullanın.
- Supabase verisi ortaktır: aynı anahtarı kullanan herkes aynı veriyi görür, sıfırlama herkesi etkiler.

İnternetsiz sürüme dönmek için:

```bash
git switch mekik-mvp
cd apps/web
npm install
```

## Vercel

Vercel'de projenin kök klasörü (Root Directory) `apps/web` seçilmelidir. API'ye bağlı sürüm yüklenecekse ortam değişkenleri Vercel'in Settings → Environment Variables bölümüne girilir.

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
| → / boşluk / Enter / sol tık | İleri. Sunum, demo ekranı dahil, yalnızca siz basınca ilerler. |
| ← / sağ tık | Geri |
| F | Tam ekran |
| N | Konuşmacı notu: süre aralığı ve ne söyleneceği |
| T / R | Süre sayacını aç-kapat / sıfırla. 2:30'da sarı, 3:00'te kırmızı olur. |
| S | Gizli soru-cevap ekranları. 1–9 ve 0 ile cevap açılır, Esc ile listeye dönülür. |
| D | Canlı uygulamayı yeni sekmede açar |
| H | Kısayol yardımı |

Metinler `components/pitch/content.ts` dosyasında: konuşmacı notları ve soru-cevaplar.
