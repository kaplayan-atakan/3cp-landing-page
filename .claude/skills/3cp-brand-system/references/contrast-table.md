# 3CP — genişletilmiş kontrast matrisi

Bu dosyadaki her oran `scripts/check-contrast.mjs` ile hesaplanmıştır. Elle
düzenleme; bir değer değişecekse script'i çalıştır ve çıktısını yapıştır.

Eşikler: normal metin **AA 4.5** / **AAA 7.0** · büyük metin (≥24px veya ≥18.66px bold)
**AA 3.0** / **AAA 4.5** · UI bileşeni sınırı, ikon, odak halkası **3.0**.

---

## 1. Saf palet kombinasyonları

| Ön plan | Zemin | Oran | Normal metin | Büyük metin | UI/sınır |
| :-- | :-- | --: | :-- | :-- | :-- |
| `#392F5A` Space Indigo | `#FFF8F0` Floral White | 11.54 | ✅ AAA | ✅ AAA | ✅ |
| `#BC4B51` Blushed Brick | `#FFF8F0` | 4.68 | ✅ AA | ✅ AAA | ✅ |
| `#9DD9D2` Pearl Aqua | `#FFF8F0` | 1.50 | ❌ | ❌ | ❌ |
| beyaz | `#BC4B51` | 4.93 | ✅ AA | ✅ AAA | ✅ |
| `#FFF8F0` | `#BC4B51` | 4.68 | ✅ AA | ✅ AAA | ✅ |
| `#392F5A` | `#9DD9D2` | 7.69 | ✅ AAA | ✅ AAA | ✅ |
| beyaz | `#9DD9D2` | 1.58 | ❌ | ❌ | ❌ |
| `#FFF8F0` | `#392F5A` | 11.54 | ✅ AAA | ✅ AAA | ✅ |
| beyaz | `#392F5A` | 12.15 | ✅ AAA | ✅ AAA | ✅ |
| `#9DD9D2` | `#392F5A` | 7.69 | ✅ AAA | ✅ AAA | ✅ |
| `#BC4B51` | `#392F5A` | 2.47 | ❌ | ❌ | ❌ |

**Dikkat — son satır:** koyu indigo blok üstünde brick metin **2.47:1**. Koyu bölümlerde
brick'i metin olarak kullanma; orada vurgu rolünü **aqua** üstlenir (7.69:1).

---

## 2. Türetilmiş tonlar (opaklıkla)

Hepsi `#FFF8F0` Floral White üzerine kompozitlenmiştir. "Üstündeki metin" sütunu,
o yüzeyin üzerine `#392F5A` geldiğindeki orandır.

| Türetme | Kompozit sonuç | Üstünde `#392F5A` | Kullanım |
| :-- | :-- | --: | :-- |
| `#392F5A` @ 4% | `#F7F0EA` | 10.77 ✅ AAA | En ince yüzey kademesi, zebra satır |
| `#392F5A` @ 8% | `#EFE8E4` | 10.03 ✅ AAA | İnce kenarlık, ayraç çizgisi |
| `#392F5A` @ 14% | `#E3DCDB` | 8.98 ✅ AAA | Belirgin kenarlık, input çerçevesi |
| `#9DD9D2` @ 10% | `#F5F5ED` | 11.09 ✅ AAA | Çok yumuşak aqua vurgu bloğu |
| `#9DD9D2` @ 20% | `#EBF2EA` | 10.65 ✅ AAA | Yumuşak aqua vurgu bloğu, alıntı kutusu |
| `#BC4B51` @ 10% | `#F8E7E0` | 10.11 ✅ AAA | Yumuşak brick uyarı/vurgu bloğu |

### ⚠️ Tuzak: tint blok üstünde aynı rengin metni

`#BC4B51` metin, `#BC4B51` @ 10% blok üstünde → **4.10:1** → ❌ normal metin için
BAŞARISIZ (yalnız ≥24px büyük metin veya UI sınırı için geçerli).

Sezgi "aynı renk ailesi uyumlu olur" der; ölçüm aksini söyler. **Tint bloğun üstüne
her zaman `#392F5A` gelir.** Blok rengiyle aynı aileden metin yazma.

---

## 3. Bileşen bazlı doğru eşleşmeler

