---
name: 3cp-brand-system
description: 3CP'nin bağlayıcı 4 renklik paleti, doğrulanmış kontrast tablosu, tipografi ölçeği, spacing ritmi ve Türkçe ses tonu. 3CP için herhangi bir arayüz, landing page, bölüm, bileşen, kart, rozet, mockup, prototip veya tasarım revizyonu üretilirken MUTLAKA kullanılmalı — kullanıcı "marka", "renk" ya da "tasarım" kelimesini hiç kullanmasa bile. Renk, hex kodu, Tailwind renk sınıfı, CSS değişkeni, font, tipografi, spacing, buton, kart, gölge, yüzey, odak halkası veya ikon seçimi içeren her görevde tetiklen. Türkçe başlık veya gövde metni yazılan her görevde de tetiklen.
---

# 3CP Marka Sistemi

3CP'nin görsel kararlarının **tek doğruluk kaynağı**. Buradaki palet, kontrast tablosu ve
tipografi kuralları öneri değil, kısıttır. Bir tasarım tercihi bu belgeyle çelişiyorsa,
belge kazanır.

**Temel ilke:** Sınırlı palet iyi uygulandığında zengin görünür; geniş palet kötü
uygulandığında ucuz görünür. Bu sistemin gücü dört renkte değil, o dört rengin
**disiplinli kullanımında**.

## 0. Öncelik — bu skill diğer tasarım skill'lerini ezer

Repo'da palet, font ve gölge öneren başka tasarım skill'leri var (`taste-skill`,
`soft-skill`, `minimalist-skill`, `stitch-skill`, `gpt-tasteskill`, `redesign-skill`,
`brutalist-skill`, `impeccable`). Onlar **kapatılmadı** — kompozisyon, hiyerarşi ve
craft bilgileri değerlidir.

Ama çakışma anında sıra kesindir:

| Karar alanı | Yetkili |
| :-- | :-- |
| Renk, palet, hex, kontrast, gölge rengi | **bu skill** |
| Font ailesi, tip ölçeği, Türkçe desteği | **bu skill** §4 |
| Animasyon kuralı ve kütüphane | `3cp-motion-language` (**GSAP yok**, `motion` v12 var) |
| Kompozisyon, ritim, boşluk, craft ilkeleri | diğer skill'ler serbest |

Diğer skill'lerin başına eklenen `⛔ 3CP KAPSAM SINIRI` bloğu bunu tekrarlar. Bir
skill "Inter kullanma, Satoshi seç" diyorsa: oradan alınacak ders **"varsayılana
savrulma, kasıtlı seç"** ilkesidir — font adı değil.

---

## 1. Bağlayıcı palet

Sayfada bu dört renkten başka **hiçbir renk yoktur**.

| Rol | Hex | İsim | Ne işe yarar |
| :-- | :-- | :-- | :-- |
| Zemin | `#FFF8F0` | Floral White | Sayfanın nefesi. Varsayılan zemin. |
| Birincil metin | `#392F5A` | Space Indigo | Tüm gövde metni, başlıklar, koyu bloklar. |
| Birincil accent | `#9DD9D2` | Pearl Aqua | **Yüzey/dolgu/ışık rengi.** Metin değil. |
| İkincil accent | `#BC4B51` | Blushed Brick | **Noktasal dikkat.** Sayfada 2-3 yer. |

### Beşinci renk yasağı

Yeni bir renge ihtiyaç duyduğunda **renk ekleme — türet**:

- **Yüzey kademeleri** → Floral White ve Space Indigo arasında opaklık
  (`#392F5A` @ 4% üzerine Floral White = ince bir ayraç yüzeyi).
