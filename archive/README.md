# Arşiv — canlı siteye bağlı olmayan, ama atılmayan kod

Buradaki dosyalar `docs/ada-agaci-karar.md`'deki **SAKLA** kovasının karşılığıdır.
Fikir ya da teknik olarak değerli bulundular, bugün siteye bağlanmadılar, ve
silinmediler.

## Neden `src/` dışında

Karar dosyasının şikayeti bakım maliyetiydi: her denetim, her palet göçü, her
bağımlılık yükseltmesi bu dosyaları da okumak zorunda kalıyordu. Dosyayı
`src/` içinde bırakmak o maliyeti aynen sürdürürdü — yani "SAKLA" bir karar
değil, kararın ertelenmesi olurdu.

`src/` dışına taşımak iki kapsamdan birden çıkarır:

| Araç | Kapsam | Sonuç |
| :-- | :-- | :-- |
| `tsc -b` | `tsconfig.json` → `include: ["src"]` | Tip denetimi buraya bakmaz |
| Tailwind | `content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}']` | Sınıf taraması buraya bakmaz |

## Ölçülen kazanç — ve karar dosyasındaki bir hata

`docs/ada-agaci-karar.md` "bundle'a girmiyorlar (Vite tree-shaking), yani canlı
sitede maliyetleri **sıfır**" diyordu. **Bu JS için doğru, CSS için yanlıştı.**

Tailwind sınıf adlarını **import grafiğine göre değil, dosya yoluna göre** tarar.
Ada dosyaları hiçbir yerden import edilmese de `content` globuna giriyordu, ve
yalnız onların kullandığı sınıflar her ziyaretçiye giden CSS'e yazılıyordu.

Taşıma sonrası ölçüldü:

```
CSS   66.23 kB → 52.12 kB raw     (-14.11 kB)
      13.74 kB → 11.53 kB gzip    (-2.21 kB)
JS    değişmedi (92.00 kB gzip)   — tree-shaking zaten çalışıyordu
```

Yani adanın canlı maliyeti sıfır değildi; her ziyaretçi 2.21 kB ölü CSS
indiriyordu.

## Buradaki kodun durumu

**Derlenmiyor, test edilmiyor, denetlenmiyor.** İçindeki `src/...` import'ları
kırık olabilir — `Hero`, `Navbar`, `LedTicker` gibi tüketicileri silindi.
Bu bilinçlidir: arşiv çalışır kod değil, **okunabilir kayıt**tır.

Geri getirmek isteyen dosyayı `src/` altına taşır, import'larını onarır ve
`3cp-motion-language` ile `3cp-brand-system`'e göre elden geçirir. Çoğunun
karar dosyasında not edilmiş ihlalleri var (ambient animasyon sayısı, bant dışı
stagger, `clip-path` animasyonu).

## Ne var burada

| Dosya | Neden saklandı |
| :-- | :-- |
| `marketing/ScrollRail.tsx` | Repodaki tek gerçek gesture yüzeyi: pointer capture, hız geçmişi, momentum projeksiyonu, rubber-band, tam klavye modeli. Çok sayfalı kurumsal sitede yeri yok; bir gün tek sayfalık bir yüzey gerekirse referans. |
| `marketing/Integrations.tsx` | Entegrasyon anlatımı değerli; 5 eşzamanlı ambient animasyon taşıyor (motion §8 sınırı 3), budanmadan bağlanamaz. |
| `marketing/Onboarding.tsx` | 12 hücreli izin matrisi iyi bir anlatım; iki stagger da bant dışı (45ms/50ms). |
| `marketing/CostAndQuote.tsx` | Fiyatlandırma bir **ürün kararı**; içerik doğrulanmadan yayınlanamaz. |
| `marketing/ActivityPreview.tsx` | `DemoBadge` ile "bu sahte veri" dürüstlüğü doğru kurulmuş. |
| `marketing/ProductMockup.tsx` | Scroll ile sürülen 3B oturma efekti doğru yazılmış: yalnız transform, reduced-motion'da tamamen kapalı. Gelecek bir hero için. |
| `editorial/EditorialFrame.tsx` | Dergi üslubu: dev hayalet folyo numarası + parallax. Çok sayfalı sitede numaralandırma sistemi yok. |
| `editorial/PageFold.tsx` | Denetimde **sıfır kusur** çıkan tek dosya; kenar solması yerine yumuşak gradient kullanımının doğru örneği. |
