---
name: 3cp-prototype-standard
description: 3CP'de "art direction prototype" teslimatının bağlayıcı tanımı — tek dosya HTML, gömülü CSS, minimal vanilla JS, build adımı yok, gerçekçi Türkçe placeholder, zorunlu responsive/focus/reduced-motion tabanı ve sonda tasarım kararları bölümü. 3CP için prototip, mockup, taslak, konsept, "önce bir deneme yap", "nasıl görüneceğini göster", "bir örnek çıkar" veya görsel dil onayı istenen her görevde MUTLAKA kullanılmalı — kullanıcı "prototip" kelimesini hiç kullanmasa bile. Tek dosya HTML çıktısı, landing page taslağı veya tasarım yönü sunumu üretilen her görevde tetiklen.
---

# 3CP Prototip Standardı

Prototip, **Figma'nın yerine geçen teslimattır.** Amacı kod teslim etmek değil,
**görsel dili ve hareket yaklaşımını onaylatmaktır.**

**Temel ilke:** İçerik placeholder olabilir; **tasarım production kalitesinde olmak
zorundadır.** Onaylanacak şey tasarımdır — ucuz görünen bir prototip, iyi bir fikri
reddettirir.

---

## 1. Teknik kısıtlar

| Kural | Ayrıntı |
| :-- | :-- |
| **Tek dosya** | Tüm HTML + `<style>` + `<script>` aynı `.html` dosyasında. |
| **Build adımı yok** | Çift tıklayınca açılmalı. Derleyici, bundler, preprocessor yok. |
| **Harici bağımlılık yok** | CDN'den kütüphane çekilmez. **Tek istisna: font CDN'i.** |
| **Vanilla JS, minimal** | Framework yok. JS yalnız gerçekten gereken yerde (scroll reveal, tema, sayaç). |
| **Uygulama koduna dokunulmaz** | `src/` altındaki hiçbir şey prototip için değiştirilmez. |

### Nereye yazılır

```
docs/prototypes/<YYYY-MM-DD>-<kisa-ad>.html
```

`public/` altına **yazma** — orası production build'e girer, prototip canlı siteye
sızar.

### Nasıl açılır ve doğrulanır

```sh
npx --yes serve docs/prototypes -l 4173
# → http://localhost:4173/<dosya>.html
```

`file://` yerine bu tercih edilir: Lighthouse, `prefers-color-scheme` ve font
yüklemesi `http://` altında gerçek davranışı gösterir. `npx --yes serve` geçicidir,
`package.json`'a bağımlılık **eklemez**.

---

## 2. Dosya iskeleti — zorunlu sıra

Prototip bu parçaları bu sırayla içerir:

1. `<!doctype html>` + `<html lang="tr">` — **`lang="tr"` zorunlu** (ekran okuyucu
   telaffuzu ve tarayıcı tireleme Türkçeye göre çalışsın).
2. `<meta charset="utf-8">` + `<meta name="viewport" content="width=device-width, initial-scale=1">`
3. `<title>` — gerçek bir başlık, "Prototype" değil.
4. Font `<link>`'i (tek harici istisna) — `latin-ext` alt kümesi dahil.
5. `<style>` bloğu, şu iç sırayla:
   - `:root` token'ları (palet, spacing, type ölçeği, easing, süreler)
   - reset / temel eleman stilleri
   - `:focus-visible` görünür odak halkası
   - layout ve bileşen stilleri
   - `@media` responsive kırılımları
   - `@media (prefers-reduced-motion: reduce)` bloğu
6. `<body>` — semantik iskelet: `<header>`, `<main>`, `<section>`, `<footer>`.
   Skip-link ilk odaklanabilir öğe olur.
7. `<script>` — varsa; en sonda, `defer` gerekmez (zaten body sonunda).
8. **Sonda `<!-- TASARIM KARARLARI -->` yorum bloğu** (bkz. §6).

---

## 3. Erişilebilirlik tabanı — pazarlık konusu değil

Prototip bir taslak olsa da bu dördü **her zaman** vardır:

- **Görünür klavye odağı.** Her etkileşimli öğede `:focus-visible` halkası; `outline: none`
  yazıp yerine bir şey koymamak yasak. 2px kalınlık + 2px offset iyi bir taban.
- **Responsive, mobil dahil.** 375px'te layout kırılmaz, yatay scroll oluşmaz.
- **`prefers-reduced-motion: reduce` desteği.** Bkz. `3cp-motion-language` §6 — dinlenme
  hâli varsayılan olmalı, animasyon üzerine katmanlanmalı.
- **Dokunma hedefi ≥ 44×44px.** Küçük ikon butonlar görünür alanı küçük olsa bile
  tıklanabilir alanı padding ile büyütülür.

Semantik HTML kullan: tıklanabilir şey `<button>` veya `<a>`'dır, `<div onclick>`
değil. Başlık seviyeleri atlanmaz (`h1 → h2 → h3`).

---

## 4. İçerik: gerçekçi Türkçe placeholder