- **Kenarlıklar** → `#392F5A` @ 8-14%.
- **Elevation / gölge** → `#392F5A` @ düşük opaklık, renkli gölge; asla saf siyah.
- **Yumuşak vurgu blokları** → `#9DD9D2` @ 10-20% üzerine Floral White.
- **Işıma / glow** → `#9DD9D2` radial gradient, düşük opaklık.
- **Durum renkleri (başarı/hata)** → 3CP landing'de durum rengi **yoktur**. Bir metriğin
  "iyi/kötü" olduğunu renkle değil, metinle söyle. Gerçekten gerekiyorsa Blushed Brick
  tek olumsuz sinyaldir; yeşil eklemek yasaktır.

> **Şeffaflıkla türetilen her ton kontrastını YENİDEN ölçmek zorundadır.** Ham hex'in
> oranı, ekranda görünen kompozit rengin oranı değildir. `scripts/check-contrast.mjs`
> bunun için `--alpha` + `--over` alır.

### Yüzey ve elevation merdiveni

Açık temada derinlik **gölgeyle değil, yüzey farkıyla** kurulur. Koyu temanın cam
numarası (karanlık üzerine ışık sızıntısı) burada çalışmaz — bulanık beyaz üzerine
bulanık beyaz görünmez. `backdrop-filter` yığmak sayfayı bulanık ve ucuz gösterir.

**Kurucu kural: `#FFF8F0` merdivenin TEPESİDİR, tabanı değil.** Kartlar saf Floral
White'a yükselir; sayfa onun altına çekilir. Böylece en parlak yüzey bağlayıcı
zemin rengidir ve derinlik renk icat etmeden kurulur.

| Kademe | Değer | Sonuç | Üstünde `#392F5A` | Kullanım |
| :-- | :-- | :-- | --: | :-- |
| `L0` çukur | indigo @ 6% | `#F3ECE7` | 10.39 | Gömük alan, kod bloğu, input yuvası |
| `L1` sayfa | indigo @ 3% | `#F9F2EB` | 10.96 | **Varsayılan sayfa zemini** |
| `L2` yükselmiş | `#FFF8F0` | `#FFF8F0` | 11.54 | Kart, panel, tablo yüzeyi |
| `L3` yüzen | `#FFF8F0` + güçlü gölge | `#FFF8F0` | 11.54 | Hero kartları, modal, açılır menü |

L1 → L2 arasındaki parlaklık farkı 0.05 — fark edilir ama bağırmaz. İki kademeden
fazla atlama yapma (L0 üstüne doğrudan L3 koyma).

**Kenarlıklar** — gölgeden önce kenarlık gelir:

| Rol | Değer | Sonuç |
| :-- | :-- | :-- |
| Saç teli | indigo @ 8% | `#EFE8E4` |
| Tanımlı | indigo @ 14% | `#E3DCDB` |

**Gölge — çok katmanlı ve renkli, asla saf siyah.** Gölge rengi `#392F5A`'dır
(rgb `57 47 90`), çünkü nötr siyah krem zeminde gri-kirli bir hâle bırakır.

```css
/* L2 — kart */
box-shadow:
  0 1px 2px rgb(57 47 90 / 0.04),
  0 8px 24px -8px rgb(57 47 90 / 0.08);

/* L3 — yüzen hero kartı: ambient + key + aqua ışıma */
box-shadow:
  0 2px 4px rgb(57 47 90 / 0.05),
  0 12px 32px -8px rgb(57 47 90 / 0.10),
  0 40px 80px -32px rgb(57 47 90 / 0.14),
  0 0 64px -24px rgb(157 217 210 / 0.45);
```

Kural: her gölge en az **iki katman** taşır — kısa/sıkı bir "key" ve uzun/yumuşak bir
"ambient". Tek katmanlı gölge yapıştırılmış görünür. Aqua ışıma yalnız **L3**'te ve
sayfada **en fazla bir grupta** kullanılır; her karta glow eklemek accent bütçesini
sessizce tüketir.

**Accent yüzeyler** (vurgu blokları) — üstlerine daima `#392F5A` gelir:

