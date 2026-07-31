# Ada ağacı — karar dosyası

**Bu belge karar VERMEZ, karar verilebilsin diye malzeme koyar.** 25 dosyanın
kaderi bir ürün kararıdır ve sahibi kullanıcıdır. Burada hiçbir şey silinmedi.

## Durum

`src/App.tsx` yalnız `SiteShell` + 6 sayfayı mount ediyor. Aşağıdaki 25 dosyanın
**hiçbiri hiçbir rotadan erişilemiyor** — `src/pages` içinden `marketing/`,
`editorial/`, `magicui/` veya `primitives.tsx` import eden tek satır yok.
Bunlar `da34885 feat(site): tek sayfadan çok sayfalı kurumsal tanıtım sitesine`
commit'inde arkada kaldı.

Bundle'a girmiyorlar (Vite tree-shaking), yani **canlı sitede maliyetleri sıfır**.
Maliyet bakım tarafında: her denetim, her palet göçü, her bağımlılık yükseltmesi
bu 25 dosyayı da okumak zorunda kalıyor.

Üç seçenek var ve dosya başına farklı olabilir:
- **BAĞLA** — siteye gerçekten değer katıyor, bağlanmalı.
- **SAKLA** — bugün yeri yok ama fikir/teknik değerli; ayrı bir dala veya
  `docs/prototypes` altına taşınabilir.
- **SİL** — canlı sitede karşılığı var ya da fikir terk edilmiş.

---

## 1. Akışkan-arayüz makinesi — en yüksek değerli aday

Bunlar ayrı işaretlendi çünkü **doğru yazılmışlar** ve canlı sitenin bugün
sahip olmadığı tek şey bunlar. Denetimde en az kusur çıkan dosyalar da bunlar.

