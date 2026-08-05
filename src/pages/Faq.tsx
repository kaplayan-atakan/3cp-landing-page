import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { FAQ } from "../data/content";
import { TransitionLink } from "../components/site/TransitionLink";
import {
  Akis,
  Card,
  PRESS,
  PageHead,
  Section,
  SectionTitle,
} from "../components/site/bits";

/**
 * Açılır SSS maddesi — native <details>'in sert açılışı yerine yumuşak geçiş.
 *
 * `grid-template-rows` 0fr→1fr tekniği kullanılıyor: `height: auto`
 * animasyonunun standart çözümü. Tetikleyici gerçek bir <button>, bir başlığın
 * içinde, `aria-expanded`/`aria-controls` ile — yani klavye ve ekran okuyucu
 * davranışı native <details> ile eşleşir.
 *
 * REDUCED-MOTION BEDAVA GELİYOR: bu bir CSS transition, `motion` animasyonu
 * değil. index.css'teki global kapatma anahtarı `transition-duration`ı
 * 0.01ms'ye çekiyor, panel de anında açılıp kapanıyor. (Kütüphane animasyonları
 * inline stili kare kare yazdığı için o kuralı görmezdi — ada bu yüzden ayrı
 * bir JS kapısı taşıyordu, burada gerek yok.)
 *
 * Uzamsal tutarlılık: açılış ve kapanış AYNI yolun iki yönü — aynı özellik,
 * aynı iki değer arası, aynı süre, aynı eğri. Eğrinin dönüş için tersine
 * çevrilmesi bilerek YAPILMADI: ease-out'un tersi ease-in'dir, token setinde
 * bilerek ease-in yok, ve hareket etmeden önce sürünen bir panel tam da
 * ease-out sözlüğünün önlemek için var olduğu ağırlıktır.
 *
 * `invisible` kozmetik değil, TAŞIYICI: sıfır yükseklikli overflow-hidden bir
 * kutu hâlâ sesli okunur (.sr-only tam olarak böyle çalışır). O olmasaydı
 * `aria-expanded` ne derse desin her cevap okunurdu.
 */
function SssMaddesi({ soru, cevap }: { soru: string; cevap: string }) {
  const [acik, setAcik] = useState(false);
  const bolgeId = useId();
  const dugmeId = useId();

  return (
    // `py-4` butonun KENDİSİNDE: ebeveynde olsaydı dolgulu alan tıklanamazdı ve
    // etkin dokunma yüksekliği metin satırı kadar (~24px) kalırdı — 44px eşiğin
    // altında.
    <div className="border-b border-edge-subtle">
      <h3>
        <button
          type="button"
          id={dugmeId}
          aria-expanded={acik}
          aria-controls={bolgeId}
          onClick={() => setAcik((v) => !v)}
          // Basmada renk taahhüdü, ölçek değil: satır içi bir açılır başlıkta
          // küçülme titreme gibi okunur.
          className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-4 py-4 text-left transition-colors duration-fast ease-smooth active:text-content-secondary active:duration-instant"
        >
          <span className="text-base font-medium">{soru}</span>
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={`shrink-0 text-content-secondary transition-transform duration-medium ease-smooth ${
              acik ? "rotate-180" : "rotate-0"
            }`}
          />
        </button>
      </h3>
      <div
        id={bolgeId}
        role="region"
        aria-labelledby={dugmeId}
        className={`grid transition-[grid-template-rows,visibility] duration-medium ease-smooth ${
          acik ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <p
            className={`pb-1 pt-3 text-sm leading-relaxed text-content-secondary transition-opacity duration-medium ease-smooth ${
              acik ? "opacity-100" : "opacity-0"
            }`}
          >
            {cevap}
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * /sss — sık sorulan sorular.
 *
 * KAPSAM KARARI: adadaki `RoadmapFaq.tsx` iki şeyi birden yapıyordu — SSS ve
 * bir "yol haritası" kart dizisi. Buraya YALNIZ SSS yarısı taşındı.
 *
 * Yol haritası bilerek dışarıda: takvim ya da söz veren içerik ayrı bir
 * doğrulama ister ve ürünün henüz canlı müşterisi yok. Tarih vermeyen bir yol
 * haritası da zaten "modüller" sayfasının söylediğinden fazlasını söylemiyor.
 */
export function Faq() {
  return (
    <>
      <PageHead
        eyebrow="SSS"
        title="Sık sorulanlar"
        lede="Aşağıdakiler demo görüşmelerinde en çok gelen sorular. Cevabı burada olmayan bir şey varsa iletişim sayfasından sorabilirsiniz."
      />

      <Section labelledBy="sorular">
        <SectionTitle id="sorular">Sorular</SectionTitle>

        <Akis>
          <Card className="px-6 pb-2 pt-2">
            {FAQ.map((madde) => (
              <SssMaddesi
                key={madde.question}
                soru={madde.question}
                cevap={madde.answer}
              />
            ))}
          </Card>
        </Akis>

        <Akis>
          <p className="mt-10 text-content-secondary">
            Sorunuz listede yok mu?{" "}
            <TransitionLink
              to="/iletisim"
              className={`inline-flex items-center rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-on-accent ${PRESS}`}
            >
              Demo talep edin
            </TransitionLink>
          </p>
        </Akis>
      </Section>
    </>
  );
}
