# 3CP — doğrulama komutları

`SKILL.md` §3'teki kontrol listesinin çalıştırılabilir hâli. Her blok
`mcp__chrome-devtools__evaluate_script` içine `function` alanı olarak yapıştırılır.

Sayfa açıldıktan sonra sırayla çalıştır. Her kontrolün **kanıt** ürettiğini unutma —
çıktı boşsa geçti, doluysa bulgu var.

---

## ⚠️ 0. Önce bunu oku: `fullPage` screenshot hayalet hata üretir

`take_screenshot { fullPage: true }` Chrome'un `captureBeyondViewport` yolunu kullanır
ve **IntersectionObserver'ı tetiklemez.** Scroll ile beliren (`reveal`, `fade-in`,
`is-in` deseni) tüm içerik o screenshot'ta **boş görünür**.

Bu gerçek bir hata değildir — ölçüm artefaktıdır. Fark etmezsen var olmayan bir
"içerik kaybolmuş" hatasını kovalarsın.

**Her screenshot'tan ve her görünürlük kontrolünden önce sayfayı kademeli kaydır:**

```js
async () => {
  const adim = innerHeight * 0.8;
  for (let y = 0; y < document.body.scrollHeight; y += adim) {
    window.scrollTo(0, y);
    await new Promise(r => setTimeout(r, 250));
  }
  window.scrollTo(0, 0);
  await new Promise(r => setTimeout(r, 400));
  const reveal = document.querySelectorAll('[class*="reveal"], [class*="fade"], [data-reveal]');
  const gorunur = [...reveal].filter(el => parseFloat(getComputedStyle(el).opacity) > 0.05).length;
  return { toplam: reveal.length, gorunur, hepsiGorundu: gorunur === reveal.length };
}
```

`hepsiGorundu: false` ise **gerçek** bir görünürlük hatası vardır — §5'e git.
`true` ise ekran boş görünüyorsa suç screenshot yöntemindedir, sayfada değil.

---

## 1. Aqua metin/kontur ihlali

Lighthouse'un `color-contrast` denetimi bazı durumları (SVG konturu, çok büyük metin)
kaçırır. Bu kontrol paletin **tek mutlak yasağını** doğrudan arar.

```js
() => {
  const yakin = (str, t) => {
    const m = String(str).match(/\d+/g);
    return !!m && Math.abs(m[0]-t[0])<6 && Math.abs(m[1]-t[1])<6 && Math.abs(m[2]-t[2])<6;
  };
  const AQUA = [157, 217, 210];
  const ihlal = [];
  for (const el of document.querySelectorAll('*')) {
    const dogrudanMetin = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    const s = getComputedStyle(el);
    if (dogrudanMetin && yakin(s.color, AQUA)) {
      ihlal.push({ tip: 'metin', etiket: el.tagName, metin: el.textContent.trim().slice(0, 50) });
    }
  }
  for (const el of document.querySelectorAll('svg *')) {
    const s = getComputedStyle(el);
    if (yakin(s.stroke, AQUA)) ihlal.push({ tip: 'svg-kontur', etiket: el.tagName });
    if (yakin(s.borderColor, AQUA)) ihlal.push({ tip: 'kenarlik', etiket: el.tagName });
  }
  return { ihlalSayisi: ihlal.length, ihlal: ihlal.slice(0, 20) };
}
```

**Beklenen:** `ihlalSayisi: 0`. Sıfır değilse `3cp-brand-system` §3 ihlal edilmiştir —
aqua yüzeye çevrilir, metin `#392F5A` olur.

---

## 2. Türkçe karakter render'ı

### 2a. Güçlü sinyal — latin-ext dosyası indirildi mi?

`mcp__chrome-devtools__list_network_requests` çağır ve yanıtta `latin-ext` ara.

Sayfada Türkçe metin (`ş ğ ı İ`) varken **hiçbir `*latin-ext*.woff2` isteği yoksa**,
o glifler yedek fonta düşmüştür. Bu, başlıkta iki farklı fontun karışması demektir.

### 2b. Ölçüm heuristiği

