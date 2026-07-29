---
name: 3cp-motion-language
description: 3CP'nin bağlayıcı hareket kuralları — izinli CSS özellikleri, süre bantları, easing eğrileri, stagger aralıkları, parallax derinlik kuralı ve zorunlu prefers-reduced-motion davranışı. 3CP için animasyon, geçiş, transition, hover efekti, scroll efekti, parallax, giriş/çıkış koreografisi, marquee, ticker, sayaç veya "premium hissettir / canlansın / hareketlensin" içeren her görevde MUTLAKA kullanılmalı — kullanıcı "animasyon" kelimesini hiç kullanmasa bile. motion/react, framer-motion, CSS keyframes, transition, transform, scroll-timeline veya IntersectionObserver'a dokunan her görevde tetiklen.
---

# 3CP Hareket Dili

"Premium hareket" bir his değil, ölçülebilir bir kural setidir. Bu belge o hissi
sayıya çevirir.

**Temel ilke:** Hareket içeriğe hizmet eder. Kendine dikkat çeken animasyon
başarısızdır — kullanıcı "ne güzel animasyon" diyorsa, animasyon yanlış yerdedir.

---

## 1. İzinli özellikler

**Yalnız `transform` ve `opacity` animasyonlanır.** Bu ikisi compositor'da çalışır;
layout ve paint tetiklemez.

**Yasak (layout thrashing):** `width`, `height`, `top`, `left`, `right`, `bottom`,
`margin`, `padding`, `border-width`, `font-size`.

**Statik kullan, animasyonlama:** `filter`, `backdrop-filter`, `box-shadow`,
`clip-path`, `background-position`. Gölge "büyüsün" isteniyorsa iki katmanlı gölgeyi
`opacity` ile çaprazla, `box-shadow` değerini değiştirme.

Boyut değişmesi gerekiyorsa `scale` kullan; konum değişmesi gerekiyorsa `translate`
kullan. Layout gerçekten değişmek zorundaysa (accordion açılması gibi) `grid-template-rows: 0fr → 1fr`
tek istisnadır ve bilinçli seçilir.

---

## 2. Süre bantları

| Bant | Süre | Nerede |
| :-- | :-- | :-- |
| Basma geri bildirimi | 100-150ms | Buton press, aktif durum |
| Mikro etkileşim | **150-250ms** | Hover, focus, ikon dönüşü, renk geçişi |
| Bölüm girişi | **400-700ms** | Scroll ile beliren blok, kart açılışı |
| Ambient / parallax | sürekli | Arka plan sürüklenmesi, marquee |

Repo token'ları (`src/styles/tokens.css`) bu bantlarla hizalıdır:
`--motion-duration-instant: 120ms` · `fast: 150ms` · `medium: 300ms` · `slow: 500ms`.
Tailwind'de `duration-fast` / `duration-medium` / `duration-slow` olarak açıktır.
**Yeni sabit süre yazma — token kullan.**

700ms'yi aşan bir giriş animasyonu kullanıcıyı bekletiyordur. 150ms'nin altındaki bir
bölüm girişi hiç görülmemiştir; ikisi de israftır.

---

## 3. Easing

Doğal hareket **hızlı çıkar, yavaş oturur**. `ease` ve `ease-in-out` yavaş başlar —
etkileşim geç cevap veriyormuş gibi hissettirir. Kullanma.

| Eğri | Değer | Nerede |
| :-- | :-- | :-- |
| Standart | `cubic-bezier(0.25, 1, 0.5, 1)` | Varsayılan (`--motion-ease-out-quart`) |
| Keskin | `cubic-bezier(0.22, 1, 0.36, 1)` | Kart/panel girişi (`--motion-ease-out-quint`) |
| Dramatik | `cubic-bezier(0.16, 1, 0.3, 1)` | Büyük bölüm girişi (`--motion-ease-out-expo`) |
| `linear` | — | **Yalnız sonsuz döngüler** (marquee, ticker, LED bandı) |

`linear`'ı başka hiçbir yerde kullanma; sonu olan bir hareket linear ise robot gibi durur.

