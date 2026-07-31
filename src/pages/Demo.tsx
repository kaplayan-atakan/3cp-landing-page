import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { usePrefersReducedMotion } from "../hooks";
import {
  Card,
  PRESS,
  PRESS_LINK,
  PageHead,
  Section,
  SectionTitle,
} from "../components/site/bits";

/**
 * /sunum — POC akışının etkileşimli anlatımı.
 *
 * DÜRÜSTLÜK NOTU: buradaki sınıflandırma gerçek bir dil modeli çağrısı DEĞİL,
 * anahtar kelimeye dayalı bir canlandırmadır. Sayfada bu açıkça yazılıdır —
 * "yapay zekâmızı deneyin" diye sunmak, olmayan bir şeyi satmak olurdu.
 * Amaç mekanizmayı göstermek: metin girer, etiket çıkar, kayıt açılır.
 */

interface Ornek {
  metin: string;
  kategori: string;
  duygu: "Olumsuz" | "Olumlu" | "Karışık";
  kritiklik: "Yüksek" | "Orta" | "Düşük";
  ticket: boolean;
  sube: string;
}

const ORNEKLER: Ornek[] = [
  {
    metin: "Sipariş çabuk geldi ama masa geç toplandı, yarım saat bekledik.",
    kategori: "Temizlik · Servis hızı",
    duygu: "Karışık",
    kritiklik: "Orta",
    ticket: true,
    sube: "Kadıköy",
  },
  {
    metin: "Yemek soğuktu, üçüncü kez aynı şey oluyor. Bir daha gelmem.",
    kategori: "Ürün kalitesi",
    duygu: "Olumsuz",
    kritiklik: "Yüksek",
    ticket: true,
    sube: "Bornova",
  },
  {
    metin:
      "Personel çok ilgiliydi, çocuğumuza ayrı ilgi gösterdiler. Teşekkürler.",
    kategori: "Personel",
    duygu: "Olumlu",
    kritiklik: "Düşük",
    ticket: false,
    sube: "Çankaya",
  },
];

const ADIMLAR = [
  {
    n: "01",
    t: "Misafir yanıtlar",
    d: "Masadaki karekod açılır, üyelik istenmez.",
  },
  { n: "02", t: "Metin sınıflanır", d: "Kategori, duygu ve kritiklik atanır." },
  { n: "03", t: "Kayıt açılır", d: "Eşiği aşan geri bildirim şikayete döner." },
];

/**
 * Aşamalar arası adım. `--motion-duration-medium` (300ms) ile aynı değer:
 * kartların kendi opaklık geçişi de o token'ı kullanıyor, yani her aşama bir
 * öncekinin geçişi biterken başlıyor — zincir kesintisiz okunuyor.
 *
 * Eskiden 520ms'ti ve İLK aşama da bekliyordu: toplam 1560ms. `3cp-motion-language`
 * §2'de böyle bir bant yok ve süre hiçbir bilgi taşımıyordu.
 */
const ADIM_MS = 300;