```js
() => {
  const olc = (metin, font) => {
    const c = document.createElement('canvas').getContext('2d');
    c.font = font;
    return c.measureText(metin).width;
  };
  const basliklar = [...document.querySelectorAll('h1, h2')];
  return basliklar.slice(0, 3).map((h) => {
    const fam = getComputedStyle(h).fontFamily;
    const boyut = getComputedStyle(h).fontSize;
    const font = `${boyut} ${fam}`;
    const yedek = `${boyut} serif`;
    const d = {
      etiket: h.tagName,
      aile: fam.slice(0, 60),
      latin_hedef: +olc('OOOO', font).toFixed(1),
      latin_yedek: +olc('OOOO', yedek).toFixed(1),
      ext_hedef: +olc('ğğğğ', font).toFixed(1),
      ext_yedek: +olc('ğğğğ', yedek).toFixed(1),
    };
    // latin hedef fonta düşüyor ama latin-ext yedeğe eşitse → ğ yedek fonttan geliyor
    d.supheli = Math.abs(d.latin_hedef - d.latin_yedek) > 0.5
             && Math.abs(d.ext_hedef - d.ext_yedek) < 0.5;
    return d;
  });
}
```

`supheli: true` → o başlıkta `ğ` yedek fonttan geliyor olabilir.

### 2c. Gözle onay — zorunlu

Test dizesini sayfada bir başlık fontunda render et ve **screenshot'a bak**:

```
Pijamalı hasta yağız şoföre çabucak güvendi. — İSTANBUL ışığı · İİ ıı Iı İi
```

Aranan: `İ` ile `I` ayırt edilebiliyor mu · `ı` ile `i` ayırt edilebiliyor mu ·
`ğ`'nin breve'i kırpılmış mı · `ş`/`ç` kuyrukları satır altına taşıp kesiliyor mu.
Otomatik kontrol bu dördünü yakalayamaz; gözle bakmak zorunludur.

---

## 3. 375px yatay taşma

Önce `mcp__chrome-devtools__resize_page { width: 375, height: 812 }`.

```js
() => {
  const de = document.documentElement;
  const tasma = de.scrollWidth - de.clientWidth;
  const suclular = [];
  if (tasma > 0) {
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      if (r.right > de.clientWidth + 1 || r.left < -1) {
        suclular.push({
          etiket: el.tagName,
          sinif: String(el.className || '').slice(0, 60),
          sol: Math.round(r.left),
          sag: Math.round(r.right),
          genislik: Math.round(r.width),
        });
      }
    }
  }
  return { tasmaPx: tasma, suclular: suclular.slice(0, 15) };
}
```

**Beklenen:** `tasmaPx: 0`. Sıfır tolerans — 1px yatay scroll bile mobilde
sayfayı sağa sola oynatır.

Sık nedenler: sabit `width` verilmiş görsel/kart · `min-width` taşıyan grid öğesi ·
uzun kesintisiz metin (`overflow-wrap: anywhere` gerekir) · negatif margin'li
dekoratif katman (`overflow-x: clip` ile kapsanmalı).

---

## 4. Klavye odağı

Önce odaklanabilir öğe sayısını al:

```js
() => document.querySelectorAll(
  'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
).length
```

Sonra döngü: `mcp__chrome-devtools__press_key { key: "Tab" }` → aşağıdaki script →
tekrarla. İlk `Tab` **skip-link**'i odaklamalı.

```js
() => {
  const el = document.activeElement;
  if (!el || el === document.body) return { uyari: 'odak body üzerinde — odak kayboldu' };
  const s = getComputedStyle(el);
  const r = el.getBoundingClientRect();
  const halkaVar = s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0;
  const golgeVar = s.boxShadow !== 'none';
  return {
    etiket: el.tagName,
    metin: (el.innerText || el.value || el.getAttribute('aria-label') || '').trim().slice(0, 40),
    outline: `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor}`,
    boxShadow: s.boxShadow.slice(0, 70),
    gorunurHalka: halkaVar || golgeVar,
    ekranda: r.top >= 0 && r.bottom <= innerHeight && r.width > 0,
    dokunmaHedefi: `${Math.round(r.width)}x${Math.round(r.height)}`,
  };
}
```

**Beklenen her adımda:** `gorunurHalka: true` · `ekranda: true` ·
`dokunmaHedefi` her iki boyutta ≥ 44 (ya da tıklanabilir alan padding ile büyütülmüş).

`gorunurHalka: false` görürsen o öğede `outline: none` yazılmış ve yerine bir şey
konmamıştır.

---

