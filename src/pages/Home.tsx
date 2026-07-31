import { Link } from "react-router-dom";
import { MODULES } from "../data/modules";
import {
  Card,
  Mark,
  PRESS,
  PRESS_CARD,
  PRESS_LINK,
  Section,
  SectionTitle,
} from "../components/site/bits";
import { TransitionLink } from "../components/site/TransitionLink";

/**
 * Ana sayfa — reklam panosu üslubu.
 *
 * Derinlik burada DEĞİL: her modülün kendi sayfası var. Bu sayfanın işi
 * tek tezi kurmak, üç vaadi söylemek ve dağıtmak. Bilinçli olarak seyrek.
 */

const VAATLER = [
  {
    baslik: "Dağınıklık biter",
    metin:
      "Masadaki karekod, Google yorumu, Yemeksepeti puanı, çağrı kaydı, Şikayetvar — hepsi tek gelen kutusuna düşer. Bugün bunlar beş ayrı sekmede yaşıyor ve hiçbiri diğerini bilmiyor.",
  },
  {
    baslik: "Okuma işi makineye geçer",
    metin:
      "Serbest metin otomatik olarak kategoriye, duyguya ve kritikliğe çevrilir. Makine emin değilse insana sorar; insanın düzeltmesi sistemi kalıcı olarak iyileştirir.",
  },
  {
    baslik: "Güven görünür durur",
    metin:
      "Kimin hangi veriyi gördüğü maskeleme politikasıyla belirlenir, her erişim denetime yazılır, kiracılar birbirinin verisine erişemez.",
  },
];

export function Home() {
  return (
    <>
      {/* ---------- Tez ---------- */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-[10%] -top-[25%] aspect-square w-[min(70vw,780px)] rounded-full"
          style={{
            background:
              "radial-gradient(circle at 60% 40%, rgb(var(--color-aqua) / 0.30), rgb(var(--color-aqua) / 0.07) 45%, transparent 68%)",
          }}
        />
        <div className="relative mx-auto max-w-container px-5 pb-16 pt-20 sm:px-8 sm:pt-28 lg:px-12">
          <p className="mb-6 flex items-center gap-3 font-mono text-[0.8rem] tracking-[0.06em] text-content-subtle">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-brand shadow-[0_0_0_4px_rgb(var(--color-aqua)/0.22)]"
            />
            Merkezi müşteri kontrol paneli
          </p>

          {/* Tracking boyuta göre kademeli (apple-design §15): 2.9rem→6.4rem
              2.2 katlık bir aralık; tek bir em değeri küçük uçta fazla sıkı,
              büyük uçta fazla gevşek kalıyordu. */}
          <h1 className="max-w-[13ch] font-display text-[clamp(2.9rem,8.4vw,6.4rem)] font-bold leading-[0.94] tracking-[-0.016em] sm:tracking-[-0.022em] lg:tracking-[-0.028em] [font-variation-settings:'wdth'_116,'wght'_700]">
            Şubeler dağınık.
            <br />
            Görüş <Mark>tek</Mark>.
          </h1>

          <p className="mt-8 max-w-[56ch] text-[clamp(1.08rem,1rem+0.5vw,1.4rem)] leading-[1.5] text-content-secondary">
            Anket, QR menü, katalog ve müşteri geri bildirimi — çok şubeli
            restoran zincirleri için tek kontrol paneli.
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              to="/iletisim"
              className={`inline-flex min-h-[48px] items-center rounded-[10px] bg-accent px-6 font-semibold text-on-accent shadow-[0_1px_2px_rgb(var(--color-brick)/0.28),0_10px_24px_-10px_rgb(var(--color-brick)/0.45)] motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 ${PRESS}`}
            >
              Demo talep et
            </Link>
            <Link
              to="/sunum"
              className={`inline-flex min-h-[48px] items-center rounded-[10px] border border-edge-default px-6 font-semibold hover:bg-neutral-900/[0.04] ${PRESS}`}
            >
              Nasıl çalıştığını gör
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- Üç vaat ---------- */}
      <Section labelledBy="vaatler">
        <SectionTitle id="vaatler">Ne vaat ediyor</SectionTitle>
        <div className="grid gap-4 md:grid-cols-3">
          {VAATLER.map((v) => (
            <Card key={v.baslik} className="p-6">
              <h3 className="font-display text-[1.22rem] font-semibold leading-tight tracking-[-0.012em] [font-variation-settings:'wdth'_108,'wght'_600]">
                {v.baslik}
              </h3>
              <p className="mt-3 text-[0.96rem] leading-relaxed text-content-secondary">
                {v.metin}
              </p>
            </Card>
          ))}
        </div>
      </Section>

      {/* ---------- Modül vitrin ---------- */}
      <Section labelledBy="moduller-ozet" className="!pt-2">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <SectionTitle id="moduller-ozet">
            On üç modül, tek çekirdek
          </SectionTitle>
          <Link
            to="/moduller"
            className={`mb-8 inline-flex min-h-[44px] items-center gap-2 text-[0.95rem] font-semibold underline decoration-edge-default underline-offset-4 hover:decoration-content-primary ${PRESS_LINK}`}
          >
            Tümünü gör
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m) => (
            <li key={m.slug}>
              <TransitionLink
                to={`/moduller/${m.slug}`}
                sharedName
                className={`group flex h-full flex-col rounded-[14px] border border-edge-subtle bg-surface-default p-5 shadow-raised ${PRESS_CARD}`}
              >
                <span className="font-mono text-[0.72rem] tracking-[0.06em] text-content-subtle">
                  {m.faz}
                </span>
                <span
                  data-vt-target
                  className="mt-2 font-display text-[1.1rem] font-semibold leading-tight tracking-[-0.012em] [font-variation-settings:'wdth'_108,'wght'_600]"
                >
                  {m.title}
                </span>
                <span className="mt-2 text-[0.92rem] leading-relaxed text-content-secondary">
                  {m.tagline}
                </span>
              </TransitionLink>
            </li>
          ))}
        </ul>
      </Section>

      {/* ---------- Durum ---------- */}
      <Section labelledBy="durum">
        <Card className="p-8 sm:p-10">
          <SectionTitle id="durum">Bugün neredeyiz</SectionTitle>
          <p className="max-w-[64ch] text-[1.02rem] leading-relaxed text-content-secondary">
            Operasyon hattının tamamı ve ürün kataloğu ile QR menü hattı
            geliştirme tarafında kapandı. Şu an ilk müşteriyi canlıya alma
            aşamasındayız: dış servis bağlantıları ve saha sertleştirmesi
            sürüyor.
          </p>
          <p className="mt-4 max-w-[64ch] text-[1.02rem] leading-relaxed text-content-secondary">
            Yayımlanmış müşteri sayısı veya tasarruf oranı iddiamız yok —
            olduğunda burada olacak.
          </p>
          <Link
            to="/hakkinda"
            className={`mt-6 inline-flex min-h-[44px] items-center gap-2 font-semibold underline decoration-edge-default underline-offset-4 hover:decoration-content-primary ${PRESS_LINK}`}
          >
            Nereye gittiğimiz
            <span aria-hidden="true">→</span>
          </Link>
        </Card>
      </Section>
    </>
  );
}