### Spring mi, tween mi?

Repo'nun spring sözlüğü `src/lib/motion.ts` içindedir: `SPRING_UI`,
`SPRING_DRAWER`, `SPRING_ENTRANCE`, `SPRING_MOMENTUM`. **Yeni spring tanımlama —
oradan seç.**

Kural: **overshoot momentumla hak edilir.** Parmağın fırlattığı şey sekebilir
(`SPRING_MOMENTUM`, bounce 0.15). Sadece belirmiş bir panel sekmemelidir
(`SPRING_ENTRANCE`, bounce 0). "Canlı dursun diye" bounce eklemek, hareketin
içerikten çok kendine dikkat çekmeye başladığı andır.

Scroll'la sürülen ve bitiş karesi tam oturmak zorunda olan her şeyde spring değil,
tween kullan (`EASE_OUT_QUART`, `EASE_OUT_QUINT`).

---

## 4. Stagger

- Sıralı giriş aralığı: **60-100ms**. Altı fark edilmez, üstü yavaş hissettirir.
- **İkiden fazla iç içe stagger katmanı kurma.** (Bölüm → kartlar = 2 katman. Bölüm →
  kart → kart içi satır = 3 katman, yasak.)
- Bir listede 8'den fazla öğe varsa stagger'ı ilk 6 öğeyle sınırla; kalanı aynı anda
  gelsin. Yoksa son öğe yarım saniye geç kalır.

---

## 5. Parallax

- **En uzak katman en yavaş, en yakın katman en hızlı.** Ters kurulum beyni rahatsız
  eder.
- Katmanlar arası hız farkı **belirgin ama abartısız** olmalı: 2-3 katman yeter,
  aralarındaki oran ~1.5-2 kat.
- **Hareket mesafesi ekran yüksekliğinin küçük bir oranıyla sınırlı** — bir katman
  scroll boyunca viewport yüksekliğinin %10-15'inden fazla kaymamalı. Fazlası
  "kayıyor" değil "kopuyor" gibi görünür.
- Metin katmanı parallax'a **katılmaz**. Okunan şey yerinde durur.

---

## 6. prefers-reduced-motion — zorunlu

**Kural: her animasyonun bitmiş hâli varsayılan olmalı; animasyon onun üzerine
katmanlanmalı.** Reduced-motion açıkken sayfa **eksiksiz ve statik** görünmeli;
boş, görünmez veya kırık değil.

### Repo'da iki ayrı mekanizma var — ikisini de bil

**(a) CSS tarafı — otomatik.** `src/index.css` içinde global bir blok var:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

Bu, CSS keyframe ve transition'ları etkisizleştirir. **Ama iki tuzağı vardır:**

1. **Görünmez kalma tuzağı.** Bir öğe CSS'te `opacity: 0` ile başlıyor ve görünürlüğü
   JS'in eklediği bir sınıfa bağlıysa, yukarıdaki blok onu görünür yapmaz — öğe
   reduced-motion'da **kalıcı olarak kaybolur**. Çözüm: dinlenme hâli (`opacity: 1`)
   varsayılan olsun, animasyon onu geçici olarak 0'a çekip geri getirsin; ya da
   `@media (prefers-reduced-motion: reduce)` içinde açıkça `opacity: 1` yaz.
2. **Sonsuz döngü tuzağı.** `animation-iteration-count: 1` marquee'yi ilk karesinde
   dondurur. O ilk kare **tek başına anlamlı ve tam** olmalı — yarım kesilmiş logo
   şeridi bırakma.

**(b) JS tarafı — otomatik DEĞİL.** Yukarıdaki CSS bloğu `motion/react`
animasyonlarına **dokunmaz**. JS ile animasyon yazıyorsan `src/hooks.ts` içindeki
hook'u kullanmak zorundasın:

```ts
import { usePrefersReducedMotion } from '../hooks';

const reduced = usePrefersReducedMotion();
// reduced ise: initial'ı bitmiş hâle eşitle, transition'ı kaldır
<motion.div
  initial={reduced ? false : { opacity: 0, y: 24 }}
  animate={{ opacity: 1, y: 0 }}
  transition={reduced ? { duration: 0 } : SPRING_ENTRANCE}
/>
```