## 5. prefers-reduced-motion

`mcp__chrome-reduced-motion__new_page` ile **aynı URL'i** aç. Önce bayrağın gerçekten
etkin olduğunu doğrula:

```js
() => matchMedia('(prefers-reduced-motion: reduce)').matches   // true olmalı
```

Sonra "sonsuza kadar görünmez kalmış" öğeleri ara:

```js
() => {
  const kayip = [];
  for (const el of document.querySelectorAll('main *, section *')) {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (r.height < 8 || s.display === 'none' || s.visibility === 'hidden') continue;
    const op = parseFloat(s.opacity);
    if (op < 0.05) {
      kayip.push({ neden: 'opacity~0', etiket: el.tagName, sinif: String(el.className || '').slice(0, 50) });
      continue;
    }
    const m = s.transform.match(/matrix.*\(([^)]+)\)/);
    if (m) {
      const p = m[1].split(',').map(Number);
      const [tx, ty] = p.length === 6 ? [p[4], p[5]] : [p[12] ?? 0, p[13] ?? 0];
      if (Math.abs(tx) > 60 || Math.abs(ty) > 60) {
        kayip.push({ neden: `translate(${Math.round(tx)},${Math.round(ty)}) — dinlenme hâline dönmemiş`,
                     etiket: el.tagName, sinif: String(el.className || '').slice(0, 50) });
      }
    }
  }
  return { bulgu: kayip.length, kayip: kayip.slice(0, 20) };
}
```

**Beklenen:** `bulgu: 0`.

Son adım — **screenshot karşılaştırması.** Aynı `fullPage` screenshot'ı iki tarayıcıda
da al ve yan yana koy. Reduced-motion hâlinde eksik blok, boş alan veya yarım kesilmiş
marquee olmamalı. `3cp-motion-language` §6'daki iki tuzak tam olarak burada yakalanır.

---

## 6. Accent bütçesi

Ölçmek istediğin ekran konumuna scroll ettikten sonra çalıştır (viewport bazlı ölçer).

Öğe alanlarını toplamak **işe yaramaz** — iç içe öğeler aynı pikseli defalarca sayar
ve toplam %160'a çıkar. Bunun yerine ızgara örneklemesi yapılır: her noktada
*görünen* renk okunur, böylece yüzdeler ~%100'e toplar.

```js
() => {
  const ADIM = 24;
  const etkinZemin = (el) => {
    let d = el;
    while (d && d !== document.documentElement) {
      const c = getComputedStyle(d).backgroundColor;
      const m = c.match(/[\d.]+/g);
      if (m && (m[3] === undefined || Number(m[3]) > 0.5)) return [Number(m[0]), Number(m[1]), Number(m[2])];
      d = d.parentElement;
    }
    return null;
  };
  const yakin = (rgb, t, tol = 14) =>
    rgb && Math.abs(rgb[0]-t[0]) < tol && Math.abs(rgb[1]-t[1]) < tol && Math.abs(rgb[2]-t[2]) < tol;

  const HEDEF = { aqua: [157, 217, 210], brick: [188, 75, 81] };
  const sayac = { aqua: 0, brick: 0, toplam: 0 };
  const dagilim = new Map();

  for (let x = ADIM / 2; x < innerWidth; x += ADIM) {
    for (let y = ADIM / 2; y < innerHeight; y += ADIM) {
      const el = document.elementFromPoint(x, y);
      if (!el) continue;
      const rgb = etkinZemin(el);
      sayac.toplam++;
      const anahtar = rgb ? `rgb(${rgb.join(', ')})` : 'yok';
      dagilim.set(anahtar, (dagilim.get(anahtar) || 0) + 1);
      if (yakin(rgb, HEDEF.aqua)) sayac.aqua++;
      else if (yakin(rgb, HEDEF.brick)) sayac.brick++;
    }
  }
  const pct = (n) => +(100 * n / sayac.toplam).toFixed(1);
  return {
    ornekSayisi: sayac.toplam,
    aquaYuzde: pct(sayac.aqua),
    brickYuzde: pct(sayac.brick),
    accentToplamYuzde: pct(sayac.aqua + sayac.brick),
    enSikRenkler: [...dagilim.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6)
      .map(([renk, n]) => ({ renk, yuzde: pct(n) })),
  };
}
```