| Dosya | Satır | Ne yapıyor | Canlıda karşılığı | Karar önerisi |
| :-- | --: | :-- | :-- | :-- |
| `src/lib/motion.ts` | 92 | `SPRING_UI/DRAWER/ENTRANCE/MOMENTUM`, `projectMomentum` (iOS'un üstel yavaşlama projeksiyonu), `rubberband`, `velocityFrom` | **YOK** — canlı sitede tek spring yok | **BAĞLA.** Ada silinse bile bu dosya kalmalı; hareket sözlüğünün tek kaynağı. Bugün yalnız ada tükettiği için o da ölü. |
| `marketing/ScrollRail.tsx` | 587 | Sürüklenebilir scroll rayı: `setPointerCapture`, kavrama ofseti, hız geçmişi, momentum projeksiyonu, rubber-band, `role="slider"` + tam klavye modeli, wheel/touch ile kesme | **YOK** — sitede tek gesture yüzeyi yok | **BAĞLA veya SAKLA.** apple-design §2/§5/§6/§9'un repodaki tek gerçek uygulaması. Kusuru iki tane (histerezis yok, snap ipucu CSS tween) ve ikisi de ucuz. Çok sayfalı bir kurumsal sitede "sayfa rayı" gerekli mi — asıl soru bu. |
| `primitives.tsx` `PRESS` | — | Basma geri bildirimi | **BAĞLANDI** (dilim 1'de `site/bits.tsx`'e taşındı) | Kaynağı ada olsa da fikir canlıya geçti. |
| `primitives.tsx` `TiltCard` | — | İmleç takipli 3B eğim + spotlight parıltı | YOK | **SİL.** İki bağlayıcı ihlal taşıyor: her `pointermove`'da `background-image` yazıyor (motion §1) ve motion §8'in açıkça yasakladığı "imleci takip eden ışık efekti". Düzeltilecek bir şey değil, terk edilecek bir fikir. |

---

## 2. Kabuk ve sayfa iskeleti — canlıda karşılığı VAR

| Dosya | Satır | Ne yapıyor | Canlıda karşılığı | Karar önerisi |
| :-- | --: | :-- | :-- | :-- |
| `marketing/Navbar.tsx` | 418 | Yapışkan pill navbar + `AnimatePresence` mobil alt sayfa (bottom sheet), scroll ile beliren CTA | `site/SiteShell.tsx` Header | **SAKLA, sonra SİL.** İki fikri hasat edilmeli: (a) `prefers-reduced-transparency` koruması — **dilim 1'de zaten alındı**; (b) mobil bottom-sheet. Canlı kabuk mobilde yatay şerit kullanıyor ve bu bilinçli bir karar. Hasat bitince sil. |
| `marketing/ClosingFooter.tsx` | 113 | CTA bandı + koyu footer, tam genişlik görsel | `SiteShell` Footer | **SİL.** Canlı footer daha sade ve sitenin üslubuna uygun. |
| `marketing/Hero.tsx` | 226 | Mount koreografili hero, `clipPath` başlık açılışı, sayaç | `pages/Home.tsx` hero | **SİL.** Canlı hero bilinçli olarak statik ve sakin. Ayrıca `clip-path` animasyonu motion §1 ihlali. |
| `editorial/EditorialFrame.tsx` | 83 | Dev hayalet folyo numarası + parallax | YOK | **SAKLA.** Dergi üslubu tek sayfalık tasarıma aitti; çok sayfalı sitede numaralandırma sistemi yok. Fikir güzel, yeri yok. |
| `editorial/PageFold.tsx` | 34 | 32px kağıt katlama ayracı, statik | YOK | **SAKLA.** Denetimde **sıfır kusur** çıkan tek dosya; kenar solması yerine yumuşak gradient kullanımının doğru örneği. Ucuz, zararsız. |

---

## 3. Pazarlama bölümleri — canlıda karşılığı YOK ve bu bilinçli

`pages/Home.tsx`'in kendi yorumu: *"Derinlik burada DEĞİL: her modülün kendi
sayfası var. Bu sayfanın işi tek tezi kurmak, üç vaadi söylemek ve dağıtmak.
Bilinçli olarak seyrek."* Aşağıdakiler o kararın dışında kalan bölümler.

| Dosya | Satır | Ne yapıyor | Bağlanırsa nereye | Karar önerisi |
| :-- | --: | :-- | :-- | :-- |
| `HowItWorks.tsx` | 333 | Scroll ile sürülen 3 adımlı boru hattı anlatımı, ölçülmüş geometri + `ResizeObserver` | `/sunum` | **BAĞLA adayı.** Denetimin en disiplinli dosyası: yalnız transform/opacity, üç ayrı reduced-motion yedeği. `/sunum` bugün bunu düz kartlarla anlatıyor. |
| `Integrations.tsx` | 220 | Outbox/entegrasyon anlatımı, terminal çıktısı animasyonu | `/sunum` veya yeni `/entegrasyon` | **SAKLA.** İçerik değerli ama 5 eşzamanlı ambient animasyon taşıyor (motion §8 sınırı 3). Bağlanacaksa önce budanmalı. |
| `Security.tsx` | 113 | 4 güvenlik sütunu + KVKK + denetim kaydı paneli | `/hakkinda` veya yeni `/guvenlik` | **BAĞLA adayı.** Ana sayfa "Güven görünür durur" diyor ama detayı hiçbir yerde yok. İçerik gerçek ve ürünün Tier-1 iddiası. |
| `Onboarding.tsx` | 202 | 4 adımlı kurulum + 12 hücreli izin matrisi | `/hakkinda` veya satış sayfası | **SAKLA.** İzin matrisi güzel bir anlatım ama iki stagger da bant dışı (45ms/50ms). |
| `RoadmapFaq.tsx` | 138 | Kapsam kartları + 6 soruluk SSS akordeonu | Yeni `/sss` | **BAĞLA adayı.** Akordeon `grid-template-rows` kullanıyor — motion §1'in tek onaylı istisnası, doğru uygulanmış. Tetikleyicide basma geri bildirimi ve 44px dokunma alanı eksik (§A'da düzeltildi). |
| `CostAndQuote.tsx` | 85 | İki maliyet modeli kartı + teklif CTA'sı | `/iletisim` | **SAKLA.** Fiyat kararı ürün kararı; içerik doğrulanmadan bağlanmamalı. |
| `SectorProblem.tsx` | 99 | 4 problem kartı, ızgara dışı → kare yerleşme | `/` | **SİL.** Ana sayfadaki "Ne vaat ediyor" üç vaat kartı aynı işi daha sade yapıyor. |
| `SectorVerticals.tsx` | 326 | Eş merkezli SVG diyagram + sektör çipleri | YOK | **SAKLA veya SİL.** En kusurlu dosyalardan: `pathLength` animasyonu (SVG repaint), üç iç içe stagger katmanı, ~920ms giriş, ve `opacity: 0` dinlenme hâli (IntersectionObserver ateşlemezse içerik kalıcı kaybolur). Bağlanacaksa baştan yazılmalı. |
| `CapabilityBento.tsx` | 148 | 4 kartlık bento ızgarası, parallax hücreler | `/moduller` | **SİL.** `/moduller` 13 modülü zaten daha dürüst listeliyor. Ayrıca metin katmanı parallax yapıyor (motion §5 ihlali). |
| `ActivityPreview.tsx` | 57 | Canlı akış önizleme paneli (demo verisi) | `/sunum` | **SAKLA.** `DemoBadge` ile "bu sahte veri" dürüstlüğü doğru kurulmuş. |
| `LedTicker.tsx` | 73 | Sayfa üstü koyu LED yetenek şeridi | YOK | **SİL.** Sonsuz kayan şerit + yalnız hover'da duraklama = WCAG 2.2.2 sorunu, ve canlı sitenin sakin üslubuna ters. Kenar maskesi fikri (`GLYPH_EDGE_FADE`) **dilim 1'de hasat edildi** (SiteShell mobil şeridi). |