| Türetme | Sonuç | Üstünde `#392F5A` |
| :-- | :-- | --: |
| aqua @ 10% | `#F5F5ED` | 11.09 |
| aqua @ 16% | `#EFF3EB` | 10.83 |
| brick @ 10% | `#F8E7E0` | 10.11 |
| brick @ 16% | `#F4DCD7` | 9.32 |

---

## 2. Doğrulanmış kontrast tablosu

Bu değerler `scripts/check-contrast.mjs --audit` ile hesaplanmıştır. **Yeniden tahmin
etme, bu tabloyu oku.**

| Ön plan | Zemin | Oran | Karar |
| :-- | :-- | --: | :-- |
| `#392F5A` | `#FFF8F0` | **11.54:1** | ✅ AAA — **varsayılan gövde metni** |
| `#BC4B51` | `#FFF8F0` | **4.68:1** | ✅ AA (normal metin) — yalnız vurgu metni |
| `#9DD9D2` | `#FFF8F0` | **1.50:1** | ❌ **ASLA metin veya ince ikon** |
| beyaz | `#BC4B51` | **4.93:1** | ✅ AA — buton olabilir |
| `#392F5A` | `#9DD9D2` | **7.69:1** | ✅ AAA — **aqua butonun doğru kullanımı** |
| beyaz | `#9DD9D2` | **1.58:1** | ❌ **YASAK** |
| `#FFF8F0` | `#392F5A` | **11.54:1** | ✅ AAA — koyu blok üstü metin (tercih edilen) |
| beyaz | `#392F5A` | **12.15:1** | ✅ AAA — koyu blok üstü metin |

Eşikler: normal metin AA 4.5 / AAA 7.0 · büyük metin (≥24px veya ≥18.66px bold)
AA 3.0 / AAA 4.5 · UI sınırı ve grafik 3.0.

**Tabloda olmayan bir çift ürettiysen ölçmek zorundasın:**

```sh
node .claude/skills/3cp-brand-system/scripts/check-contrast.mjs --audit
node .claude/skills/3cp-brand-system/scripts/check-contrast.mjs space-indigo pearl-aqua
node .claude/skills/3cp-brand-system/scripts/check-contrast.mjs space-indigo pearl-aqua --alpha 0.14 --over floral-white
```

Ayrıntı ve türetilmiş ton örnekleri: `references/contrast-table.md`.

---

## 3. Accent disiplini

Bu bölüm paletin en çok ihlal edilen kısmıdır. Kurallar mutlaktır.

### Pearl Aqua `#9DD9D2` — yüzey rengidir, metin rengi DEĞİLDİR

**İzinli:** buton zemini · yumuşak vurgu bloğu zemini · glow/ışıma · altı çizili vurgu
şeridi · grafik/chart dolgusu · ikon **dolgusu** (ince kontur değil) · ayraç şeridi.

**Yasak:** gövde metni · başlık · bağlantı metni · ince ikon konturu · 1px kenarlık
(1.50:1 — görünmez) · beyaz metnin altındaki zemin.

**Kural:** Aqua bir yüzeyse, üstüne gelen **daima `#392F5A`** olur (7.69:1). Aqua yüzey
üstünde beyaz metin **hiçbir koşulda** kullanılmaz.

### Blushed Brick `#BC4B51` — noktasal dikkat rengidir

**Sayfada en fazla 2-3 yerde görünür.** Tipik doğru dağılım: birincil CTA + tek bir
kritik metrik + tek bir vurgu işareti. Bu sayıyı geçtiğin anda hiçbiri dikkat çekmiyor
demektir.

**Dekoratif kullanımı yasaktır** — "bu bölüm biraz boş göründü" diye brick eklenmez.

### Bütçe kuralları

- Aqua + brick birlikte ekranın **~%10'unu geçmez**. Kalan alan Floral White zemin ve
  ondan türetilmiş nötr yüzeylerdir.
