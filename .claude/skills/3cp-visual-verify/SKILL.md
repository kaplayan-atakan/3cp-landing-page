---
name: 3cp-visual-verify
description: 3CP arayüz çıktısının Chrome DevTools MCP ile gerçekten görülerek doğrulanması — screenshot, kontrast, Türkçe karakter render'ı, 375px kırılma, klavye odağı, prefers-reduced-motion, accent bütçesi ve bölüm boşluğu tutarlılığı. 3CP için herhangi bir sayfa, bölüm, bileşen veya prototip üretildiğinde, "bitti / tamamlandı / hazır" denmeden ÖNCE MUTLAKA çalıştırılmalı. Görsel iş tamamlandığında, kullanıcı gözden geçirme istediğinde, bir bölüm bittiğinde veya bir tasarım hatası düzeltildiğinde tetiklen. Kendi çıktısını görmeden "bitti" demek yasaktır.
---

# 3CP Görsel Doğrulama

**Temel ilke:** Kendi çıktını görmeden "bitti" deme.

Kod yazıp umut etmek bir iş akışı değildir. Chrome DevTools MCP, "yaz ve um" döngüsünü
**"yaz, bak, düzelt"** döngüsüne çevirir. Bu skill o döngünün tanımıdır.

---

## 1. Döngü

```
Bölüm tamamlandı
   ↓
Sayfayı servis et  →  screenshot al  →  KENDİ ÇIKTINI ELEŞTİR
   ↓                                          ↓
   └──────────  düzelt  ←──────────  bulgu var mı?
                  ↓ hayır
            Chanel kuralı (§4)
                  ↓
               teslim
```

**Her büyük bölüm tamamlandığında** çalışır — sayfanın tamamı bitince değil. Sekiz
bölüm birden bitirip sonunda bakmak, sekiz hatayı birden düzeltmek demektir.

**Düzeltmeden sonra TEKRAR screenshot al.** Düzeltmenin işe yaradığını görmeden bir
sonraki maddeye geçme. "Düzelttim, artık doğrudur" kabul edilmez.

---

## 2. Hazırlık

```sh
# Prototip
npx --yes serve docs/prototypes -l 4173

# Uygulama
npm run dev            # → http://localhost:5173/
```

MCP sunucuları `.mcp.json` içinde tanımlıdır:

| Sunucu | Ne için |
| :-- | :-- |
| `chrome-devtools` | Normal doğrulama (screenshot, a11y, performans) |
| `chrome-reduced-motion` | `--force-prefers-reduced-motion` bayrağıyla açılmış ayrı Chrome — reduced-motion testinin **tek** deterministik yolu |

İkisi de `--isolated` çalışır: geçici, kullanıldıktan sonra silinen profil. Kendi
tarayıcı profilin kullanılmaz.

Başlangıç:

```
mcp__chrome-devtools__new_page   { url: "http://localhost:4173/<dosya>.html" }
mcp__chrome-devtools__resize_page { width: 1440, height: 900 }
mcp__chrome-devtools__take_screenshot { fullPage: true }
```

---

## 3. Kontrol listesi

Her madde için **kanıt** gerekir. "Baktım, iyi görünüyor" kanıt değildir.
Komutların tamamı: `references/checks.md`.

- [ ] **Kontrast tablosuna uyum var mı?**
      `lighthouse_audit { mode: "navigation", device: "desktop" }` → `color-contrast`
      denetimi. Özellikle **aqua'nın metin veya ince ikon olarak kullanılmadığını**
      ayrıca doğrula (§checks 1). Şüpheli bir çift bulursan
      `3cp-brand-system/scripts/check-contrast.mjs` ile ölç.

- [ ] **Türkçe karakterler doğru render oluyor mu?** (`ş ğ ı İ ö ç ü`)
      `list_network_requests` içinde `*latin-ext*.woff2` isteği **var mı**? Yoksa o
      glifler yedek fonta düşmüştür. Ayrıca test dizesinin **başlık fontundaki**
      screenshot'ına gözle bak (§checks 2).

- [ ] **375px genişlikte layout kırılıyor mu?**
      `resize_page { width: 375, height: 812 }` → yatay taşma script'i (§checks 3) →
      `take_screenshot { fullPage: true }`. Yatay scroll **sıfır tolerans**.

- [ ] **Klavye ile gezinirken odak halkası her etkileşimli öğede görünüyor mu?**
      `press_key` ile `Tab` yürüyüşü + her adımda odaklı öğenin outline'ını ölç
      (§checks 4). Odak sırası görsel sırayla uyuşmalı, odak asla kaybolmamalı.