---

## 4. Alt bileşenler — tek başlarına anlamı yok

Bunlar yukarıdakilerin parçası; ebeveyni silinirse bunlar da gider.

| Dosya | Satır | Ebeveyni | Karar |
| :-- | --: | :-- | :-- |
| `HeroBackground.tsx` | 127 | `Hero.tsx` | Ebeveyniyle birlikte. Tek başına anlamsız. |
| `ProductMockup.tsx` | 85 | `Hero.tsx` | Ebeveyniyle. Scroll ile sürülen 3B oturma efekti doğru yazılmış (transform-only, reduced-motion'da tamamen kapalı). |
| `StepAnalysisMockup.tsx` | 127 | `HowItWorks.tsx` | Ebeveyniyle. `clip-path` animasyonu ve 800ms süre bant dışı. |
| `StepDashboardMockup.tsx` | 210 | `HowItWorks.tsx` | Ebeveyniyle. |
| `magicui/animated-list.tsx` | 81 | `ActivityPreview`, `Security` | Ebeveynleriyle. Reduced-motion'ı repodaki **en temiz** biçimde çözüyor (erken return, motion ağacı hiç kurulmuyor). |
| `magicui/marquee.tsx` | 60 | `LedTicker` | **SİL** — `LedTicker` gidiyorsa tek tüketicisi gider. Duraklatma eksikliği (WCAG 2.2.2) bağımsız bir sorun. |
| `magicui/number-ticker.tsx` | 106 | `Hero`, `StepDashboardMockup` | Ebeveynleriyle. Uydurma spring (ζ≈3) taşıyor. |
| `primitives.tsx` | 448 | Adanın 17 dosyası | Ada'nın omurgası. Ada giderse gider; `PRESS` fikri zaten `site/bits.tsx`'e taşındı. |

---

## 5. Özet — öneri dağılımı

| Karar | Adet | Dosyalar |
| :-- | --: | :-- |
| **BAĞLA** (yüksek değer) | 2 | `lib/motion.ts`, `ScrollRail.tsx` |
| **BAĞLA adayı** (içerik değerli) | 3 | `HowItWorks`, `Security`, `RoadmapFaq` |
| **SAKLA** | 8 | `EditorialFrame`, `PageFold`, `Navbar`(hasat sonrası), `Integrations`, `Onboarding`, `CostAndQuote`, `ActivityPreview`, `SectorVerticals` |
| **SİL** | 7 | `Hero`, `ClosingFooter`, `SectorProblem`, `CapabilityBento`, `LedTicker`, `marquee`, `TiltCard` |
| Ebeveyniyle birlikte | 5 | `HeroBackground`, `ProductMockup`, iki `Step*Mockup`, `number-ticker`, `animated-list` |

**Silmeden önce iki kontrol:**
1. `src/asset.ts` ve `public/images/` — ada'nın 3 dosyası `asset()` ile görsel
   çekiyor. Ada silinirse o görseller de yetim kalır; birlikte temizlenmeli.
2. `src/lib/motion.ts` ada dışında da yaşamalı. Bugün onu tüketen 9 dosyanın
   **9'u da ada içinde**; kör silme hareket sözlüğünü de götürür.