- **Bir bölümde ikisi birden birincil vurgu olamaz.** Biri baskın, diğeri destek —
  ya da diğeri o bölümde hiç yok.
- Üst üste iki bölüm aynı accent'i baskın kullanırsa ritim ölür; accent'i bölümler
  arasında dönüşümlü dağıt.

---

## 4. Tipografi

### Aile seçimi

- **Display ve gövde ayrı aileden olmak zorunda.** Aynı ailenin iki ağırlığı "display
  ayrımı" sayılmaz.
- **Ağırlık sayısı 3-4 ile sınırlı.** Beşinci ağırlık eklemek yerine boyut veya renk
  kontrastıyla hiyerarşi kur.
- Ölçek **`clamp()` ile akışkan** kurulur; sabit px kademe listesi yazma.

### ⚠️ Display yüzü AÇIK KARARDIR — Playfair devralınandır, seçilmiş değil

Repo'da bugün `Playfair Display Variable` + `Inter Variable` + `JetBrains Mono Variable`
var (`@fontsource-variable/*`, self-host). **Bunlar eski tasarımın mirasıdır, marka
kararı değildir.** Yeni tasarımda display yüzü sıfırdan karara açıktır.

**Ve bir kısıt var: display yüzü YÜKSEK KONTRASTLI SERİF OLAMAZ.**

Sebep bir zevk meselesi değil, aritmetik: bugün AI üretimi tasarımın en yoğun
kümelenmesi **krem zemin + yüksek kontrastlı serif display + terrakota accent**
üçlüsüdür. 3CP'de bu üçlünün **ikisi zaten bağlayıcı**:

| Tuzağın bileşeni | 3CP'deki durum |
| :-- | :-- |
| Krem zemin | `#FFF8F0` — **kilitli** |
| Terrakota/kil accent | `#BC4B51` — **kilitli** |
| Yüksek kontrastlı serif display | **tek serbest değişken** |

Yani display yüzü serif seçilirse sayfa, hiçbir ek hata yapılmadan, doğrudan o şablona
oturur. Playfair (ve Bodoni/Didot/Instrument Serif ailesi) bu yüzden **kullanılmaz**.
Kaçış yolu tipografidedir: grotesk/sans display, tercihen **genişlik ekseni olan** bir
aile — geniş kurulmuş grotesk krem zeminde sakin ve pahalı okunur, serifin tersi yönde.

Display'i değiştirdiğinde aşağıdaki Türkçe kontrolünü **yeni yüz için baştan yap.**

`Inter`'i gövdede tutmak meşrudur ve savunulabilir: kişilik display'de ve kompozisyonda
taşınır, gövde yüzü yoğun Türkçe metinde okunaklı olmak zorundadır. "Inter kullanma"
diyen skill'lerin asıl dersi **varsayılana savrulmama**dır; kişiliği display taşıyorsa
o ders zaten yerine getirilmiştir.

### Türkçe zorunluluğu — pazarlık konusu değil

Türkçeye özgü `ş ğ ı İ` karakterleri **`latin` alt kümesinde DEĞİL, `latin-ext`
alt kümesindedir** (`ç ö ü` `latin` içindedir). Sonuç: `latin-ext` taşımayan bir font
Türkçe metinde **sessizce** yedek fonta düşer ve başlığın içinde iki farklı font
karışır. Bu, en sık gözden kaçan Türkçe hatasıdır.

**Font seçmeden önce karakter tablosunu doğrula.** Kurulum yolları:

| Ortam | Doğru kullanım |
| :-- | :-- |
| Bu repo (Vite + Fontsource) | `import '@fontsource-variable/<font>'` — paketin `index.css`'i `latin-ext` `@font-face`'ini `unicode-range` ile zaten içerir. Kurmadan önce `node_modules/@fontsource-variable/<font>/files/` altında `*-latin-ext-*.woff2` **var mı** diye bak; yoksa o font Türkçe için uygun değildir. |
| Tek dosya prototip (CDN) | Google Fonts URL'ine `&subset=latin,latin-ext` ekle veya `&text=` kullanma. |
| İleride Next.js'e geçilirse | `next/font` ile `subsets: ["latin", "latin-ext"]` **şart**. |

