# Sanayi-Finans

> **Fabrikadaki her kaybı TL'ye çeviren, çözümünün finansmanını da bulan verimlilik platformu.**

HackVenture 2026 · Sanayi ve Finans dikeyi · Tema: **Verimlilik**

> ⚠️ Taslak: Proje adı, kapsam ve iş modeli hackathon süresince netleşecek.

---

## Problem

- Türkiye'deki KOBİ üreticileri makine duruşlarını, fire ve enerji israfını çoğunlukla **ölçmüyor**. Ölçenler de bunu kâğıtta ya da Excel'de tutuyor.
- Kayıplar "dakika" ya da "adet" olarak görülüyor, **TL olarak** görülmüyor. Bu yüzden patron hangi sorunu önce çözeceğine karar veremiyor.
- Sorun bilinse bile iyileştirme yatırımı (yeni motor, kompresör, bakım, sensör) için **finansmana erişim** zor ve pahalı.
- Enerji fiyatlarının yükselmesi ve AB'nin Sınırda Karbon Düzenlemesi (SKDM), ihracatçı üreticiler üzerindeki verimlilik baskısını artırıyor.

## Çözüm

Üç adımlı bir akış:

1. **Ölç:** Operatör, makine duruşunu ve sebebini telefondan saniyeler içinde bildirir (sesle ya da fotoğrafla). Enerji tüketimi sayaç veya fatura verisinden alınır.
2. **TL'ye çevir:** Sistem OEE'yi (Toplam Ekipman Etkinliği) hesaplar. Her duruşu, fireyi ve enerji israfını **TL kayba** çevirir ve en pahalı sorunları sıralar.
3. **Finanse et:** Her iyileştirme önerisi için yatırım tutarını, aylık tasarrufu ve geri dönüş süresini gösterir. Uygun finansman seçeneğiyle eşleştirir: tasarruftan geri ödemeli kredi, yeşil kredi, teşvik.

## Hedef Kullanıcı

- **Birincil:** 10–250 çalışanlı KOBİ üreticileri (fabrika sahibi, üretim müdürü)
- **İkincil:** Bankalar ve finans kuruluşları (doğrulanmış verimlilik verisiyle daha düşük riskli kredi), OSB'ler ve odalar

## İş Modeli (taslak)

- KOBİ'ye aylık **SaaS aboneliği** (makine veya tesis başına)
- Finansman eşleştirmesinden **yönlendirme komisyonu**
- Bankalara ve kurumlara anonim, toplu **sektörel verimlilik verisi**

## Demo Kapsamı (MVP)

- [ ] Sahte fabrika verisi (makineler, vardiyalar, duruşlar, enerji tüketimi)
- [ ] Duruş bildirme ekranı (mobil uyumlu)
- [ ] Kayıp paneli: OEE, TL kayıp, en pahalı 5 sorun
- [ ] Yapay zekâ ile duruş sebebi sınıflandırma ve iyileştirme önerisi
- [ ] Yatırım / tasarruf / geri dönüş hesabı ve finansman eşleştirme ekranı

## Teknoloji (taslak)

- Web: Next.js + Tailwind CSS
- Grafikler: Recharts
- Yapay zekâ: LLM API
- Veri: Demo için JSON veya SQLite

## Kurulum

> Proje iskeleti eklendiğinde güncellenecek.

```bash
git clone https://github.com/efcnn/sanayi-finans.git
cd sanayi-finans
```

## Ekip

| İsim | Rol |
|------|-----|
| _TBD_ | _TBD_ |

## Yol Haritası (36 saat)

| Zaman | Hedef |
|-------|-------|
| 1. gün öğlene kadar | Fikir ve kapsam kilitlenir, repo ve iskelet kurulur |
| 1. gün akşam | Veri modeli ve sahte veri, panelin ilk hâli |
| 1. gün gece | Duruş bildirimi, yapay zekâ önerisi, finansman ekranı |
| 2. gün öğlene kadar | Kod dondurulur, hatalar giderilir, yayına alınır |
| 2. gün öğleden sonra | Sunum ve demo provası |
| 2. gün 21.00 | Jüri sunumu |

---

*HackVenture — YTÜ Girişimcilik Kulübü × TOBB GençOl · 19–20 Aralık 2026 · Tarihi Hamam*