export function Demo() {
  const reduced = usePrefersReducedMotion();
  const [secili, setSecili] = useState(0);
  const [asama, setAsama] = useState<0 | 1 | 2 | 3>(0);
  const zamanlayicilar = useRef<number[]>([]);

  const ornek = ORNEKLER[secili];

  const temizle = () => {
    zamanlayicilar.current.forEach(window.clearTimeout);
    zamanlayicilar.current = [];
  };

  // Sayfadan çıkılırken uçuşan timer kalmasın.
  useEffect(() => temizle, []);

  const calistir = () => {
    // Eski hâlde timer'lar hiç temizlenmiyordu: butona üst üste basmak
    // zincirleri ÜST ÜSTE biriktiriyor, `sec()` ile sıfırlansa bile eski
    // timer'lar sonradan ateşleyip aşamayı geri açıyordu.
    temizle();

    // apple-design §1 (Response): ilk kare BASMA anında gelir. Girdi yolundaki
    // her gecikme doğrudanlık hissini düşürür; ilk aşama için beklenen 520ms
    // saf gecikmeydi — kullanıcı zaten butona kendi bastı, ona "çalışıyorum"
    // demek için yarım saniye boş ekran göstermeye gerek yok.
    setAsama(1);

    if (reduced) {
      // Hareket istemeyen kullanıcı zinciri beklemez; tamamı açılır.
      setAsama(3);
      return;
    }

    zamanlayicilar.current.push(
      window.setTimeout(() => setAsama(2), ADIM_MS),
      window.setTimeout(() => setAsama(3), ADIM_MS * 2),
    );
  };

  const sec = (i: number) => {
    temizle();
    setSecili(i);
    setAsama(0);
  };

  return (
    <>
      <PageHead
        eyebrow="Sunum"
        title="Bir yanıtın panele düşene kadarki yolu"
        lede="3CP'nin çekirdek değer önermesi tek bir zincirde toplanıyor: misafir yazar, sistem sınıflar, operatörün önüne iş olarak düşer. Aşağıdaki örneklerden birini seçip zinciri çalıştırın."
      />

      <Section labelledBy="zincir">
        <SectionTitle id="zincir">Zinciri çalıştırın</SectionTitle>

        {/* Örnek seçimi */}
        <fieldset className="mb-6">
          <legend className="mb-3 font-mono text-[0.78rem] tracking-[0.06em] text-content-subtle">
            Örnek bir misafir yanıtı seçin
          </legend>
          <div className="grid gap-3 md:grid-cols-3">
            {ORNEKLER.map((o, i) => (
              <button
                key={o.metin}
                type="button"
                onClick={() => sec(i)}
                aria-pressed={secili === i}
                className={`min-h-[44px] rounded-[12px] border p-4 text-left text-[0.94rem] leading-snug ${PRESS} ${
                  secili === i
                    ? "border-transparent bg-brand-subtle text-on-brand"
                    : "border-edge-default bg-surface-default text-content-secondary hover:bg-neutral-900/[0.03]"
                }`}
              >
                <span className="mb-1 block font-mono text-[0.7rem] tracking-[0.06em] opacity-70">
                  {o.sube}
                </span>
                “{o.metin}”
              </button>
            ))}
          </div>
        </fieldset>

        <button
          type="button"
          onClick={calistir}
          className={`inline-flex min-h-[48px] items-center rounded-[10px] bg-accent px-6 font-semibold text-on-accent motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 ${PRESS}`}
        >
          {asama === 0 ? "Zinciri çalıştır" : "Yeniden çalıştır"}
        </button>

        {/* Aşamalar */}
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          <li>
            <Card
              className={`h-full p-6 transition-opacity duration-medium ease-smooth ${
                asama >= 1 ? "opacity-100" : "opacity-45"
              }`}
            >
              <p className="font-mono text-[0.74rem] tracking-[0.06em] text-content-subtle">
                01 · Gelen yanıt
              </p>
              <p className="mt-3 text-[1rem] leading-relaxed">
                “{ornek.metin}”
              </p>
              <p className="mt-3 font-mono text-[0.76rem] tracking-[0.06em] text-content-subtle">
                {ornek.sube} · anonim · karekod
              </p>
            </Card>
          </li>

          <li>
            <Card
              className={`h-full p-6 transition-opacity duration-medium ease-smooth ${
                asama >= 2 ? "opacity-100" : "opacity-45"
              }`}
            >
              <p className="font-mono text-[0.74rem] tracking-[0.06em] text-content-subtle">
                02 · Sınıflandırma
              </p>
              {asama >= 2 ? (
                <dl className="mt-3 space-y-2 text-[0.95rem]">
                  <div className="flex justify-between gap-3">
                    <dt className="text-content-secondary">Kategori</dt>
                    <dd className="text-right font-medium">{ornek.kategori}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-content-secondary">Duygu</dt>
                    <dd className="text-right font-medium">{ornek.duygu}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-content-secondary">Kritiklik</dt>
                    <dd className="text-right font-medium">
                      {ornek.kritiklik}
                    </dd>
                  </div>
                </dl>
              ) : (
                <p className="mt-3 text-[0.95rem] text-content-subtle">
                  Bekliyor…
                </p>
              )}
            </Card>
          </li>

          <li>
            <Card
              className={`h-full p-6 transition-opacity duration-medium ease-smooth ${
                asama >= 3 ? "opacity-100" : "opacity-45"
              }`}
            >
              <p className="font-mono text-[0.74rem] tracking-[0.06em] text-content-subtle">
                03 · Operatörün önü
              </p>
              {asama >= 3 ? (
                ornek.ticket ? (
                  <>
                    <p className="mt-3 text-[1rem] font-medium">
                      Şikayet kaydı açıldı
                    </p>
                    <p className="mt-2 text-[0.95rem] leading-relaxed text-content-secondary">
                      Sahibi atandı, süre işlemeye başladı. Operatör bunu açmak
                      için rapor beklemez.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="mt-3 text-[1rem] font-medium">
                      Kayıt açılmadı
                    </p>
                    <p className="mt-2 text-[0.95rem] leading-relaxed text-content-secondary">
                      Olumlu geri bildirim eşiği aşmadı; havuzda etiketiyle
                      birlikte eğilim ölçümüne katılır.
                    </p>
                  </>
                )
              ) : (
                <p className="mt-3 text-[0.95rem] text-content-subtle">
                  Bekliyor…
                </p>
              )}
            </Card>
          </li>
        </ol>

        <p className="mt-6 max-w-[68ch] rounded-[12px] border border-edge-default p-4 text-[0.92rem] leading-relaxed text-content-secondary">
          <strong className="font-semibold text-content-primary">
            Bu bir canlandırmadır.
          </strong>{" "}
          Yukarıdaki sınıflandırma gerçek bir dil modeli çağrısı değil, önceden
          tanımlı örneklerdir. Gerçek sistemde metin gömme ve örnek tabanlı
          sınıflandırmadan geçer; model emin değilse kayıt insan incelemesine
          düşer.
        </p>
      </Section>

      <Section labelledBy="adimlar">
        <SectionTitle id="adimlar">Üç adım, arada insan beklemez</SectionTitle>
        <ol className="grid gap-4 md:grid-cols-3">
          {ADIMLAR.map((a) => (
            <li key={a.n}>
              <Card className="h-full p-6">
                <p className="font-display text-[2.2rem] font-bold leading-none tracking-[-0.03em] text-content-secondary [font-variation-settings:'wdth'_118,'wght'_700]">
                  {a.n}
                </p>
                <h3 className="mt-4 font-display text-[1.12rem] font-semibold tracking-[-0.012em] [font-variation-settings:'wdth'_108,'wght'_600]">
                  {a.t}
                </h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-content-secondary">
                  {a.d}
                </p>
              </Card>
            </li>
          ))}
        </ol>
        <p className="mt-6">
          <Link
            to="/moduller/yapay-zeka"
            className={`inline-flex min-h-[44px] items-center gap-2 font-semibold underline decoration-edge-default underline-offset-4 hover:decoration-content-primary ${PRESS_LINK}`}
          >
            Sınıflandırma katmanının detayı
            <span aria-hidden="true">→</span>
          </Link>
        </p>
      </Section>
    </>
  );
}