| Bileşen | Zemin | Metin/ikon | Oran | Not |
| :-- | :-- | :-- | --: | :-- |
| Gövde metni | `#FFF8F0` | `#392F5A` | 11.54 | Varsayılan |
| İkincil metin | `#FFF8F0` | `#392F5A` @ 72% | 5.01 | ✅ AA — **opaklık tabanı budur** |
| Birincil CTA | `#BC4B51` | `#FFF8F0` | 4.68 | Tek birincil CTA |
| İkincil CTA | `#9DD9D2` | `#392F5A` | 7.69 | Aqua butonun **tek** doğru hâli |
| Üçüncül / ghost | şeffaf | `#392F5A` | 11.54 | Kenarlık `#392F5A` @ 14% |
| Koyu bölüm | `#392F5A` | `#FFF8F0` | 11.54 | Vurgu: aqua (7.69) |
| Odak halkası | `#FFF8F0` | `#BC4B51` | 4.68 | UI eşiği 3.0 — rahat geçer |
| Odak halkası (koyu blokta) | `#392F5A` | `#9DD9D2` | 7.69 | Brick koyu blokta görünmez (2.47) |
| Kart yüzeyi | `#392F5A` @ 4% | `#392F5A` | 10.77 | Gölge yerine yüzey farkı |
| Devre dışı (disabled) | `#FFF8F0` | `#392F5A` @ 38% | 2.10 | Kasıtlı düşük; WCAG disabled'ı muaf tutar |

### ⚠️ Tuzak: yarı saydam METİN

Metni opaklıkla soluklaştırmak gri eklemekten iyidir, ama **taban %72'dir**:

| Metin opaklığı | Kompozit | Oran | Karar |
| :-- | :-- | --: | :-- |
| `#392F5A` @ 100% | `#392F5A` | 11.54 | ✅ AAA |
| `#392F5A` @ 72% | `#706784` | 5.01 | ✅ AA — ikincil metnin **sınırı** |
| `#392F5A` @ 60% | `#887F96` | 3.59 | ❌ normal metin · ✅ yalnız ≥24px |
| `#392F5A` @ 38% | `#B4ACB7` | 2.10 | ❌ yalnız disabled |

`opacity-50`, `opacity-60`, `text-…/50` gibi sınıfları gövde metnine uygulama —
sezgisel olarak "yumuşak" görünür, ölçümde AA'yı geçmez.

---

## 4. Grafik ve veri görselleştirme

Landing'de chart varsa seri renkleri **aqua ve brick** ile sınırlıdır; üçüncü bir seri
gerekiyorsa indigo kullanılır. Dördüncü seri gerekiyorsa **grafik yanlış tasarlanmıştır**
— renk ekleme, grafiği böl.

- Dolgu alanları: aqua/brick tam opak veya @ 40-60%.
- Eksen ve ızgara çizgileri: `#392F5A` @ 8-14%.
- Etiket metni: `#392F5A` tam opak. Seri rengiyle etiket yazma.
- Renk tek ayırt edici olamaz: seriyi ayrıca desen, etiket veya doğrudan
  işaretlemeyle de ayır (renk körlüğü).

---

## 5. Hızlı komutlar

```sh
# Bağlayıcı tablonun tamamını yeniden üret
node .claude/skills/3cp-brand-system/scripts/check-contrast.mjs --audit

# Tek çift
node .claude/skills/3cp-brand-system/scripts/check-contrast.mjs "#392F5A" "#FFF8F0"

# Palet kısayollarıyla
node .claude/skills/3cp-brand-system/scripts/check-contrast.mjs space-indigo pearl-aqua

# Şeffaf türetme (kompozitle, sonra ölç)
node .claude/skills/3cp-brand-system/scripts/check-contrast.mjs \
  space-indigo pearl-aqua --alpha 0.20 --over floral-white

# Büyük metin eşikleriyle değerlendir
node .claude/skills/3cp-brand-system/scripts/check-contrast.mjs blushed-brick floral-white --large
```

Kısayol isimleri: `floral-white`, `space-indigo`, `pearl-aqua`, `blushed-brick`, `white`.
Başarısız çift `exit 1` döner — CI'a bağlanabilir.