**Görsel kontrol (her yeni fontta zorunlu):** şu satırı display fontunda render et ve
gözle bak —

```
Pijamalı hasta yağız şoföre çabucak güvendi. — İSTANBUL ışığı · İİ ıı Iı İi
```

Aranan: `İ` (noktalı büyük) ile `I` (noktasız büyük) ayırt edilebiliyor mu, `ı`
(noktasız küçük) ile `i` (noktalı küçük) ayırt edilebiliyor mu, `ğ`'nin breve'i
kırpılmış mı. Bir tanesi bile bozuksa o font kullanılmaz.

**Performans notu:** Türkçe metin `latin-ext` woff2'sini ayrıca indirtir. Yani başlıkta
tek bir `ğ` ikinci bir font dosyası çeker. Kritik başlıkların `font-display: swap` ile
okunabilir kalması önemlidir.

---

## 5. Spacing & grid

- **8px temel ritim.** Tüm boşluklar 8'in katı (4px yalnız ikon/metin gibi optik
  düzeltmelerde).
- **12 kolon grid**, maksimum içerik genişliği geniş ekranda sabitlenir.
- **Bölüm arası boşluk cömert:** geniş ekranda **≥96px**. Sıkışık bölüm aralığı, iyi
  tipografiyi bile ucuz gösterir.
- Bölüm içi dikey ritim: başlık → gövde arası, gövde → aksiyon arası kademeli artar;
  eşit boşluk hiyerarşiyi siler.

---

## 6. Türkçe ses tonu

- **Sade fiil, sade cümle düzeni.** Devrik cümle ve uzun sıfat zinciri yok.
- **Satış dili değil, açıklama dili.** "Devrim yaratan", "benzersiz", "oyunun kurallarını
  değiştiren" gibi ifadeler yasak.
- **Cümle başı büyük harf.** `BAŞLIKLAR TAMAMEN BÜYÜK YAZILMAZ` — Türkçede tümü büyük
  metin `İ/I` ayrımını da bozar.
- Sayı ve ölçü varsa **sayılabilir gerçeği** yaz, pazarlama sıfatı ekleme.

Ayrıntı, örnek cümleler ve yasaklı kelime listesi: `references/tone-of-voice.md`.

---

## 7. Bu palet repo'da nerede yaşar

Renk değerleri bileşenlere **ham hex olarak yazılmaz**. Mimari zaten dört katmanlı:

```
src/styles/tokens.css
  Katman 1  Primitives   ← YENİ PALET BURAYA GİRER (4 renk + türetmeleri)
  Katman 2  Semantic     ← isimler korunur: --color-text-primary, --color-background-default …
  Katman 3  Component    ← --button-primary-bg, --focus-ring-color
  Katman 4  Theme        ← [KAPSAM DIŞI, aşağıya bak]
tailwind.config.js       ← her rengi rgb(var(--x) / <alpha-value>) ile bağlar
```

**Geçiş kararı (onaylandı):** Yalnız **Katman 1 primitives** yeni palete göre yeniden
yazılır. Semantic ve component token *isimleri* korunur, bileşen kodu ve Tailwind
sınıfları dokunulmaz. Bu en düşük riskli göç yoludur.

Renkler `R G B` kanal üçlüsü olarak saklanır (`--x: 57 47 90;`), hex olarak değil —
Tailwind'in `<alpha-value>` sözdizimi bunu gerektirir, yoksa `bg-x/90` çalışmaz.

### ⚠️ Göç mayını: `text-brand-teal`

