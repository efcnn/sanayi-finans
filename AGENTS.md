# AGENTS.md

Projenin anayasası ve tek kaynağı. Bütün ajanlar (Claude Code, Codex, Gemini vb.) ve ekip buna uyar.
Ayrıntılar `docs/` altında.

## Fikir
[?] Henüz kesinleşmedi. Case: Sanayi ve finans dikeyinde verimlilik (HackVenture 2026). → `docs/fikir.md`

## MVP Amacı
[?] Jüriye 20 Aralık 21.00'de canlı gösterilebilecek, çalışan tek bir akış.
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
- Ortak dosyalar (backlog.md, backloglog.md, package.json) herkese açıktır. AGENTS.md için Efe'nin izni gerekir.
- Sahibi olmayan bir alan varsa ajan önce sahip atanmasını ister.

## Monorepo Düzeni
```
AGENTS.md, CLAUDE.md      Anayasa (CLAUDE.md yalnızca @AGENTS.md içerir)
backlog.md                Açık işler
backloglog.md             Biten işler ve kararlar
.env.example              Gerekli anahtarların listesi (değerleri yok)
docs/                     fikir.md, is-modeli.md, mimari.md, sunum/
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
- AGENTS.md'ye bir şey yazılmadan önce Efe'den izin alınır.

## Backlog Kuralları
- Her iş backlog.md'de tek satırdır: `- [ ] Açıklama — sahibi — öncelik (P0/P1/P2)`
- Biten iş backlog.md'den silinir ve backloglog.md'ye tarih-saatle eklenir.
- Önemli kararlar da backloglog.md'ye yazılır: `KARAR: ...`
