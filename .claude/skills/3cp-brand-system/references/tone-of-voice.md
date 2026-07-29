# 3CP — Türkçe ses tonu

3CP kurumsal restoran zincirlerine konuşur. Okuyucu bir satın alma kararı verecek
operasyon veya BT sorumlusudur; heyecanlandırılmak değil, **ikna edilmek** ister.

**Tek cümlelik ton:** Bir mühendisin, işini bilen bir müşteriye anlatması.

---

## 1. Dört kural

### Sade fiil, sade cümle düzeni
Özne-nesne-yüklem. Devrik cümle yok. Bir cümlede bir fikir.

- ❌ "Tüm kanallarınızı, tek bir yerden, kesintisiz biçimde yönetebilmenizi sağlayan altyapı."
- ✅ "Bütün kanalları tek panelden yönetirsiniz."

### Satış dili değil, açıklama dili
Ürünün ne yaptığını söyle; ne kadar harika olduğunu değil. Sıfat yerine mekanizma yaz.

- ❌ "Sektörde devrim yaratan, benzersiz yapay zekâ motorumuz."
- ✅ "Gelen mesajı sınıflandırır, ilgili ekibe yönlendirir, yanıt taslağı hazırlar."

### Cümle başı büyük harf
`BAŞLIKLAR TAMAMEN BÜYÜK YAZILMAZ.` Görsel olarak bağırır, okunurluğu düşürür ve
Türkçede `İ/I` ayrımını bozar (`İSTANBUL` mu `ISTANBUL` mu?). Tüm-büyük yalnız iki
yerde serbesttir: iki-üç harflik mono etiketler ve kısaltmalar (API, KVKK, POS).

### Sayılabilir gerçek, pazarlama sıfatı değil
3CP **pre-POC** aşamasındadır. Traction metriği (müşteri sayısı, işlem hacmi,
tasarruf oranı) **yoktur ve uydurulamaz**. Yalnız sayılabilir gerçekler yazılır:
kaç modül canlı, kaç adaptör sınıfı, kaç LLM sağlayıcısı desteklendiği gibi.

> **Sayıların tek kaynağı `src/data/content.ts`.** Bir rakam yazacaksan oradan
> oku. Orada yoksa **yazma** — "%40 daha hızlı" gibi bir cümle icat etmek yasaktır.

---

## 2. Yasaklı kelimeler

Bu kelimeler metinde geçtiği anda cümle yeniden yazılır:

| Yasak | Neden | Yerine |
| :-- | :-- | :-- |
| devrim yaratan, çığır açan | Kanıtsız üstünlük iddiası | ne yaptığını yaz |
| benzersiz, eşsiz, rakipsiz | Doğrulanamaz | ayırt edici özelliği adlandır |
| oyunun kurallarını değiştiren | Klişe | — |
| kusursuz, sorunsuz, %100 | Yazılım için yanlış | "otomatik", "elle müdahale gerektirmez" |
| kolayca, sadece birkaç tıkla | Kullanıcının işini küçümser | adımı say: "üç adımda" |
| güçlü, gelişmiş, akıllı | İçi boş sıfat | mekanizmayı yaz |
| çözümlerimiz, hizmetlerimiz | Ajans dili | "3CP", "panel", "modül" |
| geleceğin teknolojisi | Zaman belirsiz | bugün ne yaptığını yaz |
| müşterilerimiz seviyor | Pre-POC — yalan olur | kaldır |

**Ünlem işareti kullanılmaz.** Emoji kullanılmaz.

---

## 3. Öncesi / sonrası

**Hero başlığı**
- ❌ "İşletmenizi Geleceğe Taşıyan Devrimsel Kontrol Merkezi!"
- ✅ "Zincirin bütün kanalları tek panelde."

**Modül açıklaması**
- ❌ "Güçlü ve akıllı entegrasyon motorumuz sayesinde tüm sistemleriniz kusursuz çalışır."
- ✅ "POS, çağrı merkezi ve teslimat platformlarını tek veri modeline bağlar."

**Güvenlik bölümü**
- ❌ "Verileriniz bizimle %100 güvende!"
- ✅ "Her kiracının verisi satır düzeyinde izole edilir. Erişim kayıtları denetlenebilir."

**CTA**
- ❌ "Hemen Ücretsiz Başlayın!"
- ✅ "Demo talep edin" · "Kurulumu görün"

**Boş durum / placeholder**
- ❌ "Henüz veri yok :("
- ✅ "Bu kanal henüz bağlı değil."

---

## 4. Prototip placeholder metni

`3cp-prototype-standard` prototiplerinde **Lorem ipsum yasaktır.** Kötü metin iyi
tasarımı jenerik gösterir; tasarımı onaylayacak kişi metni de okur.

Kurallar:
- **Gerçekçi Türkçe yaz.** Uzunluk gerçek metinle aynı mertebede olsun — 4 kelimelik
  bir başlık yerine 4 kelimelik bir başlık yaz, "Başlık Buraya" yazma.
- **Türkçe karakterleri bilerek serpiştir.** Her prototipte en az bir `ş`, `ğ`, `ı`,
  `İ` bulunsun — font sorunu ancak böyle görünür hâle gelir.
- **En uzun makul hâli test et.** Bir kart başlığı iki satıra taşarsa tasarım bunu
  şimdi göstermeli, prodüksiyonda değil.
- Sayı gerekiyorsa `src/data/content.ts`'ten al; yoksa sayı içermeyen bir cümle kur.

Hazır test dizesi (font kontrolü için):

```
Pijamalı hasta yağız şoföre çabucak güvendi. — İSTANBUL ışığı · İİ ıı Iı İi
```

---

## 5. Mikro-metin

- **Buton:** fiil + nesne, en fazla üç kelime. "Demo talep edin", "Kurulumu görün".
- **Form etiketi:** ad, iki nokta yok, örnek metin placeholder'da değil yardım
  satırında.
- **Hata mesajı:** ne olduğunu ve ne yapılacağını söyle. "Bir hata oluştu" tek başına
  yasak.
- **Bağlantı metni:** "buraya tıklayın" yasak — bağlantı nereye gittiğini yazsın
  (ekran okuyucu bağlantıları liste hâlinde okur).
- **Tarih/saat:** Türkçe biçim (`tr-TR`), 24 saat. Repo `Europe/Istanbul` kullanır.
