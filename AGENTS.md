# AGENTS.md

Projenin anayasası ve tek kaynağı. Bütün ajanlar (Claude Code, Codex, Gemini vb.) ve ekip buna uyar.
Ayrıntılar `docs/` altında.

## Fikir
[?] Henüz kesinleşmedi. Case: Sanayi ve finans dikeyinde, sanayide verimlilik (HackVenture 2026). → `docs/fikir.md`

## MVP Amacı
[?] Jüriye 20 Aralık 17.00'de canlı gösterilebilecek, çalışan tek bir akış.
Kapsam dışındaki her şey backlog'a yazılır, koda girmez.

## Ekip ve Görevler
| Kişi | Görev | Sahip olduğu alan |
|------|-------|-------------------|
| [?]  | [?]   | [?]               |

## Sahiplik Kuralı
- Kimse başkasının görevine veya alanına dokunmaz.
- Ajan, oturumun başında kiminle çalıştığını bilmiyorsa sorar.
- Kişi kendi alanı dışında bir değişiklik isterse ajan **durur ve uyarır**:
  "Bu alan <sahibi>'na ait. Değişikliği ona danış ya da backlog'a not düş."
- [?] Uyarıdan sonra ısrar edilirse ne olacağı henüz karara bağlanmadı.
- Ortak dosyalar (package.json vb.) herkese açıktır.
- **AGENTS.md ve CLAUDE.md yalnızca Efe tarafından değiştirilir.** Başka biri isterse ajan durur, değişikliği yapmaz ve isteği Efe'ye iletmesini söyler. Efe ile çalışırken de yazmadan önce izin alınır.
- Sahibi olmayan bir alan varsa ajan önce sahip atanmasını ister.

## Monorepo Düzeni
```
AGENTS.md, CLAUDE.md      Anayasa (CLAUDE.md yalnızca @AGENTS.md içerir)
backlog.md, backlog-log.md  Kişisel, git'e girmez (bkz. Backlog ve İş Takibi)
.env.example              Gerekli anahtarların listesi (değerleri yok)
docs/                     fikir.md, is-modeli.md, mimari.md, sunum/, templates/
apps/web/                 Tek uygulama (Next.js: arayüz + sunucu)
  src/app/                Sayfalar. İnce tutulur, sadece özellikleri birleştirir.
  src/features/<ad>/      Her özellik bir klasör, her klasörün bir sahibi var
  src/shared/             Ortak UI, tipler, yardımcı kod (tek sahibi var)
  data/                   Sahte demo verisi, JSON (tek sahibi var)
```
Yeni bir uygulama gerekirse (ör. `apps/ml/`) ekip onayıyla `apps/` altına eklenir.

## Değişmez Teknik Kurallar
- Yığın: Next.js + TypeScript + Tailwind + shadcn/ui, grafikler için Recharts, yayın için Vercel.
- Özellikler birbirini doğrudan import etmez. Ortak ihtiyaç `shared/` üzerinden karşılanır.
- Gizli anahtarlar (.env) asla commit edilmez.
- Demo internet veya API olmadan da sahte veriyle çalışabilmeli. Yapay zekâ çağrısının yedeği sahte cevaptır.
- Yeni bağımlılık eklemeden önce ekipten onay alınır.

## Git
- `main` her zaman çalışır durumda olur.
- Ajanlar commit yapabilir ama **her push'tan önce izin ister**. Bir onay yalnızca o push içindir.
- AGENTS.md ve CLAUDE.md için bkz. Sahiplik Kuralı (yalnızca Efe).

## Backlog ve İş Takibi
- Backlog kişiseldir: her geliştirici kendi kopyasını tutar. Dosyalar `.gitignore`'dadır, asla commit edilmez.
- Kurmak isteyen kök dizinde: `cp docs/templates/backlog*.md .`
- Dosyalar yoksa ajan backlog tutmaz. Kurulmasını kendisi önermez, sadece istenirse kurar.
- Açık işler `backlog.md`, geçmiş `backlog-log.md` dosyasında tutulur.
- Oturum başında `backlog.md`'nin tamamını oku. `backlog-log.md`'nin tamamını OKUMA; gerekirse yalnızca son ~5 kayda bak (dosyanın sonu).
- Yarım kalan, ertelenen veya karar bekleyen her iş `backlog.md`'ye yazılır; hiçbir iş kayıtsız bırakılmaz.
- İş bitince maddeyi `backlog.md`'den SİL ve `backlog-log.md`'nin SONUNA kapanış kaydı ekle.
- `backlog-log.md` yalnızca sona eklenir; eski kayıtlar düzenlenmez veya silinmez.
- Oturum sonunda "Devir Notu" bölümünü baştan yaz (ekleme yapma), en fazla 15 satır.
