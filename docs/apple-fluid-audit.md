# Apple akışkan-arayüz denetimi

**Dal:** `design/apple-fluid-audit` · **Worktree:** `C:/aaa/_worktrees/3cp-landing-page-apple-fluid`
**Rehber:** `apple-design` skill'i (WWDC 2018 *Designing Fluid Interfaces* + WWDC 2020/2026 tipografi & ilkeler)
**Bağlayıcı kısıtlar:** `3cp-motion-language`, `3cp-brand-system` — çakışmada bunlar kazanır (§3'e bak).

---

## 0. Denetimi baştan şekillendiren bulgu: kapsamın çoğu ölü kod

`src/App.tsx` rota tablosu yalnız şunları mount ediyor:

```
App → SiteShell → pages/{Home, About, Modules, ModuleDetail, Demo, Contact}
                → components/site/{SiteShell, bits}
```

`src/pages` içinden `components/marketing`, `components/editorial`, `components/magicui`
veya `components/primitives` **hiç import edilmiyor** (doğrulandı: `grep -rn` boş döner).
`da34885 feat(site): tek sayfadan çok sayfalı kurumsal tanıtım sitesine` commit'i siteyi
çok sayfalıya çevirirken bu ağacı arkada bıraktı.

Sonuç, denetimin önceliğini tersine çevirdi:

| Ağaç | Dosya | Ziyaretçiye görünen | Apple-fluid altyapısı |
| :-- | --: | :-- | :-- |
| **Canlı**: `pages/*` + `site/*` | 8 | **Tamamı** | Sıfır spring, sıfır `:active`, 1 adet `usePrefersReducedMotion` |
| **Ada**: `marketing/`, `editorial/`, `magicui/`, `primitives.tsx`, `lib/motion.ts` | 26 | **Hiçbiri** | `SPRING_*`, `PRESS`, `projectMomentum`, `rubberband`, `velocityFrom` |

Yani repo'nun akışkan-arayüz makinesi **var ve büyük ölçüde doğru — sadece siteye bağlı değil.**
Görev tanımı "en görünür ve en sık karşılaşılan yüzeylerden başla: nav, hero, CTA, kartlar"
diyor; bu tanım birebir **canlı ağaca** karşılık geliyor. Düzeltmelerin ağırlığı oraya verildi.

`src/lib/motion.ts` içindeki `projectMomentum` / `rubberband` / `velocityFrom` — yani
apple-design §5, §6, §9'un birebir karşılıkları — **tanımlı ama hiçbir yerden çağrılmıyor**;
tek tüketicileri `ScrollRail.tsx`, o da unrouted.

---

## 1. Sayılar

| | Adet |
| :-- | --: |
| Denetlenen dosya (bileşen + sayfa + token/CSS) | **35** |
| Bulunan somut kusur | **63** |
| Düzeltilen | **35** |
| — canlı yüzeylerde (doğrulandı) | 30 |
| — ada ağacında (kaynak düzeyi, tarayıcıda doğrulanamadı) | 5 |
| Bilinçli düzeltilmeyen (ada ağacı, gerekçesi §5'te) | 28 |

---

## 2. Bileşen bazlı özet

Her satır: **ne değişti · hangi apple-design maddesi · bilinçli uygulanmayan madde.**

### 2.1 `components/site/SiteShell.tsx` — nav, en görünür yüzey

**Değişenler**

| Kusur (öncesi) | Düzeltme | Madde |
| :-- | :-- | :-- |
| Logo, nav linkleri, başlık CTA'sı, footer mailto ve 13 modül linki — **hiçbirinde basma geri bildirimi yok**, yalnız hover | `PRESS` / `PRESS_LINK` | **§1 Response** |
| Hover geçişleri `duration-medium` = **300ms** (5+ yerde) | `duration-fast` = 150ms | §1 + motion §2 bandı |
| Aktif sekme alt çizgisi 300ms | 150ms | §1 |
| Yarı saydam başlıkta **`prefers-reduced-transparency` karşılığı yok** | `.material-chrome` + `index.css` bloğu → blur kalkar, yüzey opaklaşır | **§14** |
| Mobil menü şeridi sert kırpılıyor, scrollbar da gizli → kenarda içerik olduğuna dair **hiçbir ipucu yok** | Yöne duyarlı kenar solması (`useEdgeFade`) | **§12 scroll edge · §8 yönü işaret et** |

Kenar solmasında ölçülen bir tuzak var ve raporlanmayı hak ediyor: **koşulsuz maske bir
gerilemeydi.** 390px'te şerit taşmıyor (`scrollWidth === clientWidth === 335`), yani sabit
maske ilk bağlantının solunu boşuna soldururdu. Maske artık yalnız gerçek taşmada ve
yalnız **içeriğin bulunduğu kenarda** görünüyor; 320px'te (`304 > 265`) doğrulandı.

**Uygulanmayan:** §2/§5/§6/§9/§10 (sürükleme fiziği) — kabukta drag/swipe yok, N/A.
§13 (haptik) — bkz. §5.

### 2.2 `components/site/bits.tsx` — paylaşılan sözlük

- **Eklendi:** `PRESS`, `PRESS_LINK`, `PRESS_CARD`. Üçü de `:active` üzerinden çalışır,
  yani geri bildirim **pointer-down'da**; JS yok (§1).
- `PRESS_CARD` ayrıca basmada hover kaldırmasını geri alır (`active:translate-y-0`):
  parmak yüzeyi yukarı değil **aşağı** iter — §8'in "ara kareler sonucu işaret etsin"
  kuralının kart ölçeğindeki karşılığı.
- **Tipografi (§15):** `PageHead` h1 tracking'i `clamp(2.4rem→4.6rem)` boyunca tek bir
  `-0.022em` idi; üç kademeye bölündü. `SectionTitle` iki kademeye bölündü.
- `Card` bilinçli olarak **statik bırakıldı**: hover/press verilseydi tıklanabilir
  görünüp tıklanamayan bir yüzey olurdu (§16 Familiarity / yanlış afordans).

### 2.3 `pages/Demo.tsx` — en ağır §1 ihlali

Sitedeki tek gerçek etkileşimli yüzey ve en kötüsüydü:

```js
// ÖNCESİ
const gecikme = reduced ? 0 : 520;
window.setTimeout(() => setAsama(1), gecikme);        // ← 520ms SAF gecikme
window.setTimeout(() => setAsama(2), gecikme * 2);
window.setTimeout(() => setAsama(3), gecikme * 3);    // ← toplam 1560ms
```

Üç ayrı kusur:

1. **İlk aşama için 520ms boş bekleme** — §1'in "her gecikmeye karşı tetikte ol"
   kuralının doğrudan ihlali. Kullanıcı butona kendi bastı; ona yarım saniye boş ekran
   göstermek hiçbir bilgi taşımıyordu.
2. **Toplam 1560ms** — `3cp-motion-language` §2'de böyle bir bant yok.
3. **Timer'lar hiç temizlenmiyordu.** Üst üste basmak zincirleri biriktiriyor, `sec()`
   sıfırlasa bile eski timer'lar sonradan ateşleyip aşamayı geri açıyordu. Bu bir
   doğruluk hatası, sadece hareket kusuru değil.

**Sonrası:** ilk aşama **anında**; 2 ve 3 `ADIM_MS = 300` (= `--motion-duration-medium`,
kartların kendi opaklık geçişiyle aynı token, böylece zincir kesintisiz okunuyor).
`temizle()` hem yeniden çalıştırmada hem örnek değiştirmede hem unmount'ta çağrılıyor.
Toplam ~900ms. Ayrıca üç örnek butonu, çalıştır butonu ve detay linkine basma geri
bildirimi eklendi.

**Not (kusur değil):** zincir `onClick` ile, yani **bırakmada** başlıyor. Bu doğru
davranış — §10: "Tap: highlight on touch-*down*, commit on touch-*up*." Basma vurgusu
(ölçek) pointer-down'da, işin *taahhüdü* bırakmada.

### 2.4 `pages/Home.tsx`

Birincil CTA, ikincil CTA, iki metin bağlantısı ve **13 modül kartı** — hiçbirinde basma
geri bildirimi yoktu, hover'lar 300ms'teydi (§1). Hepsi `PRESS` / `PRESS_LINK` /
`PRESS_CARD` aldı. Hero h1 tracking'i `clamp(2.9rem→6.4rem)` (2.2 kat) boyunca tekti;
üç kademeye bölündü (§15).

**Uygulanmayan:** 13 kartlık ızgaraya giriş/stagger koreografisi — bkz. §5.

### 2.5 `pages/Modules.tsx` · `ModuleDetail.tsx` · `About.tsx` · `Contact.tsx`

Aynı desen: her CTA, kart ve metin bağlantısı basma geri bildirimi kazandı, 300ms
hover'lar 150ms'e indi. `Modules` içindeki "→" oku ayrıca `group-active:translate-x-1.5`
ile basmada bir adım daha ileri gidiyor (§8).

### 2.6 Ada ağacında yapılan 5 kaynak düzeltmesi

Bunlar **tarayıcıda doğrulanamadı** (bileşenler routed değil), ama bağlayıcı 3CP
skill'inin tartışmasız ihlalleriydi:

| Dosya | Kusur | Düzeltme |
| :-- | :-- | :-- |
| `primitives.tsx:14` | `transition-all` — motion §10'un adıyla andığı kırmızı bayrak; odak halkasını da geçiş yapıyor, bu yüzden `index.css`'te onu geri alan ayrı bir yama var | Özellikler adlandırıldı + 300ms → 150ms |
| `primitives.tsx` `Reveal` | `ease: [0.25, 0.1, 0.25, 1]` — bu **CSS `ease`in birebir tanımı**. Dosyanın kendi 10-12. satırları tam olarak bunu kınıyordu; sayfanın tek "tasarlanmış" giriş eğrisi tarayıcı varsayılanıydı | `EASE_OUT_QUART` |
| `primitives.tsx` `Reveal` | `transition` reduced-motion'da kapatılmıyordu (motion §6 ikisini de şart koşuyor) | `{ duration: 0 }` |
| `HeroBackground.tsx:51,65` | Sonsuz döngülerde `ease-in-out` — motion §3 bunu iki kez yasaklıyor (ease-in-out hiç kullanılmaz; sonsuz döngüde izinli tek eğri `linear`) | `linear` ×2 |

---

## 3. 3CP kısıtının apple-design'ı ezdiği noktalar

Görev tanımının açıkça istediği liste. Her satırda: apple-design ne diyordu, hangi 3CP
kuralı yüzünden, hangi değere sıkıştırıldı.

| # | apple-design önerisi | Ezen 3CP kuralı | Uygulanan |
| :-- | :-- | :-- | :-- |
| 1 | Basma geri bildirimi ~**100ms** (§1 kod örneği) | motion §2 + §10: "Yeni sabit süre yazma — token kullan". Repoda 100ms token'ı **yok** | **120ms** (`--motion-duration-instant`) |
| 2 | Hover/mikro etkileşim hızlı olsun | motion §2 bandı **150-250ms** | **150ms** (`fast`) — apple daha hızlısını kaldırırdı, bant tabanına oturuldu |
| 3 | "Dokunulabilen her şeye **spring**" (§4) | motion §3: springler yalnız `src/lib/motion.ts`'ten seçilir; scroll ile sürülen ve tam oturması gereken şeyde **tween**. CSS tarafında spring token'ı **yok** ve `linear()` yazmak §10'un "yeni cubic-bezier uydurma" bayrağını kaldırırdı | Canlı sayfalarda **token eğrisi** (`ease-smooth` = `ease-out-quart`). Yeni easing üretilmedi |
| 4 | Nav/toolbar'ları **translucent** kur, `backdrop-filter` katmanları ekle (§12) | brand-system §1: "`backdrop-filter` yığmak sayfayı bulanık ve ucuz gösterir"; açık temada derinlik **gölgeyle değil yüzey farkıyla** kurulur | **Hiçbir yere yeni blur eklenmedi.** Mevcut tek başlık blur'u korundu, üstüne yalnız `prefers-reduced-transparency` kaçışı eklendi |
| 5 | Sert 1px ayraç yerine **scroll-edge fade** (§12) | brand-system §1: "gölgeden önce **kenarlık** gelir" — saç teli ayraç paletin onaylı ayrım aracı | Başlığın saç teli **korundu**. Kenar solması yalnız ayraç anlamı hiç taşımayan yerde (kırpılmış mobil şerit) uygulandı |
| 6 | Gölge: bağlama duyarlı, yoğun içerik üstünde ağırlaşsın (§12) | brand-system §1: gölge **çok katmanlı ve indigo**, asla saf siyah; `--elevation-*` sabit | Gölgelere dokunulmadı |
| 7 | "Önce **platformun sistem fontu**" (§15) | brand-system §4: display Archivo, gövde Inter — Türkçe `latin-ext` doğrulamasıyla bağlı | Font değişmedi |
| 8 | Overshoot/bounce ile canlılık | motion §3: "overshoot **momentumla hak edilir**"; giriş sekmez | Hiçbir yere bounce eklenmedi — canlı sitede parmağın fırlattığı hiçbir şey yok |

---

## 4. Doğrulama kanıtı

Tümü Chromium (Playwright MCP), dev sunucu `localhost:5173`. **Ölçülen değerler,
"yazdım herhalde çalışıyor" değil.**

### Gerçek pointer-down testi (fare basılı tutularak, bırakılmadan)

| Yüzey | Rest | Hover | Basılıyken |
| :-- | :-- | :-- | :-- |
| Home birincil CTA | `none` | `translateY(-2px)` | `scale(0.97) translateY(0)` · `:active` = true |
| Modül kartı | `none` | `translateY(-2px)` | `scale(0.99) translateY(0)` · `:active` = true |
| Nav linki | `rgb(112,103,132)` (secondary) | — | `rgb(57,47,90)` = Space Indigo, **anında** |

Basma sırasında 30ms'te ara kare `scale(0.978) translateY(-0.53)` ölçüldü: kaldırma
çöküyor ve ölçek küçülüyor — ikisi tek harekette, §8'e uygun.

### Demo zinciri (kartların opaklığı, basma anından itibaren)

| t | 01 | 02 | 03 |
| --: | --: | --: | --: |
| önce | 0.45 | 0.45 | 0.45 |
| 60ms | **0.74** | 0.45 | 0.45 |
| 360ms | 1 | 0.80 | 0.45 |
| 660ms | 1 | 1 | 0.80 |
| 1060ms | 1 | 1 | 1 |

60ms'te ilk kart zaten yükseliyor — eskiden 520ms boyunca 0.45'te kalırdı.
**Ardışık 5 hızlı tıklama** sonrası durum `[1,1,1]`, yani birikmiş timer bozulması yok.

### `prefers-reduced-motion: reduce`

- Zincir tıklamadan 120ms sonra `[1,1,1]` — tamamı açık, kimse bekletilmiyor.
- CTA basma dönüşümü `none` — `motion-safe:` kapısı çalışıyor.
- **`opacity < 0.05` ile takılı kalan öğe sayısı: 0** (motion §6'nın "görünmez kalma
  tuzağı" kontrolü).

### `prefers-reduced-transparency: reduce` (CDP `Emulation.setEmulatedMedia`)

- `backdrop-filter: none` ✅ · zemin `rgb(249,242,235)` = opak L1 sayfa yüzeyi ✅
- Medya sorgusu gerçekten eşleşiyor (`matchMedia(...).matches === true`) ✅

### Kenar solması

320px'te şeridin başındayken **yalnız sağ** kenar soluyor; sona kaydırıldığında
**yalnız sol** kenar soluyor. Ekran görüntüsü: `docs/apple-fluid-audit/nav-edgefade-320.png`.

### Ekran görüntüleri

`docs/apple-fluid-audit/`: `baseline-home.png` (öncesi), `after-home.png`,
`after-demo.png`, `after-moduller.png`, `nav-edgefade-320.png`.

### Doğrulanamayanlar — dürüst liste

| Ne | Neden |
| :-- | :-- |
| **Ada ağacının tamamı** (26 dosya — sayı dilim 3'te düzeltildi, §15) ve oradaki 5 düzeltme | Routed değil; hiçbir rotadan render edilemiyor. Tarayıcıda görülebilmesi için önce siteye bağlanması gerekir |
| Safari/WebKit'te `mask-image` ve `backdrop-filter` | Yalnız Chromium'da koşuldu. `autoprefixer` `-webkit-mask-image` üretiyor ama görsel teyit yok |
| Gerçek dokunmatik cihazda basma hissi ve haptik | Fare olayları ile emüle edildi; gerçek parmak/gecikme ölçülmedi |
| `prefers-contrast: more` ve `forced-colors` | Mevcut `index.css` blokları bu turda değişmedi, bu yüzden yeniden koşulmadı |

---

## 5. Bilinçli olarak uygulanmayan apple-design maddeleri

| Madde | Neden uygulanmadı |
| :-- | :-- |
| **§2 Direct manipulation, §5 Velocity handoff, §6 Momentum projection, §9 Rubber-banding, §10 Gesture hysteresis** | Canlı sitede **tek bir drag/swipe yüzeyi yok**. Bunları uygulamak, olmayan bir gesture'ı icat etmek olurdu. Görev tanımı da bunu açıkça yasaklıyor. (Ada ağacındaki `ScrollRail.tsx` beşini de zaten örnek düzeyde uyguluyor.) |
| **§13 Multimodal feedback** (ses/haptik) | Pazarlama sitesinde snap/commit gibi fiziksel bir an yok. §13'ün kendi üçüncü kuralı **Utility**: "yalnız hak ettiği yere koy; aşırı geri bildirim hepsini görmezden gelmeyi öğretir." `navigator.vibrate` ayrıca yalnız Android/Chrome. |
| **§12 "Materialize" giriş** (blur+scale) 13 kartlık ızgarada | motion §9 **silme testi**: bir dizin ızgarasındaki stagger hangi bilgiyi taşıyor? Sıralama zaten görsel. motion §8 ayrıca "sayfa yüklenir yüklenmez patlayan koreografi"yi yasaklıyor. "Daha canlı duruyor" meşru cevap değil. |
| **§7 Anchored route transition** (tıklanan karttan büyüyen sayfa geçişi) | Sitenin **en büyük kalan fırsatı** ve bunu açıkça söylüyorum. Ama View Transitions API veya rotalar arası layout animasyonu gerektiriyor; bu bir denetim düzeltmesi değil, routing'e dokunan bir özellik. Öneri olarak bırakıldı. |
| **§11 Motion blur / stretch** | Sayfada perde eşiğini zorlayacak hızda hareket eden hiçbir şey yok. |
| **§3 Interruptibility** için ek iş | Canlı yüzeyler CSS `transition` kullanıyor; `transition` (keyframe'in aksine) **hesaplanmış değerden** interpolasyon yapar, yani zaten kesilebilir ve ters çevrilebilir. Yapılacak bir şey yoktu. |
| **§15 `font-optical-sizing`** | Archivo/Inter değişken eksenleri repo'da `font-variation-settings` ile `wdth`/`wght` üzerinden zaten kasıtlı sürülüyor; `opsz` ekseni bu ailelerde yok. |

---

## 6. Düzeltilmeyen ve ada ağacında duran 28 kusur

Siteye bağlanırlarsa bunlar canlıya taşınır. En ağırdan:

1. `CapabilityBento.tsx:43-61`, `Integrations.tsx:70-71`, `StepAnalysisMockup.tsx:39`,
   `StepDashboardMockup.tsx:97` — **metin katmanları parallax'a katılıyor ve komşular
   ters yönde kayıyor.** motion §5 ("Metin katmanı parallax'a katılmaz") + §8
   ("kullanıcı okumaya çalışırken hareket eden metin"). Ters yönde hareket derinlik
   değil, makaslama.
2. `Integrations.tsx` — tek ekranda **5 eşzamanlı ambient animasyon** (motion §8 sınırı 3).
3. `ScrollRail.tsx:263-282` — repo'nun tek gesture yüzeyinde **~10px histerezis yok**;
   1 rail px ≈ 24 scroll px olduğu için 2px'lik titreme ~48px sayfa sıçraması demek (§10).
4. `ScrollRail.tsx:517-523` — parmağa en sıkı bağlı geri bildirim olan **snap ipucu CSS
   `transition` ile** sürülüyor (§3).
5. `Hero.tsx:119`, `StepAnalysisMockup.tsx:97` — **`clip-path` animasyonu** (motion §1
   "statik kullan"). Hero'daki yorumun "compositor'da çalışır" iddiası Chromium için yanlış.
6. `primitives.tsx:330` — her `pointermove`'da **`background-image` yazılıyor** (radial
   gradient spotlight): hem motion §1 yasağı hem §8'in "imleci takip eden ışık efekti" yasağı.
7. `primitives.tsx:267`, `SectorProblem.tsx:82` — **`box-shadow` animasyonu** (motion §1:
   iki katmanlı gölgeyi `opacity` ile çaprazla).
8. `number-ticker.tsx:46`, `primitives.tsx:308-309`, `ProductMockup.tsx:10` — **elde
   uydurulmuş 4 spring** (motion §10: dördü zaten `lib/motion.ts`'te). Ticker'ınki ζ≈3
   ile aşırı sönümlü.
9. `marquee.tsx:52` — sonsuz şeritte **yalnız hover'da duraklama**: dokunmatikte hiç
   duramıyor (WCAG 2.2.2), `focus-within` de yok.
10. `SectorVerticals.tsx` — `pathLength` animasyonu (`stroke-dasharray` repaint'i),
    üç iç içe stagger katmanı (§4 sınırı 2), ~920ms giriş (§2 tavanı 700ms).
11. Stagger bandı dışı: `Onboarding.tsx:15` (45ms), `:171` (50ms), `Security.tsx:52`
    (50ms) — §4 tabanı 60ms. `Hero.tsx:27-35`'te 520ms'lik boşluk.
12. `RoadmapFaq.tsx:44` — akordeon tetikleyicisinde **basma geri bildirimi yok** ve
    dikey padding ebeveynde olduğu için etkin dokunma alanı ~24px (44px altı).
    Aynı dosyada **tıklanamayan kart basmaya tepki veriyor, gerçek buton vermiyor.**

---

## 7. Build

`npm run build` = `tsc -b && vite build` — **yeşil**, düzeltmelerden sonra iki kez koşuldu.

```
✓ 1594 modules transformed.
dist/assets/index-CwxJ2w4Y.css   65.02 kB │ gzip: 13.51 kB
dist/assets/index-DS_VvH_e.js   228.26 kB │ gzip: 74.00 kB
✓ built in 4.30s
```

TypeScript hatası yok, uyarı yok.

---

## 8. `impeccable` hook'unun bu turda açtığı bulgular

Düzenlenen her dosyada `design-system-font-size` uyarıları çıktı (ör. `text-[0.94rem]`).
**Hiçbiri bu turda yazılmadı** — tamamı mevcut kod, ve `3cp-brand-system` §0 bu skill'i
diğer tasarım skill'lerinin üstüne koyuyor, §4 de ölçeğin **`clamp()` ile akışkan**
kurulmasını, sabit px kademe listesi yazılmamasını şart koşuyor. Yani bulgu bu repo'nun
bağlayıcı kuralıyla çelişiyor. Susturulmadı, dokunulmadı, burada kayda geçirildi.
Kök nedeni ve önerilen çözüm: **§12**.

---
---

# DİLİM 2

## 9. Rota geçişleri (B) — apple-design §7

Dilim 1'de "sitenin en büyük kalan fırsatı" diye bırakılan madde. Rota değişimi
`scrollTo(0)` + odak sıçramasıydı; tıklanan kart ile açılan sayfa arasında hiçbir
uzamsal bağ kurulmuyordu.

### Ne yapıldı

| Katman | Davranış | Madde |
| :-- | :-- | :-- |
| `site-basligi` / `site-altligi` | Kabuk geçiş boyunca **kıpırdamaz** | §7 — çerçeve sabit kalınca hareket "içerik değişti" bilgisini taşır |
| `sayfa-govdesi` | Giriş ve çıkış **aynı yolda**: ölçek+opaklık, biri diğerinin tersi | §7 simetrik yol |
| `modul-basligi` | Tıklanan kartın **başlığı** hedef sayfanın h1'ine morph eder | §7 "anchored to its source" |

Kayma yerine **ölçek** seçildi: yön (ileri/geri) taşınmadığı için yanlış tahmin edilen
bir kayma, geri gitmeyi ileri gitmek gibi gösterirdi. Ölçek her iki yönde de doğrudur.

### Ölçülerek bulunan ve düzeltilen üç gerçek hata

Bunlar "çalışıyor herhalde" denip geçilseydi özellik sessizce bozuk kalacaktı.

**(a) `<BrowserRouter>` modunda `<Link viewTransition>` çalışmıyor.**
Önce elle `startViewTransition(() => flushSync(() => navigate(to)))` yazıldı. Ölçüm:
eski ve yeni anlık görüntünün **ikisi de eski sayfaydı** (ikisi de `2391.57px`), yani
geçiş 500ms boyunca aynı içeriği kendisiyle çaprazlıyordu. Sebep: declarative modda
`navigate` history'yi itip state'i bir abonelik üzerinden güncelliyor, `flushSync` o
commit'i yakalamıyor. Çözüm: **data router**'a geçiş (`createBrowserRouter` +
`RouterProvider`). Düzeltme sonrası ölçüm: eski `2391.57px`, yeni `1878.04px` —
gerçekten iki farklı sayfa.

**(b) Kaydırma sıfırlaması geç kalıyordu.** Ölçülen sıra (`performance.now`):

```
cb-sonu   5702ms  y=162   ← router'ın geri çağrımı bitti, kaydırma DURUYOR
scrollTo  5718ms          ← SiteShell'in layout effect'i 16ms GEÇ
ready     5761ms  y=162   ← yeni görüntü 162px kaydırılmış hâlde alındı
```

Sonuç: içerik geçiş boyunca ~104px kaymış görünüyor ve `main`in dev anlık görüntüsü
yapışkan başlığın üstüne biniyordu (başlık geçiş karesinde tamamen kayboluyordu).
React'in commit'i geri çağrımın dışında kaldığı için layout effect'e güvenilemiyor;
sıfırlama **gezinmeden önceye** alındı. `ready`de ölçülen kaydırma artık `3.3px`.

**(c) Komşu modül bağlantılarında paylaşılan ad çakışacaktı.** ModuleDetail'in h1'i
zaten `modul-basligi` taşıyor; komşu bağlantısına da verilseydi eski tarafta **iki**
aday olur ve tarayıcı geçişi tamamen iptal ederdi. Komşu bağlantılarından ad kaldırıldı;
başlık doğrudan başlığa akıyor.

### Üç bağlayıcı kısıt — hepsi ölçülerek doğrulandı

| Kısıt | Ölçüm | Sonuç |
| :-- | :-- | :-- |
| reduced-motion'da **tamamen** kapalı | `startViewTransition` çağrı sayısı | **0**, gezinme yine de doğru sayfaya gitti |
| API yoksa kırılma yok | API `undefined` yapıldı, tıklandı | `/moduller/qr-menu`, h1 "QR Menü" — normal gezinme |
| Süre/eğri banttan | Geçiş sırasında computed style | `0.5s` + `cubic-bezier(0.16,1,0.3,1)` (expo) / `(0.22,1,0.36,1)` (quint) |

Reduced-motion iki kapıdan geçiyor: `viewTransition` prop'u hiç verilmiyor **ve** CSS'te
`::view-transition-*` animasyonları kapatılıyor. İkincisi şart, çünkü sayfanın global
reduced-motion bloğu `*` seçicisiyle yazılmış ve **`*` pseudo-element eşleştirmez**.

`<Link>` semantiği korunuyor: Ctrl+tık testi → yeni sekme açıldı, kaynak sayfa yerinde
kaldı.

### Süre kararı — 3CP kısıtı yine kazandı

Rota değişimi bir "bölüm girişi"dir → `3cp-motion-language` §2 bandı **400-700ms** →
`--motion-duration-slow` (500ms). **`medium` (300ms) bilerek seçilmedi:** 300ms hiçbir
bandın içinde değil (mikro 150-250, bölüm girişi 400-700). apple-design bir rota geçişi
için daha kısa bir süreyi kaldırırdı; bant kazandı.

### Görsel kanıt

`docs/apple-fluid-audit/vt-1-oncesi.png` · `vt-2-gecis-ortasi.png` · `vt-3-sonrasi.png`.
Orta kare ölçüm için 10s'ye yavaşlatılarak alındı (**kod değişmedi**, yalnız test
sırasında CSS enjekte edildi): kabuk sabit, giden sayfa soluyor, "Anket ve NPS" kart
başlığı ile sayfa başlığı arasında **yolun ortasında** yakalanmış durumda.
Sayısal karşılığı: `old_baslik` 27px → `new_baslik` 54.26px, genişlik ikisinde de 607px.

---

## 10. Ada ağacı karar dosyası (C)

`docs/ada-agaci-karar.md` yazıldı. **Hiçbir şey silinmedi** — dosyaların kaderi ürün
kararıdır. Dosya başına tek satır: ne yapıyor · canlıda karşılığı var mı · bağlanırsa
nereye · yoksa neden silinmeli.

Öneri dağılımı: **BAĞLA 2** (`lib/motion.ts`, `ScrollRail.tsx`) · **BAĞLA adayı 3**
(`HowItWorks`, `Security`, `RoadmapFaq`) · **SAKLA 8** · **SAKLA-koşullu 1**
(`primitives.tsx`) · **SİL 6** · ebeveyniyle gidecek 6. **Toplam 26.**

> **Dilim 3 düzeltmesi.** Bu paragraf ilk yazıldığında "25 dosya", "SİL 7" ve
> "ebeveyniyle 5" diyordu; üçü de yanlıştı ve `primitives.tsx` hiç sayılmamıştı.
> Gerekçe §15, düzeltilmiş envanter `docs/ada-agaci-karar.md` §0.

Akışkan-arayüz makinesi ayrı işaretlendi: `lib/motion.ts` (dört spring +
`projectMomentum` + `rubberband` + `velocityFrom`) ve `ScrollRail.tsx`, apple-design
§2/§5/§6/§9'un repodaki tek gerçek uygulaması. **Bugün `lib/motion.ts`'i tüketen 9
dosyanın 9'u da ada içinde** — kör silme hareket sözlüğünü de götürür. Karar dosyası
bunu ayrıca uyarıyor (`asset()` ile çekilen 3 görsel de aynı durumda).

---

## 11. Kalan ada kusurları (A) — ne düzeltildi, ne atlandı

Kapsam bilinçli olarak dar tutuldu: **yalnız BAĞLA / BAĞLA-adayı dosyalar.**
SİL işaretlilere hiç dokunulmadı.

| Düzeltilen | Kusur | Madde |
| :-- | :-- | :-- |
| `ScrollRail` | **§10 histerezisi yoktu.** 1 ray px ≈ 24 scroll px olduğu için basarken oluşan 2px el titremesi sayfayı ~48px zıplatıyordu. 10px eşiği eklendi; eşik aşılmadan bırakılırsa sayfa hiç kıpırdamıyor. Hız geçmişi de eşiğin aşıldığı andan başlıyor (ölü zaman hıza karışırsa devir yavaş yalan söyler). | §10, §5 |
| `RoadmapFaq` | Tetikleyicide basma geri bildirimi yoktu — dosyadaki ters durum: tıklanamayan kartlar basmaya tepki veriyor, gerçek buton vermiyordu. `py-4` ebeveynden butona taşındı + `min-h-44px` (etkin dokunma alanı ~24px'ti). | §1 |
| `Security`, `Onboarding` | 45ms ve 50ms stagger'lar 60ms'e çekildi | motion §4 (60-100ms) |
| `HowItWorks` | Adım numarası ve h3 tracking'i boyuta göre kademelendi | §15 |

**Bilinçli atlananlar ve gerekçeleri:**

| Atlanan | Nerede | Neden |
| :-- | :-- | :-- |
| `clip-path` animasyonu | `Hero`, `StepAnalysisMockup` | İkisi de **SİL**/ebeveyni-SİL. Ölü koda emek gömülmedi. |
| İmleç takipli spotlight | `primitives.tsx` `TiltCard` | **SİL** önerildi: motion §8 "imleci takip eden ışık efekti"ni doğrudan yasaklıyor. Düzeltilecek değil, terk edilecek bir fikir. |
| Metin katmanı parallax'ı | `CapabilityBento`, `Integrations`, `Step*Mockup` | `CapabilityBento` SİL; `Integrations` SAKLA ve bağlanırsa zaten budanması gerekiyor. Yeniden yazım işi, ucuz düzeltme değil. |
| 5 eşzamanlı ambient animasyon | `Integrations` | Aynı — bölümün yeniden kurgulanmasını gerektirir. |
| Marquee duraklatma (WCAG 2.2.2) | `marquee`, `LedTicker` | İkisi de **SİL**. |
| `pathLength`, 3 iç içe stagger, `opacity:0` dinlenme hâli | `SectorVerticals` | Karar dosyasında "bağlanacaksa baştan yazılmalı" denildi; yamamak yanlış sinyal verirdi. |
| Uydurma spring'ler (ζ≈3 vb.) | `number-ticker`, `ProductMockup` | Ebeveynleriyle birlikte karara bağlı. |
| `box-shadow` animasyonu | `primitives`, `SectorProblem` | `SectorProblem` SİL; `primitives`in kaderi ada kararına bağlı. |
| Snap ipucunun CSS tween'i | `ScrollRail` | Spring'e çevirmek MotionValue'ya bağlamayı gerektiriyor; histerezis kadar ucuz değil. Bağlama kararı verilirse yapılmalı. |

---

## 12. `impeccable` hook ↔ `3cp-brand-system` §4 (D)

### Çelişki

Hook `design-system-font-size` kuralıyla **sabit bir tip ramp'ı** bekliyor;
`3cp-brand-system` §4 ise ölçeğin **`clamp()` ile akışkan** kurulmasını, "sabit px
kademe listesi yazma"yı açıkça şart koşuyor. İkisi aynı anda sağlanamaz.

### Ama asıl kök neden bu değil — ölçüldü

| Kontrol | Bulgu |
| :-- | :-- |
| `.impeccable/` dizini | **var ama BOŞ** — proje düzeyinde hiç yapılandırma yok |
| Kökte `DESIGN.md` | **YOK** |
| Repoda tek `DESIGN.md` | `.claude/skills/stitch-skill/DESIGN.md` — **başka bir skill'in jenerik örnek tasarım sistemi** ("Design System: Taste Standard", Creativity/Density/Variance kadranlarıyla) |

Yani hook, 3CP'nin tip ölçeğini **3CP'nin olmayan bir belgesine** göre ölçüyor. Bulgular
"3CP kuralını çiğnedin" demiyor; "okuyabildiğim bir 3CP tip ramp'ı yok" diyor. Bu yüzden
düzenlenen her dosyada, o dosyada ne yazılmış olursa olsun, aynı uyarı çıkıyor — iki
dilim boyunca tek bir bulgu bile bu turlarda yazılmış bir satırdan gelmedi.

*(Hook'un DESIGN.md'yi tam olarak nasıl çözümlediğini doğrulayamadım — kural motoru bu
worktree'de değil, eklenti tarafında. Yukarıdaki üç satır doğrulanmış dosya sistemi
gerçeği; "stitch'inkini okuyor" kısmı çıkarımdır.)*

### Öneri: **hook tarafı değişmeli, `3cp-brand-system` değil**

1. **`3cp-brand-system` bu repoda anayasa.** Kendi §0'ı diğer tüm tasarım skill'lerini
   açıkça eziyor ve `CLAUDE.md` onu "bağlayıcı" diye listeliyor. Akışkan ölçek keyfi bir
   tercih değil: Türkçe metin + `clamp()` + `font-variation-settings` üçlüsü marka
   kararının parçası.
2. **Bulgular hiçbir gerçek kusur yakalamadı.** İki dilim boyunca `design-system-font-size`
   tek bir gerçek sorun göstermedi. Sinyal/gürültü oranı sıfır; bu hâliyle hook her
   dosyada 3-9 uyarı üretip gerçek bulguları (ör. `design-system-color`) gömüyor.
3. **Kural yanlış değil, girdisi eksik.** Sabit ramp beklemek çoğu projede doğrudur;
   burada okuyacağı bir ramp yok.

**Somut adım — sırayla tercih edilir:**

- **(A) Tercih edilen:** Kökte gerçek bir `DESIGN.md` (veya `.impeccable/` yapılandırması)
  yazılsın; `3cp-brand-system` §4'ün ölçeğini — `clamp()` formülleri, izinli
  `font-variation-settings` eksenleri, mono etiket kademesi — makine okunur biçimde
  ifade etsin. Kural gerçek bir referansa göre çalışır ve *ileride* gerçek sapmaları
  yakalayabilir. Yan fayda: `design-system-color` kuralı da 4 renklik paleti doğru tanır.
- **(B) A yapılamıyorsa:** `design-system-font-size` bu repoda kapatılsın
  (`/impeccable hooks ignore-rule design-system-font-size`), gerekçesi `CLAUDE.md`'ye
  tek satır yazılsın. Renk kuralı **açık kalsın** — o kural bu repoda anlamlı.

**Hook DEĞİŞTİRİLMEDİ; bu bir öneridir.** Hiçbir bulgu inline yorumla susturulmadı.

### Bu turda çıkan `design-system-color` bulgusu ayrıca değerlendirildi

`SiteShell.tsx`'te `#000` — mobil menü şeridinin **maske gradyanı**. Maskede siyah bir
renk değil, **alfa stensilidir**: hiçbir piksel boyamaz, yalnız "burası görünür" der.
Palet ihlali değil; gerçek yanlış pozitif olarak sınıflandırıldı, susturulmadı.

---

## 13. Dilim 2 — build

```
✓ 1595 modules transformed.
dist/assets/index-BVE7KEzN.css    66.23 kB │ gzip: 13.74 kB
dist/assets/index-aiwEJ9lR.js    284.28 kB │ gzip: 92.00 kB
✓ built in 5.44s
```

**Yeşil.** TypeScript hatası yok. JS 228.26 kB → **284.28 kB** (gzip 74 → 92 kB): artış
data router'dan geliyor (`createBrowserRouter` + `RouterProvider`, declarative router'ın
tree-shake ettiği veri katmanını da getiriyor). Bilinçli bir bedel — §9(a)'daki ölçüm,
geçişin doğru çalışmasının başka yolu olmadığını gösteriyor.

### Rota regresyon testi (data router göçü sonrası)

Routing mimarisi değiştiği için 7 rotanın tamamı yeniden sınandı:

| Rota | Sonuç |
| :-- | :-- |
| `/`, `/hakkinda`, `/moduller`, `/moduller/anket`, `/sunum`, `/iletisim` | Hepsi doğru h1 + nav + footer ile render oldu |
| `/bilinmeyen-yol` | `/`'a yönlendi (SPA fallback davranışı korundu) |
| Tarayıcı **geri** düğmesi | `/moduller/anket` → `/moduller`, h1 doğru |

**Bir kez görülen ve kovalanan hata:** ilk taramada tek bir
`PAGEERROR: Transition was skipped` çıktı. Üç gerçekçi senaryoda tekrar
üretilmeye çalışıldı — tek tık, geri düğmesi ve **geçiş sürerken ikinci
bağlantıya tıklama (kesme)** — **üçünde de sıfır hata**. Hata yalnız test
betiğinin ardışık `page.goto()` (tam sayfa yükleme) döngüsünde ortaya çıktı;
bekleyen bir geçişin üstüne belge navigasyonu binmesi tarayıcının geçişi
"skipped" ile iptal etmesine yol açıyor. Kullanıcının erişebileceği bir yol
değil, test artefaktı. Susturulmadı, buraya yazıldı.

## 14. Dilim 2 — doğrulanamayanlar

| Ne | Neden |
| :-- | :-- |
| Ada ağacındaki 5 düzeltme (ScrollRail histerezisi dâhil) | Hâlâ routed değil; render edilemiyor. Histerezis mantığı okunarak doğrulandı, **tarayıcıda sınanmadı**. |
| Safari/WebKit'te View Transitions | Yalnız Chromium'da ölçüldü. Desteklemeyen tarayıcı senaryosu (API silinerek) geçti, ama Safari'de görsel teyit yok. |
| Geri/ileri düğmesiyle geçiş | Yalnız bağlantı tıklamaları ölçüldü. `popstate` yolunda `viewTransition` verilmiyor, yani geçişsiz normal gezinme bekleniyor — **doğrulanmadı**. |
| Gerçek dokunmatik cihaz | Fare olaylarıyla emüle edildi. |

---
---

# DİLİM 3

Üç iş: göçün kalıcı kapısı, envanterin düzeltilmesi, bundle bedelinin karar
maddesine dönüştürülmesi. Hiçbir tasarım kararı değişmedi; hiçbir dosya silinmedi.

## 15. Rota duman testi — göçün kalıcı kapısı (1)

### Neden gerekliydi

Dilim 2'de `<BrowserRouter>` → `createBrowserRouter` göçü yapıldı. Bu bir
**mimari değişiklikti**, ama doğrulaması tek seferlik elle bir taramaydı ve
betik commit'lenmedi. Depoda hiçbir test aracı yoktu (`package.json`'da vitest,
playwright veya jest kaydı yok — doğrulandı). Yani routing bir daha sessizce
kırılabilirdi ve kimse fark etmezdi.

### Ne kuruldu

`@playwright/test` (tek devDependency) + `playwright.config.ts` +
`tests/rotalar.spec.ts`. Kapsam bilinçli olarak dar: bileşen testi, görsel
regresyon veya a11y taraması **yok** — yalnız göçün kırabileceği şeyler.

| Test | Ne sınıyor |
| :-- | :-- |
| 6 rota × doğru h1 | `/`, `/hakkinda`, `/moduller`, `/moduller/:slug`, `/sunum`, `/iletisim` |
| HTTP 200 + doğrudan URL | SPA fallback; `/moduller/:slug` adresine doğrudan girilebilmesi buna bağlı |
| Sayfa başına tek `h1` | Belge ana hattı invaryantı |
| `/bilinmeyen-yol` → `/` | `path="*"` catch-all'ı duruyor mu |
| Tarayıcı geri düğmesi | `/moduller/:slug` → geri → `/moduller` |
| reduced-motion'da `startViewTransition` **0** | `TransitionLink`'in birinci kapısı |
| **Pozitif kontrol:** normal modda `startViewTransition` **>0** | Sayacın gerçekten ölçtüğü |

Test dev sunucuya değil **`vite preview`e** bağlanır ve `webServer` komutu
`npm run build`i de içerir: kapı kaynağı değil, **teslim edilen `dist/` çıktısını**
sınar.

```
npm test               # playwright test
npm run test:install   # tek seferlik: playwright install chromium
```

Gerçek koşu:

```
Running 10 tests using 7 workers
  ok  3 rota tablosu › bilinmeyen yol ana sayfaya yönlendirir (1.7s)
  ok  7 rota tablosu › /iletisim → doğru h1 (1.9s)
  ok  5 rota tablosu › /moduller → doğru h1 (1.9s)
  ok  4 rota tablosu › /sunum → doğru h1 (1.9s)
  ok  6 rota tablosu › / → doğru h1 (1.8s)
  ok  1 rota tablosu › /moduller/kimlik-ve-yetki → doğru h1 (2.9s)
  ok  2 rota tablosu › /hakkinda → doğru h1 (2.9s)
  ok 10 View Transitions kapısı › normal modda startViewTransition ÇAĞRILIR (1.5s)
  ok  8 history › geri düğmesi dizine döner (1.6s)
  ok  9 View Transitions kapısı › reduced-motion'da startViewTransition HİÇ çağrılmaz (1.6s)

  10 passed (27.9s)
```

### Testi yazarken çıkan gerçek tuzak — kapı ilk hâlinde BOŞTU

İlk sürüm Playwright'ın idiomatik yazımını kullanıyordu:
`test.use({ reducedMotion: "reduce" })`. Koşu **kırmızı** döndü — reduced-motion
altında `startViewTransition` sayacı **1** çıktı.

Kovalandı ve ölçüldü; hata üründe değil, test aracındaydı:

| Tercihi kuran yol | Sayfada `matchMedia('(prefers-reduced-motion: reduce)').matches` |
| :-- | :-- |
| `test.use({ reducedMotion: "reduce" })` (dosya veya `describe` düzeyi) | **false** |
| `playwright.config.ts` → `use: { reducedMotion: "reduce" }` | **false** |
| `browser.newContext({ reducedMotion: "reduce" })` | **true** |
| `page.emulateMedia({ reducedMotion: "reduce" })` | **true** |
| *Kontrol:* aynı `test.use` içinde `colorScheme: "dark"` | **true** |

Yani Playwright **1.62.1**'de `reducedMotion`, bir *fixture seçeneği* olarak
sessizce uygulanmıyor; sorun seçeneğe özgü (aynı yoldan verilen `colorScheme`
uygulanıyor). Kök nedeni Playwright kaynağında kovalanmadı — **davranış ölçüldü,
sebebi doğrulanmadı.**

Bunun önemi şu: testte `viewTransition` prop'unu kaldıran bir hata *olmasaydı*
sayaç yine 0 çıkacak ve test **hiçbir şey sınamadan yeşil** dönecekti. "Tercih
hiç emüle edilmedi" ile "ürün doğru davrandı" aynı sonucu üretir. Kapı boş olurdu.

Kalıcı panzehir: tercih `page.emulateMedia` ile kuruluyor **ve testin kendisi
emülasyonu doğruluyor** —

```ts
expect(await reduceEsliyorMu(page), "reduced-motion emülasyonu").toBe(true);
```

Emülasyon bir gün yine kaybolursa test **kırmızı** döner, yeşil değil.

### Kapının gerçek olduğu iki kasıtlı bozmayla teyit edildi

| Bozma | Sonuç |
| :-- | :-- |
| `src/App.tsx`: `path="hakkinda"` → `"hakkimizda"` | **1 failed / 9 passed** — `/hakkinda` catch-all'a düştü, Home açıldı, h1 uyuşmadı |
| `TransitionLink`: `viewTransition={!reducedMotion}` → `{true}` | reduced-motion testi **kırmızı**: `Expected: 0 · Received: 1` |

İkisi de sonrasında geri alındı; `git status` temiz, (A) hâlinin bundle hash'i
(`index-aiwEJ9lR.js`, 284.28 kB) birebir yeniden üretildi.

Yan bulgu: catch-all'ı silme denemesinde `tsc -b` build'i `noUnusedLocals` ile
düşürdü (`Navigate` import'u boşta kaldı). O özel regresyonu zaten derleyici
yakalıyor.

### Bu kapının sınamadıkları

| Ne | Neden |
| :-- | :-- |
| Safari/WebKit | Yalnız Chromium projesi tanımlı. Dilim 2'nin aynı boşluğu duruyor. |
| Geçişin *görsel* doğruluğu | Sayaç `startViewTransition` çağrısını sayar; morph'un doğru göründüğünü değil. Görsel kanıt hâlâ dilim 2'nin ekran görüntüleri. |
| 13 modülün 12'si | `/moduller/:slug` yalnız `kimlik-ve-yetki` ile sınanıyor — parametrik rota **kaydı** sınanıyor, 13 modülün içeriği değil. |
| Ada ağacı | Hâlâ routed değil; render edilemiyor. |
| CI | Kapı yerelde koşuyor; bir GitHub Actions adımına **bağlanmadı**. |

---

## 16. Ada envanteri 25 → 26 (2)

`docs/ada-agaci-karar.md` "25 dosya" diyordu. Diskte **26** var; `ls` ile sayıldı:
`marketing/*.tsx` 19 + `editorial/*.tsx` 2 + `magicui/*.tsx` 3 + `primitives.tsx` 1
+ `lib/motion.ts` 1.

### Sapmanın iki sebebi

1. **`TiltCard` dosya gibi sayılmıştı.** O bir dosya değil, `primitives.tsx`
   içindeki bir export. SİL kovası 7 gösteriyordu; gerçek **6 dosya**.
2. **`primitives.tsx` hiçbir kovaya konmamıştı** — yalnız "ada giderse gider"
   denmişti. Kovası olmayan dosya toplama da girmemiş, envanterden 1 dosya
   eksik kalmıştı. (Ayrıca "Ebeveyniyle birlikte 5" satırı 6 dosya listeliyordu.)

Bu önemsiz bir aritmetik hata değil: belge bir **silme kararına dayanak** olacak,
ve eksik sayılan dosya adanın **17 dosyasının omurgası**ydı.

### Yapılan düzeltme

- Karar dosyasına **§0 "Sayım birimi"** eklendi: birim **dosyadır**, export
  değil. Export düzeyindeki notlar kovaya girmez, dosyanın altında yazılır.
- `primitives.tsx` açık bir kovaya kondu: **SAKLA — koşullu**, tek cümlelik
  silme tetiğiyle. Gerekçe ölçüldü, tahmin değil:
  - Üç **BAĞLA adayının üçü de** `primitives.tsx`'ten import ediyor
    (`HowItWorks` → `Reveal`, `SectionHeader`; `Security` → + `DemoBadge`,
    `PremiumCard`, `TRANSITION`; `RoadmapFaq` → + `PremiumCard`). Biri bile
    bağlanırsa dosya canlıya girer.
  - Buna karşılık gerçek **BAĞLA** kovası (`ScrollRail.tsx`, `lib/motion.ts`)
    `primitives.tsx`'i **hiç import etmiyor**. Yüksek değerli parça bu dosyaya
    bağımlı değil.
  - **Tetik:** üç BAĞLA adayının üçü de reddedilirse `primitives.tsx` aynı anda
    SİL olur. Başka hiçbir koşulda tek başına silinemez.
- `TiltCard` ve `PRESS`, dosya tablosundan çıkarılıp **export tablosuna** taşındı.
  `TiltCard`'ın tek tüketicisi `CapabilityBento` ve o zaten SİL — ebeveyni
  gidince export tüketicisiz kalır.
- Silmeden önce hasat edilecek 11 export, ada-içi tüketici sayılarıyla listelendi.
- §5 özet tablosu artık **26**'ya toplanıyor ve bir TOPLAM satırı taşıyor.

| Kova | Önce | **Sonra** |
| :-- | --: | --: |
| BAĞLA | 2 | 2 |
| BAĞLA adayı | 3 | 3 |
| SAKLA | 8 | 8 |
| SAKLA — koşullu | — | **1** (`primitives.tsx`) |
| SİL | 7 | **6** (`TiltCard` çıktı: dosya değil) |
| Ebeveyniyle birlikte | 5 *(ama 6 listeleniyordu)* | **6** |
| **Toplam** | 25 | **26** |

**Hiçbir dosya silinmedi.** Yalnız envanter düzeltildi.

### Doğrulanamayan

§1'deki "Denetlenen dosya … **35**" sayısı bu düzeltmeden etkileniyor olabilir
(8 canlı + 25 ada + 2 CSS = 35 idi; ada 26 olsaydı 36 olurdu). Ama o sayının
hangi dosyaları saydığı belgede yazılı değil — yeniden kurulamıyor, bu yüzden
**dokunulmadı**. Tahminle düzeltmek, düzeltilen hatanın aynısını üretirdi.

---

## 17. Bundle bedeli — KARAR MADDESİ (3)

Dilim 2 bu bedeli "bilinçli bir bedel" deyip kapattı ve geri dönüş seçeneğini
hiç listelemedi. Bir pazarlama sayfasında bu, ürün sahibinin vermesi gereken bir
karardır. Aşağıdaki seçeneklerin **hepsi gerçekten kuruldu ve build edildi**;
hiçbir rakam tahmin değil.

### Bedelin ne için ödendiği

`createBrowserRouter`'a geçmenin **tek** sebebi `<Link viewTransition>`'ın
declarative modda çalışmaması (ölçümü §9(a)). Data router'ın asıl varlık sebebi
olan veri katmanı bu sitede tamamen kullanılmıyor:

```
grep -rn "loader:|action:|useFetcher|useLoaderData|useActionData|defer\(|<Form" src/
→ BOŞ
```

Yani ödenen kilobaytların büyük kısmı **dekoratif bir sayfa geçişi** için ölü
ağırlık taşıyor.

### Ölçüm — aynı makine, aynı komut (`npx tsc -b && npx vite build`)

| | Başlangıç JS | gzip | CSS | gzip | modül |
| :-- | --: | --: | --: | --: | --: |
| **(A) Kal** — bugünkü hâl | **284.28 kB** | **92.00 kB** | 66.23 kB | 13.74 kB | 1595 |
| **(B) `BrowserRouter`'a dön** | **228.68 kB** | **74.13 kB** | 65.28 kB | 13.54 kB | 1595 |
| **(C) Data router + route splitting** | **266.05 kB** | **88.32 kB** | 66.23 kB | 13.74 kB | 1596 |
| *(C2) C + Home da lazy* | *260.62 kB* | *86.97 kB* | 66.23 kB | 13.74 kB | 1596 |

**(B) nasıl kuruldu:** `<BrowserRouter>` + `<Routes>`, `TransitionLink` düz
`<Link>`'e indirildi, `index.css`'teki 118 satırlık `::view-transition-*` bloğu
silindi.
**(C) nasıl kuruldu:** `createBrowserRouter` route nesneleri + react-router'ın
kendi `lazy:` özelliği; Home eager (ilk boyada waterfall olmasın diye), diğer 5
sayfa ayrı chunk. C'nin chunk'ları: `Demo` 6.58 kB, `About` 4.20, `ModuleDetail`
4.20, `Contact` 2.55, `Modules` 1.62 → toplam 19.15 kB ham / 7.87 kB gzip.

Üç ölçümden sonra çalışma ağacı geri alındı ve (A)'nın bundle hash'i
(`index-aiwEJ9lR.js`, 284.28 kB) birebir yeniden üretildi.

### Seçenekler — her biri sayısıyla

#### (A) Kal — bugünkü hâl

- **Bedel:** başlangıç JS'te **+55.60 kB ham / +17.87 kB gzip** (B'ye göre).
  CSS ayrıca +0.95 kB ham / +0.20 kB gzip.
  **Toplam gzip bedeli: +18.07 kB (≈ %24).**
- **Kazanç:** apple-design §7 — kabuk sabit kalırken sayfa gövdesinin simetrik
  ölçek+opaklık geçişi, ve modül kartı başlığından sayfa h1'ine morph
  (`/moduller` → `/moduller/:slug`). Ölçülmüş: eski/yeni gerçekten iki farklı
  sayfa, süre 500 ms, eğri token'dan (§9).
- **Kimin için:** geçişi görecek olan, View Transitions destekleyen tarayıcıdaki,
  reduced-motion talep etmemiş ziyaretçi. Diğer herkes bedeli öder, kazancı almaz.

#### (B) `BrowserRouter`'a dön, View Transitions'ı bırak

- **Bedel: sıfır** — bugünden **−55.60 kB ham / −17.87 kB gzip** kazanç.
- **Kayıp:** rota geçişi tamamen gider. `/moduller` → modül sayfası anlık kesme
  olur; başlık morph'u ve kabuk sabitliği kaybolur. Dilim 1'in "sitenin en büyük
  kalan fırsatı" dediği madde geri kapanır.
- **Korunması gereken:** dilim 2'de eklenen kaydırma sıfırlamasının doğru
  sıralanması (§9(b)) bir geçiş özelliği değil, bir **doğruluk düzeltmesidir**.
- **Kapıya etkisi:** §15 testi B'de de anlamlı kalır; yalnız iki View-Transition
  testi düşer, 8 test yaşar.

#### (C) Ara yol: data router'ı koru, route-level code splitting ekle — **ölçüldü**

- **Net kazanç: yalnız 18.23 kB ham / 3.68 kB gzip** (A'ya göre başlangıç JS).
- Yani code splitting, +17.87 kB gzip'lik bedelin **ancak ~%21'ini** geri alıyor.
  Kalan ~14.19 kB gzip **router çalışma zamanının kendisi** ve ilk boyada gerekli
  olduğu için chunk'a ayrılamıyor.
- **Teorik taban (C2):** Home dâhil altı sayfanın **hepsi** lazy olsa bile
  başlangıç JS 260.62 kB / **86.97 kB gzip**'te dibe vuruyor. Route splitting'in
  bu depoda geri alabileceği **azami** miktar **5.03 kB gzip**'tir. B'nin
  74.13 kB'sine hiçbir splitting stratejisiyle inilemiyor — aradaki **12.84 kB
  gzip** router'ın kendisidir. (C2 ayrıca `/` için ikinci bir round-trip getirir;
  en önemli sayfada waterfall demektir, bu yüzden C2 önerilmiyor — yalnız tabanı
  ölçmek için build edildi.)
- **Yeni maliyetler:** her sayfa gezinmesi **+1 HTTP isteği**. Tüm sayfalar
  gezilirse toplam indirilen JS **artıyor**: 266.05 + 19.15 = **285.20 kB ham**
  (A: 284.28), gzip 88.32 + 7.87 = **96.19 kB** (A: 92.00) — chunk başına gzip
  sözlüğü tekrarlandığı için.
- **Riski var ve söylenmeli:** lazy rota ile View Transitions aynı anda
  çalışırken geçiş, chunk indirilene kadar bekler. Yavaş bağlantıda "tıkladım,
  hiçbir şey olmadı" hissi doğar — apple-design §1'in ("her gecikmeye karşı
  tetikte ol") tam olarak kaçınmayı emrettiği durum. **Bu risk ölçülmedi**:
  yalnız yerel build alındı, ağ kısıtlı ölçüm yapılmadı.

### Karar tablosu — tek bakışta

| | Başlangıç gzip | A'ya göre | B'ye göre | Geçiş var mı | Ek istek |
| :-- | --: | --: | --: | :-- | :-- |
| (A) Kal | 92.00 kB | — | +17.87 | **Evet** | yok |
| (B) Dön | **74.13 kB** | −17.87 | — | Hayır | yok |
| (C) Ara yol | 88.32 kB | −3.68 | +14.19 | Evet (gecikmeli) | sayfa başına 1 |

### KARAR: (A) — 2026-08-03, ürün sahibi

**Seçilen: (A) Kal.** Rota geçişi kalıyor; +17.87 kB gzip bedeli kabul edildi.
Kod değişikliği gerekmedi — çalışma ağacı zaten (A) hâlindeydi.

Bunun anlamı, ileride yeniden tartışılmasın diye açıkça yazılıyor: data
router'ın veri katmanı (`loader`/`action`/`useLoaderData`) **kullanılmıyor ve
kullanılmayacak varsayımıyla** bu bedel ödenmiyor — bedelin karşılığı yalnız
sayfa geçişidir. Sonradan gerçek `loader`/`action` kullanılırsa bedelin bir
kısmı zaten ödenmiş olur ve bu karar daha da lehte döner.

Bundle bir performans bütçesine takılırsa **yeniden ölçüm gerekmez**: (B) ve
(C) rakamları ve (B)'nin geri-alma listesi aşağıda hazır durur.

### Bu bir öneri değil, bir karar maddesidir

**Hiçbir şey kendiliğinden geri alınmadı.** Çalışma ağacı (A) hâlinde bırakıldı.
Karar ürün sahibinindir; burada yapılan iş yalnız üç seçeneği **ölçülmüş** hâlde
yan yana koymaktı. *(Karar yukarıda verildi: (A).)*

Karar (B) yönünde verilirse geri alınacaklar: `src/App.tsx` (data router →
`<Routes>`), `src/main.tsx` (`RouterProvider` → `<BrowserRouter>`),
`src/components/site/TransitionLink.tsx` (düz `<Link>`), `src/index.css`
içindeki 118 satırlık `::view-transition-*` bloğu,
`SiteShell`/`Modules`/`ModuleDetail` içindeki `viewTransitionName` ve
`data-vt-target` işaretleri, ve `tests/rotalar.spec.ts` içindeki iki
View-Transition testi.

### Bu bölümde doğrulanamayanlar

| Ne | Neden |
| :-- | :-- |
| (C)'nin gerçek ağ davranışı | Yalnız build boyutları ölçüldü. Yavaş bağlantıda lazy chunk beklemesinin hissi **ölçülmedi**. |
| Gzip yerine brotli | Sunucu (Caddy) brotli servis ediyor olabilir; tüm rakamlar Vite'ın raporladığı **gzip**. Brotli oranları farklı çıkar, **ölçülmedi**. |
| Bedelin router içindeki dağılımı | "+55.60 kB'nin kaçı veri katmanı, kaçı ortak çekirdek" ayrıştırılmadı — react-router tek modül grafiği olarak geliyor. Ölçülen yalnız uçtan uca fark. |
| (B) ve (C)'nin işlevsel doğruluğu | İkisi de build edildi ve `tsc -b`'den geçti, ama **testleri o hâlde koşulmadı** — ölçüm yalnız bundle içindi. |