**Lorem ipsum yasaktır.** "Başlık Buraya", "Lorem ipsum dolor" ve benzeri dolgu
metinler tasarımı jenerik gösterir — onay verecek kişi metni de okur.

- Gerçek uzunlukta, gerçekçi Türkçe cümleler yaz.
- **Her prototipte `ş ğ ı İ` bulunsun** — font sorunu ancak Türkçe metinle görünür.
- En uzun makul hâli test et: iki satıra taşan bir kart başlığını **şimdi** göster.
- Sayı yazacaksan `src/data/content.ts`'ten al; yoksa sayı içermeyen cümle kur.

Metin kuralları ve yasaklı kelimeler:
`3cp-brand-system/references/tone-of-voice.md`.

---

## 5. CSS tuzağı: özgüllük ve kısayol çakışması

Bu, prototiplerde en sık görülen ve en zor fark edilen hatadır.

**Sorun:** Tip-tabanlı bir seçici (`.section`) ile eleman-tabanlı bir seçici (`.cta`)
aynı özgüllüğe sahiptir (0,1,0). İkisi de aynı öğeye uygulandığında **kaynak sırası
kazanır** — sonra yazılan diğerinin `padding`/`margin`'ini sessizce iptal eder.

```css
.section { padding: 96px 24px; }   /* önce yazıldı */
.cta     { padding: 64px 24px; }   /* sonra yazıldı → section'ı ezer */
```

`<div class="section cta">` beklenen 96px yerine 64px alır. HTML'deki sınıf sırası
hiçbir şey değiştirmez — sadece CSS'teki yazım sırası sayılır.

**Kaçınma yolları:**
- Kısayol (`padding`) yerine **eksen bazlı** yaz: `.section { padding-block: 96px }`,
  `.cta { padding-inline: 24px }` — farklı özellikler çakışmaz.
- Yerleşim (layout) ile görünümü (skin) ayrı sınıflarda tut; ikisi aynı özelliğe
  dokunmasın.
- Bölüm ritmini tek yerden ver: `main > section + section { margin-block-start: … }`.

**Belirti:** "Bölümler arası boşluk bir yerde tutuyor, bir yerde tutmuyor." Bu bir
tasarım kararı değil, bir cascade hatasıdır — `3cp-visual-verify` kontrol listesinde
ayrıca sorulur.

---

## 6. Sonda: tasarım kararları bölümü

Dosyanın sonunda, HTML yorumu olarak:

```html
<!-- ===== TASARIM KARARLARI =====
  1. <karar> — <neden>. <hangi alternatif elendi ve neden>.
  2. …
  Alınan risk: <cesaretin harcandığı tek yer ve gerekçesi>
  Açık soru: <onay isteyen nokta>
-->
```

Kural: **her karar bir gerekçe taşır.** "Modern göründüğü için" gerekçe değildir.
İyi gerekçe içeriğe, okuyucuya veya kısıta dayanır: "Hero'da tek sütun seçildi çünkü
başlık Türkçede uzuyor ve iki sütunda satır uzunluğu 45 karakterin altına düşüyordu."

3-6 karar yeterli. Her CSS satırını açıklama.

---

## 7. Prototip ≠ production

| Prototipte serbest | Production'a taşınırken değişir |
| :-- | :-- |
| Gömülü `<style>` | `src/styles/tokens.css` + Tailwind sınıfları |
| Hex değerler doğrudan | `rgb(var(--token) / <alpha-value>)` |
| Vanilla JS scroll reveal | `motion/react` + `usePrefersReducedMotion()` |
| Statik placeholder metin | `src/data/content.ts` |
| Font CDN `<link>` | `@fontsource-variable/*` self-host |

Prototipi "hızlıca production'a çevirelim" diye `src/` altına kopyalama. Prototip
onaylanır, sonra **yeniden** repo mimarisine göre yazılır.

---

## 8. Kırmızı bayraklar

| Belirti | Gerçek |
| :-- | :-- |
| CDN'den bir animasyon kütüphanesi çektim | Harici bağımlılık yok. Vanilla yaz veya efekti bırak. |
| Lorem ipsum koydum | Yasak. Gerçekçi Türkçe yaz. |
| `outline: none` yazdım | Yerine görünür bir odak halkası koymadıysan erişilemez. |
| 375px'i kontrol etmedim | Responsive taban zorunlu. Doğrulanmadan bitmedi. |
| Prototipi `public/` altına koydum | Production build'e sızar. `docs/prototypes/`. |
| Tasarım kararları bölümünü atladım | Teslimat eksik. Gerekçesiz karar tartışılamaz. |
| Prototipi doğrudan `src/`'ye kopyalayacağım | Prototip onay içindir; production yeniden yazılır. |

---

**İlgili skill'ler:** renk/tipografi kısıtları `3cp-brand-system`, hareket kuralları
`3cp-motion-language`, teslim öncesi zorunlu doğrulama `3cp-visual-verify`.