**Yorumlama:**
- `accentToplamYuzde` **> 10** ise accent bütçesi aşılmıştır.
- `enSikRenkler` listesi **beşinci renk denetimidir**: listede paletten ve ondan
  türetilmiş tonlardan başka bir renk çıkıyorsa `3cp-brand-system` §1 ihlal
  edilmiştir. Bu, en hızlı "palet dışına çıkıldı mı?" testidir.
- Brick'in kaç **noktada** göründüğünü gözle say (screenshot'tan): 2-3'ü geçiyorsa
  noktasal dikkat rengi dekoratifleşmiştir — bir tanesini kaldır.

Bu ölçüm tek bir viewport içindir. Sayfayı 3-4 farklı scroll konumunda örnekle;
accent bütçesi sayfa genelinde tutmalıdır.

---

## 7. Bölüm boşluğu tutarlılığı

Dikey nefes çoğu kod tabanında `<section>`'ın kendisinde değil **iç sarmalayıcıda**
durur — bu yüzden yalnız section'ın padding'ine bakmak her yerde `0px` döndürür ve
hiçbir şey söylemez. Aşağıdaki sürüm 3 seviye aşağı inip gerçek değeri bulur ve
bölüm **sınırlarındaki toplam nefesi** raporlar.

```js
() => {
  const etkinPadding = (el) => {
    let ust = 0, alt = 0, dugum = el, seviye = 0;
    while (dugum && seviye < 3) {
      const s = getComputedStyle(dugum);
      ust = Math.max(ust, parseFloat(s.paddingTop) || 0);
      alt = Math.max(alt, parseFloat(s.paddingBottom) || 0);
      const cocuklar = [...dugum.children].filter((c) => c.getBoundingClientRect().height > 0);
      dugum = cocuklar.length === 1 ? cocuklar[0] : null;
      seviye++;
    }
    return { ust, alt };
  };
  const satirlar = [...document.querySelectorAll('section')].map((el, i) => {
    const p = etkinPadding(el);
    return {
      sira: i,
      kimlik: el.id || String(el.className || '').slice(0, 34),
      icUst: p.ust,
      icAlt: p.alt,
      yukseklik: Math.round(el.getBoundingClientRect().height),
    };
  });
  const sinirlar = satirlar.slice(0, -1).map((s, i) => ({
    sinir: `${s.kimlik} → ${satirlar[i + 1].kimlik}`,
    toplamNefes: s.icAlt + satirlar[i + 1].icUst,
  }));
  const degerler = sinirlar.map((b) => b.toplamNefes);
  return {
    bolumler: satirlar,
    sinirlar,
    ozet: {
      enAz: Math.min(...degerler),
      enCok: Math.max(...degerler),
      farkliDegerSayisi: new Set(degerler).size,
    },
  };
}
```

**Beklenen:** `farkliDegerSayisi` küçük olmalı (1-2). Ritmin kasıtlı olarak iki
kademesi olabilir (normal bölüm / kapanış bölümü), ama üç ve üzeri farklı değer
genelde kasıt değil kazadır.

Geniş ekranda `toplamNefes` **≥192** olmalı (iki taraftan ≥96px —
`3cp-brand-system` §5). Bu script'i **hem 1440px hem 375px**'te çalıştır; mobilde
değerin küçülmesi normaldir, masaüstünde küçük kalması değildir.

Beklenmeyen bir değer gördüğünde ve bu **kasıtlı bir tasarım kararı değilse**, bu bir
cascade hatasıdır — `3cp-prototype-standard` §5'teki özgüllük çakışması. Sınıf
sırasına değil, CSS'teki yazım sırasına bak.

---

## 8. Toplu erişilebilirlik denetimi

```
mcp__chrome-devtools__lighthouse_audit { mode: "navigation", device: "desktop" }
mcp__chrome-devtools__lighthouse_audit { mode: "navigation", device: "mobile" }
```

Bakılacak denetimler: `color-contrast` · `heading-order` · `link-name` ·
`button-name` · `image-alt` · `html-has-lang` (`lang="tr"` olmalı) · `tap-targets`
(mobile).

Kod düzeyinde ayrıca `web-design-guidelines` skill'ini çağır — o, Vercel'in Web
Interface Guidelines kurallarını dosya üzerinde denetler; Lighthouse'un çalışma
zamanında göremediği şeyleri yakalar.