- [ ] **`prefers-reduced-motion` açıkken sayfa eksiksiz mi?**
      `mcp__chrome-reduced-motion__new_page` ile **aynı URL'i** aç, aynı ölçüde
      screenshot al ve **normal hâliyle yan yana karşılaştır**. Aranan: eksik/görünmez
      blok yok, yarım kesilmiş marquee yok, boş alan yok (§checks 5).

- [ ] **Accent bütçesi aşılmış mı?**
      Aqua + brick toplam ekran alanı **~%10**'u geçmemeli; brick **2-3 noktadan**
      fazla görünmemeli (§checks 6). Ekranda saydığın brick sayısı 4'e çıktıysa
      birini kaldır.

- [ ] **Bölümler arası boşluk tutarlı mı, yoksa CSS çakışması mı var?**
      Her `<section>`'ın hesaplanmış `padding-block` / `margin-block` değerlerini
      listele (§checks 7). Beklenmeyen bir değer görürsen bu bir tasarım kararı değil,
      `3cp-prototype-standard` §5'teki özgüllük çakışmasıdır.

---

## 4. Chanel kuralı

> Coco Chanel: evden çıkmadan önce aynaya bak ve **bir şeyi çıkar.**

Kontrol listesi temizlendikten sonra ekranı **son bir kez** incele ve bir süs öğesini
kaldır. Bir gradient, bir gölge, bir ikon, bir ayraç çizgisi, bir ambient animasyon.

Neyi kaldıracağını seçerken sor: *bu öğe hangi bilgiyi taşıyor?* Cevap yoksa aday odur.

Kaldırdıktan sonra **tekrar screenshot al.** Sayfa daha iyi görünüyorsa karar doğrudur;
gerçekten bir şey kaybettiyse geri koy — ama önce baktığından emin ol.

---

## 5. Kendi çıktını eleştirme

Screenshot'a bakarken "güzel olmuş" deme. Şu üç soruyu sor:

1. **Bu sayfa hangi ürüne ait olabilir?** Cevap "herhangi bir SaaS" ise tasarım
   jeneriktir. Ayırt edici tek bir şey bul; yoksa ekle.
2. **Gözüm ilk nereye gidiyor?** Gitmesi gereken yere gidiyor mu? İkinci nereye
   gidiyor? Hiyerarşi kasıtlı mı, tesadüf mü?
3. **En zayıf bölüm hangisi?** Her sayfada bir tane vardır. Adını koy ve düzelt —
   ortalamayı o bölüm belirler.

Bulguları düzelt, sonra §1'deki döngüye dön.

---

## 6. İsteğe bağlı: performans

Görsel doğrulama bittiyse ve sayfa ağırsa:

```
mcp__chrome-devtools__performance_start_trace { reload: true, autoStop: true }
mcp__chrome-devtools__performance_stop_trace
```

Bakılacaklar: LCP öğesi hero görseli/başlığı mı (olmalı), CLS font yüklemesinden
kaynaklanıyor mu (`font-display: swap` + boyut eşleşmesi), ana iş parçacığını bloklayan
uzun görev var mı.

---

## 7. Kırmızı bayraklar

| Belirti | Gerçek |
| :-- | :-- |
| "Bitti" dedim ama screenshot almadım | Bitmedi. Görmeden bitmez. |
| Düzelttim, tekrar bakmadım | Düzeltmenin çalıştığı doğrulanmadı. |
| Sadece masaüstü genişliğine baktım | 375px zorunlu. |
| Reduced-motion'ı "CSS var, çalışıyordur" diye geçtim | Ayrı sunucuyla test et. |
| Türkçe karakterlere ayrıca bakmadım | En sık kaçan hata tam olarak budur. |
| Lighthouse a11y skoru yeşil, yeterli | Skor aqua-metin ihlalini yakalamayabilir; §checks 1'i ayrıca çalıştır. |
| Chanel kuralını atladım | Bir şey çıkarmadan teslim etme. |
| Bulguları listeledim ama düzeltmedim | Doğrulama rapor değil, döngüdür. |

---

**İlgili skill'ler:** kontrast ve palet kuralları `3cp-brand-system`, reduced-motion
uygulama kuralı `3cp-motion-language` §6, teslim formatı `3cp-prototype-standard`.
Kod düzeyinde erişilebilirlik denetimi için ayrıca `web-design-guidelines` skill'ini
çağır (Vercel Web Interface Guidelines — ARIA, focus, dokunma hedefi, semantik HTML).