`tailwind.config.js` içinde `brand-teal` **tek bir primitive'e** bağlıdır
(`--color-background-brand-bold`) ve kod bunu hem zemin hem **metin** olarak kullanır:
`bg-brand-teal` ve `text-brand-teal` aynı değeri okur. Bugün repoda `text-brand-teal`
tek başına **11 dosyada 15 yerde** kullanılıyor (`bg-`/`border-` varyantlarıyla birlikte
13 dosyada 30 kullanım).

Bu primitive naif biçimde Pearl Aqua'ya çevrilirse, o 15 `text-brand-teal` bir anda
**aqua metin** olur → açık zeminde **1.50:1** → paletin tek mutlak yasağı, on beş yerde
birden ihlal edilir. Üstelik sessizce: build kırılmaz, test patlamaz, sadece metin
okunmaz hâle gelir.

**Doğru göç:** zemin ve metin rollerini ayır.

| Eski kullanım | Yeni bağlanacağı yer |
| :-- | :-- |
| `bg-brand-teal` (buton/yüzey zemini) | Pearl Aqua — üstüne `#392F5A` |
| `text-brand-teal` (ikon, vurgu metni) | **Space Indigo**, vurgu gerekiyorsa Blushed Brick |
| `border-brand-teal` | `#392F5A` @ 14% veya Blushed Brick |

Göçe başlamadan önce `rg "text-brand-teal|border-brand-teal" src/` çalıştır ve her
kullanım yerinin **rolünü** (zemin mi, mürekkep mi) tek tek karara bağla. Tek bir
arama-değiştirme ile geçilmez.

### Dark tema: kapsam dışı

Bağlayıcı palet **yalnız light** için tanımlıdır ve kontrast tablosu light zemine
göre hesaplanmıştır. **Dark karşılıkları TÜRETME** — bu, "yeni renk icat etme"
yasağının ihlalidir. Repo'da devralınan bir dark tema (`:root[data-theme='dark']`,
navy skalası) vardır; redesign kapsamına girmez, dokunulmaz. Kullanıcı dark tema
isterse önce renk kararı alınmalıdır: dur ve sor.

---

## 8. Kırmızı bayraklar — gördüğün an dur

| Belirti | Gerçek |
| :-- | :-- |
| "Buraya yumuşak bir gri lazım" | Gri yok. `#392F5A` @ düşük opaklık kullan. |
| "Aqua başlık şık durur" | 1.50:1. Okunmuyor. Aqua metin olmaz. |
| "Aqua butonun üstüne beyaz yazayım" | 1.58:1. Yasak. Üstüne `#392F5A` gelir. |
| "Bölüm boş, bir brick vurgu ekleyeyim" | Brick dekoratif değildir. Boşluk kusur değil. |
| "Başarı için yeşil bir rozet" | Durum rengi yok. Metinle söyle. |
| "Başlığı TAMAMEN BÜYÜK yazayım, güçlü durur" | Yasak; Türkçede `İ/I` ayrımını da bozar. |
| "Bu font güzel, Türkçe destekler herhalde" | Herhalde yok. `latin-ext` dosyasını gözünle gör. |
| "Kontrast yeterli görünüyor" | Görünmek ölçmek değildir. Script'i çalıştır. |
| "Dark tema için aqua'yı biraz koyulaştırırım" | Dark kapsam dışı. Renk türetme, sor. |

---

## Referanslar

- `references/contrast-table.md` — genişletilmiş kontrast matrisi, türetilmiş ton
  örnekleri, hangi kombinasyonun hangi bileşende kullanılacağı.
- `references/tone-of-voice.md` — Türkçe ses tonu, yasaklı kelimeler, öncesi/sonrası
  cümle örnekleri, placeholder metin yazma kuralları.
- `scripts/check-contrast.mjs` — deterministik kontrast hesabı (`--audit`, `--alpha`,
  `--over`, `--large`).

**İlgili skill'ler:** hareket kararları için `3cp-motion-language`, teslim formatı için
`3cp-prototype-standard`, çıktının doğrulanması için `3cp-visual-verify`.