Bu hook tercihi **ilk render'da** okur (effect'te değil) — çünkü mount koreografisi
effect'ler çalışmadan önce başlar; sonradan okuyan bir hook, tam da istemeyen
kullanıcıya animasyonu bir kez oynatırdı.

**Doğrulama:** `3cp-visual-verify` skill'i `chrome-reduced-motion` MCP sunucusuyla
bunu gerçekten test eder. "Yazdım, herhalde çalışıyor" kabul edilmez.

---

## 7. Scroll ile sürülen animasyon

CSS `animation-timeline` / `scroll()` / `view()` kullanılacaksa **`@supports` ile
progressive enhancement zorunludur** — tarayıcı desteği henüz evrensel değil.

```css
/* Taban: statik, eksiksiz görünür */
.reveal { opacity: 1; transform: none; }

@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .reveal {
      animation: reveal linear both;
      animation-timeline: view();
      animation-range: entry 10% cover 35%;
    }
  }
}
```

Desteklemeyen tarayıcıda sayfa **eksiksiz** görünmeli — efekt yoksa içerik de yok
olmamalı. Aynı kural `IntersectionObserver` tabanlı reveal'lar için de geçerlidir:
JS çalışmazsa içerik görünür kalmalı.

---

## 8. Yasaklar

- Otomatik oynayan agresif efektler (sayfa yüklenir yüklenmez patlayan koreografi).
- İmleci takip eden abartılı ışık/spotlight efektleri.
- **Kullanıcı okumaya çalışırken hareket eden metin.** Metin bloğu belirir, sonra
  durur — sürekli hareket etmez.
- **3'ten fazla eşzamanlı ambient animasyon.** Aynı ekranda dönen gradient + kayan
  marquee + nabız atan glow + parallax = dördü fazla.
- Hover'da 8px'ten fazla sıçrayan kartlar. 2-4px yeter.
- Sonsuz döngüde `scale` nabzı (dikkat çalar, bilgi taşımaz).

---

## 9. Test kuralı — silme testi

> **Bir animasyonu kaldırdığında sayfa anlamından bir şey kaybetmiyorsa, o animasyon
> gereksizdir. Kaldır.**

Her animasyon için tek soru: *bu hareket hangi bilgiyi taşıyor?*

Meşru cevaplar: nereden geldiğini gösteriyor (uzamsal süreklilik) · neyin
değiştiğini işaretliyor · sıralamayı öğretiyor · beklemeyi tolere edilebilir kılıyor ·
etkileşimin algılandığını doğruluyor.

"Daha canlı duruyor" meşru bir cevap **değildir**.

---

## 10. Kırmızı bayraklar

| Belirti | Gerçek |
| :-- | :-- |
| `height`/`width` animasyonu yazdım | Layout thrash. `scale` veya `grid-template-rows` kullan. |
| Yeni bir `cubic-bezier` uydurdum | Token'da dördü var. Birini seç. |
| Yeni bir spring tanımladım | `src/lib/motion.ts`'te dördü var. Birini seç. |
| Giriş animasyonuna bounce ekledim | Overshoot momentumla hak edilir. Giriş sekmez. |
| `transition: all` yazdım | Odak halkasını da geçiş yapar; ne değiştiğini adlandır. |
| Reduced-motion'ı CSS hallediyor | JS animasyonlarını **hallettirmez**. Hook'u kullan. |
| Öğe `opacity: 0` ile başlıyor | Reduced-motion'da kaybolabilir. Dinlenme hâli varsayılan olsun. |
| `animation-timeline` yazdım, `@supports` yok | Desteklemeyen tarayıcıda içerik kaybolur. |
| Ekranda 4 ambient animasyon var | Üçü sınır. Birini sil. |

---

**İlgili skill'ler:** renk ve tipografi için `3cp-brand-system`, teslim formatı için
`3cp-prototype-standard`, reduced-motion'ın gerçekten test edilmesi için
`3cp-visual-verify`.
